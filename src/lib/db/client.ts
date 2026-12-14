import "server-only"
import { sql } from "drizzle-orm"
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import { serverEnv } from "@/lib/env/server"

import * as schema from "./schema"

export type Database = PostgresJsDatabase<typeof schema>
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0]

/** Quem está fazendo a operação. Só construa a partir de uma sessão verificada (lib/auth). */
export type Actor = { userId: string; email?: string | null }

let instance: Database | undefined
let sqlClient: postgres.Sql | undefined

function db(): Database {
  if (instance) return instance
  // prepare: false é obrigatório com o pooler do Supabase (modo transaction).
  sqlClient = postgres(serverEnv().DATABASE_URL, { prepare: false, max: 10 })
  instance = drizzle(sqlClient, { schema })
  return instance
}

/**
 * Executa `fn` numa transação com as permissões do usuário: o Postgres passa a
 * aplicar as políticas RLS como se a consulta viesse do próprio usuário.
 *
 * Este é o caminho padrão para TODA leitura e escrita de dados de negócio.
 * Ele fecha o risco R1: a conexão do servidor é privilegiada e, sem isto,
 * ignoraria o RLS.
 */
export async function withUser<T>(actor: Actor, fn: (tx: Transaction) => Promise<T>): Promise<T> {
  const claims = JSON.stringify({
    sub: actor.userId,
    role: "authenticated",
    email: actor.email ?? null,
  })
  return db().transaction(async (tx) => {
    await tx.execute(sql`select set_config('request.jwt.claims', ${claims}, true)`)
    await tx.execute(sql`select set_config('request.jwt.claim.sub', ${actor.userId}, true)`)
    await tx.execute(sql`set local role authenticated`)
    return fn(tx)
  })
}

/**
 * Conexão privilegiada que IGNORA o RLS. Uso restrito a tarefas de sistema:
 * seed, jobs internos, webhooks já autenticados por assinatura.
 * Todo uso precisa de comentário justificando. Revisores devem questionar.
 */
export function systemDb(): Database {
  return db()
}

/** Fecha o pool. Para scripts e testes; o servidor Next nunca chama isto. */
export async function closeDb(): Promise<void> {
  if (!sqlClient) return
  await sqlClient.end({ timeout: 5 })
  sqlClient = undefined
  instance = undefined
}
