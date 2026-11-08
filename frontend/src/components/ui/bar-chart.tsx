import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

export interface BarChartDatum {
  id: string;
  label: string;
  value: number;
  displayValue?: string;
  meta?: string;
  max?: number;
  color?: string;
}

interface BarChartProps {
  data: BarChartDatum[];
  selectedId?: string;
  emptyLabel?: string;
  className?: string;
  onSelect?: (item: BarChartDatum) => void;
}

function percentFor(item: BarChartDatum, fallbackMax: number) {
  const max = item.max && item.max > 0 ? item.max : fallbackMax;
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, (Math.max(0, item.value) / max) * 100));
}

export function BarChart({
  data,
  selectedId,
  emptyLabel = "No chart data",
  className,
  onSelect,
}: BarChartProps) {
  const fallbackMax = Math.max(...data.map((item) => Math.max(0, item.value)), 0);
  const rows = data.filter((item) => item.value > 0 || item.max);

  if (rows.length === 0) {
    return <div className={cn("bar-chart bar-chart--empty", className)}>{emptyLabel}</div>;
  }

  return (
    <div className={cn("bar-chart", className)}>
      {rows.map((item) => {
        const percent = percentFor(item, fallbackMax);
        const isSelected = selectedId ? selectedId === item.id : false;
        const rowStyle = {
          "--bar-fill": item.color || "var(--action)",
          "--bar-percent": `${percent}%`,
        } as CSSProperties;
        const content = (
          <>
            <span className="bar-chart__topline">
              <strong>{item.label}</strong>
              <b>{item.displayValue ?? item.value}</b>
            </span>
            <span className="bar-chart__track" aria-hidden="true">
              <span />
            </span>
            {item.meta ? <small>{item.meta}</small> : null}
          </>
        );

        if (onSelect) {
          return (
            <button
              className={cn("bar-chart__row", isSelected && "is-selected")}
              key={item.id}
              style={rowStyle}
              type="button"
              onClick={() => onSelect(item)}
            >
              {content}
            </button>
          );
        }

        return (
          <div className={cn("bar-chart__row", isSelected && "is-selected")} key={item.id} style={rowStyle}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
