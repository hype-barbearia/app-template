import { type LucideIcon, Inbox } from "lucide-react"
import { type ReactNode } from "react"

type Props = {
  title: string
  description?: string
  icon?: LucideIcon
  action?: ReactNode
}

/** Estado vazio padrão: sempre diga o que é e qual o próximo passo. */
export function EmptyState({ title, description, icon: Icon = Inbox, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-10 text-center">
      <Icon className="size-8 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}
