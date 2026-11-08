import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { ToastViewport } from "@/components/shared/toast-viewport";
import { AccountsPage } from "@/features/accounts/pages/AccountsPage";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { BudgetsPage } from "@/features/budgets/pages/BudgetsPage";
import { CalendarPage } from "@/features/calendar/pages/CalendarPage";
import { CategoriesPage } from "@/features/categories/pages/CategoriesPage";
import { HomePage } from "@/features/dashboard/pages/HomePage";
import { GoalsPage } from "@/features/goals/pages/GoalsPage";
import { InvestmentsPage } from "@/features/investments/pages/InvestmentsPage";
import { LoansPage } from "@/features/loans/pages/LoansPage";
import { MorePage } from "@/features/more/pages/MorePage";
import { RecurringPage } from "@/features/recurring/pages/RecurringPage";
import { ReportsPage } from "@/features/reports/pages/ReportsPage";
import { SettingsPage } from "@/features/settings/pages/SettingsPage";
import { ActivityPage } from "@/features/transactions/pages/ActivityPage";
import { TransactionsPage } from "@/features/transactions/pages/TransactionsPage";
import { AppLayout } from "@/layouts/AppLayout";
import { authTokenStore } from "@/lib/auth-token";
import "./App.css";

function AppRoutes({ onLogout }: { onLogout: () => void }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout onLogout={onLogout} />} path="/">
          <Route index element={<HomePage />} />
          <Route element={<ActivityPage />} path="activity" />
          <Route element={<TransactionsPage />} path="transactions" />
          <Route element={<CalendarPage />} path="calendar" />
          <Route element={<BudgetsPage />} path="budgets" />
          <Route element={<AccountsPage />} path="accounts" />
          <Route element={<MorePage />} path="more" />
          <Route element={<CategoriesPage />} path="categories" />
          <Route element={<LoansPage />} path="loans" />
          <Route element={<InvestmentsPage />} path="investments" />
          <Route element={<GoalsPage />} path="goals" />
          <Route element={<RecurringPage />} path="recurring" />
          <Route element={<ReportsPage />} path="reports" />
          <Route element={<SettingsPage />} path="settings" />
          <Route element={<Navigate replace to="/" />} path="*" />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(authTokenStore.get()));

  return (
    <>
      {isAuthenticated ? (
        <AppRoutes onLogout={() => setIsAuthenticated(false)} />
      ) : (
        <LoginPage onLogin={() => setIsAuthenticated(true)} />
      )}
      <ToastViewport />
    </>
  );
}

export default App;
