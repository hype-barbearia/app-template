import { type ReactNode } from "react"

type Props = {
  title: string
  description?: string
  /** Ações principais da página (botões), alinhadas à direita. */
  actions?: ReactNode
}

/** Cabeçalho padrão de toda página interna. Um único <h1> por página. */
export function PageHeader({ title, description, actions }: Props) {
  return (
    <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </header>
  )
}
