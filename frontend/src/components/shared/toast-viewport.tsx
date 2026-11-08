import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from "lucide-react";

import { useToasts } from "@/hooks/use-toasts";
import { toast, type ToastVariant } from "@/lib/toast";

const icons: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

export function ToastViewport() {
  const messages = useToasts();

  return (
    <div aria-live="polite" aria-relevant="additions" className="toast-viewport">
      {messages.slice(0, 4).map((message) => {
        const Icon = icons[message.variant];

        return (
          <div className={`toast toast--${message.variant}`} key={message.id}>
            <Icon aria-hidden="true" size={18} />
            <div>
              <strong>{message.title}</strong>
              {message.description ? <p>{message.description}</p> : null}
            </div>
            <button
              aria-label="Dismiss notification"
              className="icon-button"
              type="button"
              onClick={() => toast.dismiss(message.id)}
            >
              <X aria-hidden="true" size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
