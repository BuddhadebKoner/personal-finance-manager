import { Moon, Sun, Monitor } from "lucide-react";

import { PageHeader, SectionTitle, Surface } from "@/components/shared/page";
import { ErrorState, LoadingState } from "@/components/shared/states";
import { useTheme } from "@/contexts/theme-context";
import {
  useClearSystemCache,
  useCurrentUser,
  useSystemCache,
  useSystemStatus,
} from "@/features/api-hooks";
import { getString } from "@/lib/formatters";

export function SettingsPage() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const user = useCurrentUser();
  const status = useSystemStatus();
  const cache = useSystemCache();
  const clearCache = useClearSystemCache();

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
    </div>
  );
}
