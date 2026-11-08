import { useState, type FormEvent } from "react";
import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/contexts/theme-context";
import { useLogin } from "@/features/api-hooks";

interface LoginPageProps {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const login = useLogin();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login.mutate({ username, password }, { onSuccess: onLogin });
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-card__header">
          <div className="brand-icon">
            <img alt="Personal Finance Manager logo" src="/logo.png" />
          </div>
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
        </div>

        <div>
          <p className="eyebrow">Private workspace</p>
          <h1 id="login-title">Personal Finance Manager</h1>
          <p>Sign in to manage accounts, budgets, transactions, and reports.</p>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              autoComplete="username"
              name="username"
              required
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              name="password"
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <button className="button button--primary" disabled={login.isPending} type="submit">
            {login.isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
