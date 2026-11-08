import {
  BarChart3,
  CalendarDays,
  FolderTree,
  Landmark,
  ReceiptText,
  Repeat2,
  Settings,
  Target,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

import { PageHeader } from "@/components/shared/page";

const links = [
  {
    to: "/calendar",
    label: "Calendar",
    description: "Inspect month-wise activity and each day transactions.",
    icon: CalendarDays,
  },
  {
    to: "/transactions",
    label: "Transactions",
    description: "Search and filter full transaction history.",
    icon: ReceiptText,
  },
  {
    to: "/categories",
    label: "Categories",
    description: "Manage income, expense, and planning categories.",
    icon: FolderTree,
  },
  {
    to: "/loans",
    label: "Loans",
    description: "Track outstanding liabilities and repayment history.",
    icon: Landmark,
  },
  {
    to: "/investments",
    label: "Investments",
    description: "Review investments and transaction history.",
    icon: TrendingUp,
  },
  {
    to: "/goals",
    label: "Savings Goals",
    description: "Monitor long-term targets and contributions.",
    icon: Target,
  },
  {
    to: "/recurring",
    label: "Recurring Rules",
    description: "Manage repeating financial activity.",
    icon: Repeat2,
  },
  {
    to: "/reports",
    label: "Reports",
    description: "Open daily, monthly, yearly, and net worth reports.",
    icon: BarChart3,
  },
  {
    to: "/settings",
    label: "Settings",
    description: "Profile, theme, system status, and cache utilities.",
    icon: Settings,
  },
];

export function MorePage() {
  return (
    <div className="page-stack">
      <PageHeader
        title="More"
        description="Additional areas for planning, reports, automation, and settings."
      />

      <section className="link-grid" aria-label="More sections">
        {links.map(({ to, label, description, icon: Icon }) => (
          <Link className="link-card" key={to} to={to}>
            <Icon aria-hidden="true" size={20} />
            <span>
              <strong>{label}</strong>
              <small>{description}</small>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
