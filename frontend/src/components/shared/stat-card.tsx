import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "good" | "warning" | "danger";
  onClick?: () => void;
  ariaLabel?: string;
  pressed?: boolean;
  meta?: ReactNode;
  className?: string;
  valueClassName?: string;
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
  onClick,
  ariaLabel,
  pressed,
  meta,
  className,
  valueClassName,
}: StatCardProps) {
  const rootClassName = cn(
    "stat-card",
    `stat-card--${tone}`,
    onClick && "stat-card--button",
    className,
  );
  const content = (
    <>
      <span className="stat-card__header">
        <span className="stat-card__label">{label}</span>
        {meta ? <span className="stat-card__meta">{meta}</span> : null}
      </span>
      <strong className={valueClassName}>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </>
  );

  if (onClick) {
    return (
      <button
        aria-label={ariaLabel}
        aria-pressed={pressed}
        className={rootClassName}
        type="button"
        onClick={onClick}
      >
        {content}
      </button>
    );
  }

  return (
    <article className={rootClassName}>
      {content}
    </article>
  );
}

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label?: string;
}) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div className="progress" aria-label={label} aria-valuenow={safeValue}>
      <span style={{ width: `${safeValue}%` }} />
    </div>
  );
}
