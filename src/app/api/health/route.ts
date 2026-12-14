import { connection } from "next/server"

/**
 * Liveness: responde se o processo está de pé. Não consulta o banco de propósito
 * (um banco lento não deve fazer o orquestrador reiniciar o app).
 */
export async function GET() {
  await connection()
  return Response.json({ status: "ok", time: new Date().toISOString() })
}
