"use client"

import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

/**
 * Features da tabela padrão (TanStack Table v9). Fica no escopo do módulo:
 * recriar a cada render invalida os modelos de linha.
 */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, datetime: sortFn_datetime },
})

type Features = typeof dataTableFeatures

/** Use para declarar colunas: const col = dataTableColumns<Linha>() */
export function dataTableColumns<TData extends RowData>() {
  return createColumnHelper<Features, TData>()
}

type Props<TData extends RowData> = {
  /** Declare as colunas FORA do componente (ou em useMemo) para não recriá-las a cada render. */
  columns: ColumnDef<Features, TData>[]
  data: TData[]
  emptyMessage?: string
  /** Descrição para leitores de tela. */
  caption?: string
}

/**
 * Tabela padrão (TanStack Table + shadcn) com ordenação no cliente.
 * Para listas grandes, pagine, filtre e ordene no servidor (searchParams) e passe só a página atual.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  emptyMessage = "Nenhum registro.",
  caption,
}: Props<TData>) {
  const table = useTable({ features: dataTableFeatures, columns, data })
  const rows = table.getRowModel().rows

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        {caption && <caption className="sr-only">{caption}</caption>}
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => {
                if (header.isPlaceholder) return <TableHead key={header.id} />
                if (!header.column.getCanSort()) {
                  return (
                    <TableHead key={header.id}>
                      <table.FlexRender header={header} />
                    </TableHead>
                  )
                }
                const sorted = header.column.getIsSorted()
                const Icon =
                  sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown
                return (
                  <TableHead
                    key={header.id}
                    aria-sort={
                      sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"
                    }
                  >
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 hover:text-foreground"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <table.FlexRender header={header} />
                      <Icon className="size-3.5" aria-hidden />
                    </button>
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.length ? (
            rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-muted-foreground"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
