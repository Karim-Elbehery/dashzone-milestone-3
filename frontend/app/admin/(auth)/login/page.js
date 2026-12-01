"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import { adminApi } from "@/lib/admin-api";
import s from "@/app/admin/admin.module.css";

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { let alive = true; adminApi.me().then(r => { if(alive && r.ok && r.data?.user_type === "admin") router.replace("/admin"); }); return () => { alive = false; }; }, [router]);
  async function submit(e) {
    e.preventDefault(); setError("");
    if (!username.trim() || !password) { setError("Enter both your username and password."); return; }
    setBusy(true);
    const result = await adminApi.login(username.trim(), password);
    setBusy(false);
    if (!result.ok) { setError(result.message || "Could not sign in."); return; }
    router.replace("/admin"); router.refresh();
  }
  return (
    <div className={s.loginCard}>
      <p className={s.loginKicker}><Icon name="shield" size={15} /> Secure workspace</p>
      <h1>Admin sign in</h1>
      <p className={s.loginLead}>Manage the marketplace, people and performance in one place. Admin accounts are created by a Super Admin.</p>
      <form onSubmit={submit} className={s.form} noValidate>
        <label>
          Username
          <input autoComplete="username" maxLength={30} value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. mona.hassan" required />
        </label>
        <label>
          Password
          <span className={s.passwordWrap}>
            <input type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
            <button type="button" className={s.passwordToggle} onClick={() => setShowPassword(v => !v)} aria-pressed={showPassword}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </span>
        </label>
        {error && <p className={s.error} role="alert"><Icon name="alert" size={16} />{error}</p>}
        <button className={`${s.primary} ${s.primaryLarge}`} disabled={busy}>
          {busy ? <span className={s.spinner} aria-hidden="true" /> : null}
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
