import { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Monitor, Moon, RotateCcw, Search, ShieldAlert, Sun } from "lucide-react";
import { startRegistration } from "@simplewebauthn/browser";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { ErrorState, LoadingState } from "@/components/shared/states";
import { useTheme } from "@/contexts/theme-context";
import {
  useCarryForwardBudget,
  useClearSystemCache,
  useCurrentUser,
  usePreviewBudgetMonthReset,
  usePreviewCarryForwardBudget,
  useResetBudgetMonth,
  useSystemCache,
  useSystemStatus,
} from "@/features/api-hooks";
import { asRecord, currentMonthYear, formatCurrency, formatNumber, getNumber, getString } from "@/lib/formatters";
import type { BudgetCarryForwardMode, BudgetMaintenanceResult } from "@/types/finance.types";
import { authApi, type Passkey } from "@/features/auth/api/auth.api";
import { toast } from "@/lib/toast";

interface MonthYear {
  month: number;
  year: number;
}

const carryForwardModes: { value: BudgetCarryForwardMode; label: string }[] = [
  { value: "configured", label: "Configured" },
  { value: "positive", label: "Positive only" },
  { value: "full", label: "Positive or negative" },
  { value: "none", label: "Clear rollover" },
];

function previousMonthYear(value: MonthYear): MonthYear {
  return value.month === 1
    ? { month: 12, year: value.year - 1 }
    : { month: value.month - 1, year: value.year };
}

function toInputNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function ResetMonthResult({ data }: { data?: BudgetMaintenanceResult }) {
  if (!data) return null;

  const record = asRecord(data);
  const transactionsDeleted = getNumber(data, "transactionsDeleted", 0);
  const transactionsFound = getNumber(data, "transactionsFound", 0);
  const transactionCount = transactionsDeleted || transactionsFound;

  return (
    <div className="maintenance-result" role="status">
      <strong>{getString(data, "monthKey", "Selected month")}</strong>
      <span>
        {formatNumber(transactionCount)} transactions {transactionsDeleted ? "reset" : "found"}
      </span>
      <small>
        Budgets removed: {formatNumber(getNumber(data, "budgetsRemoved", 0))} | Categories removed:{" "}
        {formatNumber(getNumber(data, "categoriesRemoved", 0))} | Snapshot cleared:{" "}
        {record.snapshotCleared ? "Yes" : "No"}
      </small>
    </div>
  );
}

function CarryForwardResult({ data }: { data?: BudgetMaintenanceResult }) {
  if (!data) return null;

  return (
    <div className="maintenance-result" role="status">
      <strong>{formatCurrency(getNumber(data, "totalCarryForward", 0))} carry-forward</strong>
      <span>
        {formatNumber(getNumber(data, "appliedCount", 0))} allocations applied |{" "}
        {formatNumber(getNumber(data, "skippedCount", 0))} skipped
      </span>
      <small>
        Mode: {getString(data, "mode", "configured")} | From {getString(data, "from.monthKey", "-")} to{" "}
        {getString(data, "to.monthKey", "-")}
      </small>
    </div>
  );
}

export function SettingsPage() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const defaults = useMemo(() => {
    const current = currentMonthYear();
    return { current, previous: previousMonthYear(current) };
  }, []);
  const [resetForm, setResetForm] = useState({
    month: defaults.current.month,
    year: defaults.current.year,
    confirmed: false,
    reopenBudget: false,
  });
  const [carryForm, setCarryForm] = useState({
    fromMonth: defaults.previous.month,
    fromYear: defaults.previous.year,
    toMonth: defaults.current.month,
    toYear: defaults.current.year,
    mode: "configured" as BudgetCarryForwardMode,
    confirmed: false,
  });
  const user = useCurrentUser();
  const status = useSystemStatus();
  const cache = useSystemCache();
  const clearCache = useClearSystemCache();
  const previewReset = usePreviewBudgetMonthReset();
  const resetMonth = useResetBudgetMonth();
  const previewCarryForward = usePreviewCarryForwardBudget();
  const carryForward = useCarryForwardBudget();
  const [passkeys, setPasskeys] = useState<Passkey[]>([]);
  const [passkeyBusy, setPasskeyBusy] = useState(false);

  useEffect(() => {
    void authApi.listPasskeys().then(setPasskeys).catch(() => {
      toast.error("Could not load passkeys");
    });
  }, []);

  async function registerPasskey() {
    setPasskeyBusy(true);
    try {
      const options = await authApi.registrationOptions();
      const response = await startRegistration({ optionsJSON: options });
      await authApi.verifyRegistration(response);
      setPasskeys(await authApi.listPasskeys());
      toast.success("Passkey registered");
    } catch (error) {
      toast.error("Could not register passkey", {
        description: error instanceof Error ? error.message : "Passkey registration was not completed.",
      });
    } finally {
      setPasskeyBusy(false);
    }
  }

  async function removePasskey(credentialID: string) {
    setPasskeyBusy(true);
    try {
      await authApi.removePasskey(credentialID);
      setPasskeys((current) => current.filter((passkey) => passkey.credentialID !== credentialID));
      toast.success("Passkey removed");
    } catch (error) {
      toast.error("Could not remove passkey", {
        description: error instanceof Error ? error.message : "The passkey could not be removed.",
      });
    } finally {
      setPasskeyBusy(false);
    }
  }

  function updateResetForm(field: keyof typeof resetForm, value: number | boolean) {
    setResetForm((current) => ({ ...current, [field]: value }));
  }

  function updateCarryForm(field: keyof typeof carryForm, value: number | boolean | BudgetCarryForwardMode) {
    setCarryForm((current) => ({ ...current, [field]: value }));
  }

  function previewResetMonth() {
    previewReset.mutate({
      month: resetForm.month,
      year: resetForm.year,
      dryRun: true,
    });
  }

  function resetSelectedMonth() {
    resetMonth.mutate(
      {
        month: resetForm.month,
        year: resetForm.year,
        confirm: true,
        reopenBudget: resetForm.reopenBudget,
      },
      {
        onSuccess() {
          updateResetForm("confirmed", false);
        },
      }
    );
  }

  function previewRollover() {
    previewCarryForward.mutate({
      fromMonth: carryForm.fromMonth,
      fromYear: carryForm.fromYear,
      toMonth: carryForm.toMonth,
      toYear: carryForm.toYear,
      mode: carryForm.mode,
      dryRun: true,
    });
  }

  function applyRollover() {
    carryForward.mutate(
      {
        fromMonth: carryForm.fromMonth,
        fromYear: carryForm.fromYear,
        toMonth: carryForm.toMonth,
        toYear: carryForm.toYear,
        mode: carryForm.mode,
      },
      {
        onSuccess() {
          updateCarryForm("confirmed", false);
        },
      }
    );
  }

  return (
    <div className="page-stack">
      <PageHeader title="Settings" description="Profile, display, and system utilities." />

      <div className="content-grid">
        <Surface>
          <SectionTitle title="Profile" />
          {user.isLoading ? <LoadingState label="Loading profile" /> : null}
          {user.isError ? <ErrorState error={user.error} title="Could not load profile" /> : null}
          <div className="key-value-grid">
            <div>
              <span>Username</span>
              <strong>{user.data?.username ?? "Admin"}</strong>
            </div>

            <div>
              <span>Currency</span>
              <strong>INR</strong>
            </div>
            <div>
              <span>Timezone</span>
              <strong>Asia/Kolkata</strong>
            </div>
          </div>
        </Surface>

        <Surface>
          <SectionTitle title="Theme" description={`Resolved theme: ${resolvedTheme}`} />
          <div className="segmented-control" role="group" aria-label="Theme preference">
            <button className={theme === "light" ? "is-selected" : ""} type="button" onClick={() => setTheme("light")}>
              <Sun aria-hidden="true" size={16} />
              Light
            </button>
            <button className={theme === "dark" ? "is-selected" : ""} type="button" onClick={() => setTheme("dark")}>
              <Moon aria-hidden="true" size={16} />
              Dark
            </button>
            <button className={theme === "system" ? "is-selected" : ""} type="button" onClick={() => setTheme("system")}>
              <Monitor aria-hidden="true" size={16} />
              System
            </button>
          </div>
        </Surface>
      </div>

      <Surface>
        <SectionTitle
          title="Passkeys"
          description="Use your device fingerprint, face recognition, or PIN to reveal protected dashboard values."
        />
        <button className="button button--secondary" type="button" disabled={passkeyBusy} onClick={() => void registerPasskey()}>
          {passkeyBusy ? "Working..." : "Register this device"}
        </button>
        {passkeys.length > 0 ? (
          <div className="list-stack">
            {passkeys.map((passkey) => (
              <article className="list-row" key={passkey.credentialID}>
                <span>
                  <strong>{passkey.nickname}</strong>
                  <small>{passkey.createdAt ? new Date(passkey.createdAt).toLocaleDateString() : "Registered device"}</small>
                </span>
                <button className="button button--secondary" type="button" disabled={passkeyBusy} onClick={() => void removePasskey(passkey.credentialID)}>
                  Remove
                </button>
              </article>
            ))}
          </div>
        ) : (
          <p>No passkeys registered yet.</p>
        )}
      </Surface>

      <Surface>
        <SectionTitle title="System" />
        {status.isLoading || cache.isLoading ? <LoadingState label="Loading system state" /> : null}
        {status.isError ? <ErrorState error={status.error} title="Could not load system status" /> : null}
        <div className="key-value-grid">
          <div>
            <span>Status</span>
            <strong>{getString(status.data, "status", "Available")}</strong>
          </div>
          <div>
            <span>Cache</span>
            <strong>{getString(cache.data, "size", "Ready")}</strong>
          </div>
        </div>
        <div className="action-row">
          <button className="button button--secondary" disabled={clearCache.isPending} type="button" onClick={() => clearCache.mutate()}>
            {clearCache.isPending ? "Clearing..." : "Clear system cache"}
          </button>
        </div>
      </Surface>

      <Surface className="danger-zone">
        <SectionTitle
          title="Budget maintenance"
          description="High-impact month operations for the current signed-in workspace."
        />

        <div className="maintenance-grid">
          <section className="maintenance-section maintenance-section--danger">
            <div className="maintenance-header">
              <ShieldAlert aria-hidden="true" size={20} />
              <div>
                <strong>Reset selected month</strong>
                <p>Transactions are soft-deleted and account balances are reversed. Categories and budgets stay.</p>
              </div>
            </div>

            <div className="form-grid">
              <label>
                Month
                <input
                  max={12}
                  min={1}
                  type="number"
                  value={resetForm.month}
                  onChange={(event) => updateResetForm("month", toInputNumber(event.target.value))}
                />
              </label>
              <label>
                Year
                <input
                  max={2100}
                  min={2000}
                  type="number"
                  value={resetForm.year}
                  onChange={(event) => updateResetForm("year", toInputNumber(event.target.value))}
                />
              </label>
            </div>

            <label className="checkbox-row">
              <input
                checked={resetForm.reopenBudget}
                type="checkbox"
                onChange={(event) => updateResetForm("reopenBudget", event.target.checked)}
              />
              <span>
                Reopen closed budget after reset
                <small>Use this when you want to enter fresh transactions for a closed month.</small>
              </span>
            </label>

            <ResetMonthResult data={resetMonth.data ?? previewReset.data} />

            <div className="action-row">
              <button
                className="button button--secondary"
                disabled={previewReset.isPending || resetMonth.isPending}
                type="button"
                onClick={previewResetMonth}
              >
                <Search aria-hidden="true" size={16} />
                {previewReset.isPending ? "Checking..." : "Preview reset"}
              </button>
              <label className="checkbox-row checkbox-row--inline">
                <input
                  checked={resetForm.confirmed}
                  type="checkbox"
                  onChange={(event) => updateResetForm("confirmed", event.target.checked)}
                />
                <span>Confirm reset</span>
              </label>
              <button
                className="button button--danger"
                disabled={!resetForm.confirmed || resetMonth.isPending || previewReset.isPending}
                type="button"
                onClick={resetSelectedMonth}
              >
                <RotateCcw aria-hidden="true" size={16} />
                {resetMonth.isPending ? "Resetting..." : "Reset month"}
              </button>
            </div>
          </section>

          <section className="maintenance-section">
            <div className="maintenance-header">
              <ArrowRightLeft aria-hidden="true" size={20} />
              <div>
                <strong>Carry forward rollover</strong>
                <p>Matching target allocations receive the source month rollover amount.</p>
              </div>
            </div>

            <div className="form-grid">
              <label>
                From month
                <input
                  max={12}
                  min={1}
                  type="number"
                  value={carryForm.fromMonth}
                  onChange={(event) => updateCarryForm("fromMonth", toInputNumber(event.target.value))}
                />
              </label>
              <label>
                From year
                <input
                  max={2100}
                  min={2000}
                  type="number"
                  value={carryForm.fromYear}
                  onChange={(event) => updateCarryForm("fromYear", toInputNumber(event.target.value))}
                />
              </label>
              <label>
                To month
                <input
                  max={12}
                  min={1}
                  type="number"
                  value={carryForm.toMonth}
                  onChange={(event) => updateCarryForm("toMonth", toInputNumber(event.target.value))}
                />
              </label>
              <label>
                To year
                <input
                  max={2100}
                  min={2000}
                  type="number"
                  value={carryForm.toYear}
                  onChange={(event) => updateCarryForm("toYear", toInputNumber(event.target.value))}
                />
              </label>
              <label>
                Mode
                <select
                  value={carryForm.mode}
                  onChange={(event) => updateCarryForm("mode", event.target.value as BudgetCarryForwardMode)}
                >
                  {carryForwardModes.map((mode) => (
                    <option key={mode.value} value={mode.value}>
                      {mode.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <CarryForwardResult data={carryForward.data ?? previewCarryForward.data} />

            <div className="action-row">
              <button
                className="button button--secondary"
                disabled={previewCarryForward.isPending || carryForward.isPending}
                type="button"
                onClick={previewRollover}
              >
                <Search aria-hidden="true" size={16} />
                {previewCarryForward.isPending ? "Checking..." : "Preview rollover"}
              </button>
              <label className="checkbox-row checkbox-row--inline">
                <input
                  checked={carryForm.confirmed}
                  type="checkbox"
                  onChange={(event) => updateCarryForm("confirmed", event.target.checked)}
                />
                <span>Confirm overwrite</span>
              </label>
              <button
                className="button button--danger"
                disabled={!carryForm.confirmed || carryForward.isPending || previewCarryForward.isPending}
                type="button"
                onClick={applyRollover}
              >
                <ArrowRightLeft aria-hidden="true" size={16} />
                {carryForward.isPending ? "Applying..." : "Apply rollover"}
              </button>
            </div>
          </section>
        </div>
      </Surface>
    </div>
  );
}
