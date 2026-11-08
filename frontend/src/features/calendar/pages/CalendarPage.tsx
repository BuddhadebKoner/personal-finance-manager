import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { StatCard } from "@/components/shared/stat-card";
import {
  asRecord,
  formatCurrency,
  formatDate,
  getArray,
  getNumber,
  getString,
} from "@/lib/formatters";
import type { UnknownRecord } from "@/types/api.types";
import { useCalendarDay, useCalendarMonth } from "@/features/api-hooks";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type CalendarCell =
  | { key: string; blank: true }
  | { key: string; blank: false; day: UnknownRecord };

function currentMonthState() {
  const date = new Date();
  return {
    month: date.getMonth() + 1,
    year: date.getFullYear(),
  };
}

function monthLabel(month: number, year: number) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function shiftMonth({ month, year }: { month: number; year: number }, amount: number) {
  const next = new Date(year, month - 1 + amount, 1);
  return { month: next.getMonth() + 1, year: next.getFullYear() };
}

function calendarCells(days: UnknownRecord[], month: number, year: number) {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const leading: CalendarCell[] = Array.from({ length: firstWeekday }, (_, index) => ({
    key: `blank-${index}`,
    blank: true,
  }));
  return [
    ...leading,
    ...days.map<CalendarCell>((day) => ({
      key: getString(day, "date"),
      blank: false,
      day,
    })),
  ];
}

function transactionTone(type: string) {
  if (type === "income") return "good";
  if (["expense", "loan-payment"].includes(type)) return "danger";
  if (["savings", "investment"].includes(type)) return "warning";
  return "default";
}

export function CalendarPage() {
  const [period, setPeriod] = useState(currentMonthState);
  const [selectedDate, setSelectedDate] = useState(() => {
    const current = currentMonthState();
    return dateKey(current.year, current.month, new Date().getDate());
  });

  const monthQuery = useCalendarMonth({ month: period.month, year: period.year });
  const dayQuery = useCalendarDay({ date: selectedDate });
  const days = getArray<UnknownRecord>(monthQuery.data, "days");
  const cells = useMemo(
    () => calendarCells(days, period.month, period.year),
    [days, period.month, period.year],
  );
  const selectedTransactions = getArray<UnknownRecord>(dayQuery.data, "transactions");

  function moveMonth(amount: number) {
    setPeriod((current) => {
      const next = shiftMonth(current, amount);
      setSelectedDate(dateKey(next.year, next.month, 1));
      return next;
    });
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Calendar"
        description="Inspect month-wise activity and drill into each day without changing records."
        action={
          <div className="calendar-nav" aria-label="Calendar month navigation">
            <button className="icon-button" type="button" aria-label="Previous month" onClick={() => moveMonth(-1)}>
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <strong>{monthLabel(period.month, period.year)}</strong>
            <button className="icon-button" type="button" aria-label="Next month" onClick={() => moveMonth(1)}>
              <ChevronRight aria-hidden="true" size={18} />
            </button>
          </div>
        }
      />

      {monthQuery.isLoading ? <LoadingState label="Loading calendar" /> : null}
      {monthQuery.isError ? (
        <ErrorState
          error={monthQuery.error}
          title="Could not load calendar"
          onRetry={() => void monthQuery.refetch()}
        />
      ) : null}

      <section className="stats-grid" aria-label="Calendar month stats">
        <StatCard
          label="Income added"
          value={formatCurrency(getNumber(monthQuery.data, "stats.income"))}
          hint="This month"
          tone="good"
        />
        <StatCard
          label="Spend"
          value={formatCurrency(getNumber(monthQuery.data, "stats.spend"))}
          hint={`${getNumber(monthQuery.data, "stats.transactionCount")} records`}
          tone="danger"
        />
        <StatCard
          label="Savings"
          value={formatCurrency(getNumber(monthQuery.data, "stats.savings"))}
          hint="Saved activity"
          tone="warning"
        />
        <StatCard
          label="Roll next month"
          value={formatCurrency(getNumber(monthQuery.data, "stats.rollForward"))}
          hint="Income minus outflow"
        />
      </section>

      <div className="calendar-layout">
        <Surface className="calendar-surface">
          <div className="calendar-grid" aria-label={`${monthLabel(period.month, period.year)} calendar`}>
            {weekDays.map((day) => (
              <div className="calendar-grid__weekday" key={day}>
                {day}
              </div>
            ))}
            {cells.map((cell) => {
              if (!("day" in cell)) return <div className="calendar-day calendar-day--blank" key={cell.key} />;
              const day = asRecord(cell.day);
              const date = getString(day, "date");
              const isSelected = date === selectedDate;
              const income = getNumber(day, "totals.income");
              const spend = getNumber(day, "totals.expense");
              const net = getNumber(day, "totals.net");

              return (
                <button
                  className={`calendar-day${isSelected ? " is-selected" : ""}`}
                  key={date}
                  type="button"
                  onClick={() => setSelectedDate(date)}
                >
                  <span className="calendar-day__number">{getNumber(day, "day")}</span>
                  <span className="calendar-day__items">
                    {income > 0 ? <small className="calendar-pill calendar-pill--good">+{formatCurrency(income)}</small> : null}
                    {spend > 0 ? <small className="calendar-pill calendar-pill--danger">-{formatCurrency(spend)}</small> : null}
                    {net !== 0 ? <small className="calendar-pill">{formatCurrency(net)}</small> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </Surface>

        <Surface className="calendar-inspector">
          <SectionTitle
            title={formatDate(selectedDate)}
            description="Transactions recorded for the selected day."
          />
          {dayQuery.isLoading ? <LoadingState label="Loading day" /> : null}
          {dayQuery.isError ? <ErrorState error={dayQuery.error} title="Could not load day" /> : null}
          {!dayQuery.isLoading && !dayQuery.isError && selectedTransactions.length === 0 ? (
            <EmptyState title="No transactions" description="Nothing was recorded on this day." />
          ) : null}
          <div className="calendar-day-summary">
            <span>
              <CalendarDays aria-hidden="true" size={16} />
              {getNumber(dayQuery.data, "count")} records
            </span>
            <strong>{formatCurrency(getNumber(dayQuery.data, "totals.net"))}</strong>
          </div>
          <div className="list-stack">
            {selectedTransactions.map((transaction) => {
              const type = getString(transaction, "type");
              const tone = transactionTone(type);

              return (
                <article className={`list-row calendar-transaction calendar-transaction--${tone}`} key={getString(transaction, "_id")}>
                  <span>
                    <strong>{getString(transaction, "description", type)}</strong>
                    <small>
                      {type}
                      {getString(transaction, "accountName") ? ` - ${getString(transaction, "accountName")}` : ""}
                      {getString(transaction, "categoryName") ? ` - ${getString(transaction, "categoryName")}` : ""}
                    </small>
                  </span>
                  <b>{formatCurrency(getNumber(transaction, "amount"))}</b>
                </article>
              );
            })}
          </div>
        </Surface>
      </div>
    </div>
  );
}
