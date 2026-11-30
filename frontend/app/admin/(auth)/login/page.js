"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import { adminApi } from "@/lib/admin-api";
import s from "@/app/admin/admin.module.css";
export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
  return <div className={s.loginPage}><div className={s.loginCard}>
    <Link href="/" className={s.brand}><BrandMark size={32}/><span><strong>DashZone</strong><small>Administration</small></span></Link>
    <p className={s.eyebrow}>SECURE WORKSPACE</p><h1>Admin sign in</h1><p className={s.muted}>Manage the marketplace, people and performance in one place.</p>
    <form onSubmit={submit} className={s.form}><label>Username<input autoComplete="username" maxLength={30} value={username} onChange={e => setUsername(e.target.value)} required /></label>
    <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
    {error && <p className={s.error} role="alert">{error}</p>}
    <button className={s.primary} disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form>
    <Link href="/" className={s.backLink}>← Back to DashZone</Link>
  </div></div>;
}
