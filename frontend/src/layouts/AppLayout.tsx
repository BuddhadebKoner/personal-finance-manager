import {
  BadgeIndianRupee,
  BarChart3,
  FolderTree,
  Home,
  Landmark,
  LogOut,
  Menu,
  Moon,
  PiggyBank,
  ReceiptText,
  Repeat2,
  Settings,
  Sun,
  Target,
  TrendingUp,
  WalletCards,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

import { useTheme } from "@/contexts/theme-context";
import { useCurrentUser, useLogout } from "@/features/api-hooks";

interface AppLayoutProps {
  onLogout: () => void;
}

type NavEntry = {
  to: string;
  label: string;
  icon: typeof Home;
  end?: boolean;
};

const primaryNav: NavEntry[] = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/activity", label: "Activity", icon: ReceiptText },
  { to: "/budgets", label: "Budgets", icon: PiggyBank },
  { to: "/accounts", label: "Accounts", icon: WalletCards },
  { to: "/more", label: "More", icon: Menu },
];

const secondaryNav: NavEntry[] = [
  { to: "/categories", label: "Categories", icon: FolderTree },
  { to: "/loans", label: "Loans", icon: Landmark },
  { to: "/investments", label: "Investments", icon: TrendingUp },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/recurring", label: "Recurring", icon: Repeat2 },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];

const allNav = [...primaryNav, ...secondaryNav];

function NavItem({
  to,
  label,
  icon: Icon,
  end,
}: {
  to: string;
  label: string;
  icon: NavEntry["icon"];
  end?: boolean;
}) {
  return (
    <NavLink className="nav-item" end={end} to={to}>
      <Icon aria-hidden="true" size={18} />
      <span>{label}</span>
    </NavLink>
  );
}

export function AppLayout({ onLogout }: AppLayoutProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const currentUser = useCurrentUser();
  const logout = useLogout();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const username = currentUser.data?.username ?? "Admin";

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <aside className="desktop-sidebar" aria-label="Primary navigation">
        <div className="brand-mark">
          <BadgeIndianRupee aria-hidden="true" size={20} />
          <div>
            <strong>Finance</strong>
            <span>Private manager</span>
          </div>
        </div>

        <nav>
          <p>Main</p>
          {primaryNav.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
          <p>More</p>
          {secondaryNav.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
        </nav>
      </aside>

      <div className="app-frame">
        <header className="app-topbar">
          <div className="app-topbar__identity">
            <button
              aria-controls="mobile-navigation"
              aria-expanded={isMobileMenuOpen}
              aria-label="Open navigation"
              className="icon-button mobile-menu-button"
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu aria-hidden="true" size={18} />
            </button>
            <div className="app-topbar__user">
              <strong>{username}</strong>
              <span>Asia/Kolkata - INR</span>
            </div>
          </div>
          <div className="toolbar">
            <button
              aria-label="Toggle color theme"
              className="icon-button"
              type="button"
              onClick={toggleTheme}
            >
              {resolvedTheme === "dark" ? (
                <Sun aria-hidden="true" size={18} />
              ) : (
                <Moon aria-hidden="true" size={18} />
              )}
            </button>
            <button
              className="button button--secondary"
              disabled={logout.isPending}
              type="button"
              onClick={() => logout.mutate(undefined, { onSettled: onLogout })}
            >
              <LogOut aria-hidden="true" size={16} />
              Logout
            </button>
          </div>
        </header>

        <main className="app-main">
          <Outlet />
        </main>
      </div>

      <div
        className={`mobile-drawer ${isMobileMenuOpen ? "is-open" : ""}`}
        id="mobile-navigation"
      >
        <button
          aria-label="Close navigation"
          className="mobile-drawer__overlay"
          type="button"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <aside className="mobile-drawer__panel" aria-label="Mobile navigation menu">
          <div className="mobile-drawer__header">
            <div className="brand-mark">
              <BadgeIndianRupee aria-hidden="true" size={20} />
              <div>
                <strong>Finance</strong>
                <span>Private manager</span>
              </div>
            </div>
            <button
              aria-label="Close navigation"
              className="icon-button"
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X aria-hidden="true" size={18} />
            </button>
          </div>
          <nav className="mobile-drawer__nav">
            {allNav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                className="mobile-drawer__item"
                end={end}
                key={to}
                to={to}
              >
                <Icon aria-hidden="true" size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {primaryNav.map(({ to, label, icon: Icon, end }) => (
          <NavLink className="mobile-nav__item" end={end} key={to} to={to}>
            <Icon aria-hidden="true" size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
