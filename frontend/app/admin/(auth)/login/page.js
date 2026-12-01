"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import { adminApi } from "@/lib/admin-api";
import s from "@/app/ui.module.css";

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    adminApi.me().then((r) => {
      if (alive && r.ok && r.data?.user_type === "admin") router.replace("/admin");
    });
    return () => {
      alive = false;
    };
  }, [router]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Enter both your username and password.");
      return;
    }
    setBusy(true);
    const result = await adminApi.login(username.trim(), password);
    setBusy(false);
    if (!result.ok) {
      setError(result.message || "Could not sign in.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className={s.authCard}>
      <h1 className={s.authTitle}>Admin sign in</h1>
      <p className={s.authLead}>
        Approve businesses, manage zones and vouchers, and check the books.
        Admin accounts are created by a Super Admin.
      </p>

      <form onSubmit={submit} className={`${s.form} ${s.authForm}`} noValidate>
        <div className={s.field}>
          <label className={s.label} htmlFor="admin-username">
            Username
          </label>
          <input
            id="admin-username"
            className={s.input}
            autoComplete="username"
            maxLength={30}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="mona.hassan"
            aria-invalid={error && !username.trim() ? "true" : undefined}
            required
          />
        </div>
        <div className={s.field}>
          <label className={s.label} htmlFor="admin-password">
            Password
          </label>
          <div className={s.passwordWrap}>
            <input
              id="admin-password"
              className={s.input}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={error && !password ? "true" : undefined}
              required
            />
            <button
              type="button"
              className={s.passwordToggle}
              onClick={() => setShowPassword((v) => !v)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        {error && (
          <p className={s.errorText} role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={`${s.btn} ${s.btnPrimary} ${s.btnBlock}`} disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
          {!busy && <Icon name="arrow" size={16} />}
        </button>
      </form>

      <p className={s.authFootNote}>
        <Icon name="shield" size={14} className={s.inlineIcon} />
        Only admin accounts can sign in here
      </p>
    </div>
  );
}
