import { Minus, Plus } from "lucide-react";

import { formatCurrency } from "@/lib/formatters";

interface AmountLevelInputProps {
  value: string;
  onChange: (value: string) => void;
  max?: number;
  label?: string;
}

const quickAmounts = [100, 500, 1000, 2000, 5000, 10000];

function cleanAmount(value: string | number) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return 0;
  return Math.round(amount);
}

function friendlyMax(value: number, max?: number) {
  const base = Math.max(max || 10_000, value, 1_000);
  if (base <= 10_000) return Math.ceil(base / 1_000) * 1_000;
  if (base <= 100_000) return Math.ceil(base / 5_000) * 5_000;
  return Math.ceil(base / 25_000) * 25_000;
}

export function AmountLevelInput({
  value,
  onChange,
  max,
  label = "Amount",
}: AmountLevelInputProps) {
  const amount = cleanAmount(value);
  const rangeMax = friendlyMax(amount, max);
  const step = rangeMax <= 10_000 ? 100 : 500;

  function commit(next: number) {
    onChange(String(Math.max(0, cleanAmount(next))));
  }

  return (
    <div className="amount-level">
      <div className="amount-level__header">
        <span>{label}</span>
        <strong>{formatCurrency(amount)}</strong>
      </div>
      <div className="amount-level__control">
        <button
          aria-label="Decrease amount"
          className="icon-button"
          disabled={amount <= 0}
          type="button"
          onClick={() => commit(amount - step)}
        >
          <Minus aria-hidden="true" size={15} />
        </button>
        <input
          aria-label="Drag to set amount"
          max={rangeMax}
          min="0"
          step={step}
          type="range"
          value={Math.min(amount, rangeMax)}
          onChange={(event) => commit(Number(event.target.value))}
        />
        <button
          aria-label="Increase amount"
          className="icon-button"
          type="button"
          onClick={() => commit(amount + step)}
        >
          <Plus aria-hidden="true" size={15} />
        </button>
      </div>
      <div className="amount-level__chips" aria-label="Quick amounts">
        {quickAmounts.map((item) => (
          <button
            className={amount === item ? "is-selected" : ""}
            key={item}
            type="button"
            onClick={() => commit(item)}
          >
            {formatCurrency(item)}
          </button>
        ))}
      </div>
      <label className="amount-level__exact">
        Exact amount
        <input
          inputMode="decimal"
          min="0"
          placeholder="0.00"
          type="number"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    </div>
  );
}
