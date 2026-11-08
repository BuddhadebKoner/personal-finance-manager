import { AlertCircle, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

import { isApiError } from "@/types/api.types";

export function LoadingState({ label = "Loading data" }: { label?: string }) {
  return (
    <div className="state state--loading">
      <Loader2 aria-hidden="true" className="spin" size={18} />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="state">
      <strong>{title}</strong>
      {description ? <p>{description}</p> : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  error,
  title = "Could not load data",
  onRetry,
}: {
  error: unknown;
  title?: string;
  onRetry?: () => void;
}) {
  const message = isApiError(error)
    ? error.message
    : error instanceof Error
      ? error.message
      : "Something went wrong.";

  return (
    <div className="state state--error">
      <AlertCircle aria-hidden="true" size={18} />
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
        {onRetry ? (
          <button className="button button--secondary" type="button" onClick={onRetry}>
            Retry
          </button>
        ) : null}
      </div>
    </div>
  );
}
