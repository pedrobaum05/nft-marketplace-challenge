
import {
  AlertCircle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react"

import type { Toast } from "./toast-provider"

interface ToastItemProps {
  toast: Toast
  onDismiss: (id: number) => void
}

const toastStyles = {
  success: {
    icon: CheckCircle2,
    iconColor: "text-primary",
    role: "status",
  },
  error: {
    icon: AlertCircle,
    iconColor: "text-destructive",
    role: "alert",
  },
  info: {
    icon: Info,
    iconColor: "text-secondary",
    role: "status",
  },
} satisfies Record<
  Toast["variant"],
  {
    icon: typeof CheckCircle2
    iconColor: string
    role: "status" | "alert"
  }
>

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const { icon: Icon, iconColor, role } = toastStyles[toast.variant]

  return (
    <div
      role={role}
      className="flex w-full items-start gap-3 rounded-lg border border-border bg-card p-4 shadow-xl"
    >
      <Icon
        aria-hidden="true"
        className={`mt-0.5 size-5 shrink-0 ${iconColor}`}
      />

      <p className="flex-1 text-sm text-card-foreground">
        {toast.message}
      </p>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Fechar notificação"
        className="shrink-0 rounded-md p-1 text-muted-foreground transition hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
