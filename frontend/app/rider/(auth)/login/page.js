"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Field from "@/components/rider/Field";
import StatusBanner from "@/components/rider/StatusBanner";
import { getMe, loginRider, logoutRider } from "@/lib/rider-api";
import styles from "@/app/rider/rider.module.css";

export default function RiderLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [otherUser, setOtherUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      const result = await getMe();
      if (cancelled || !result.ok || !result.data) return;

      if (result.data.user_type === "rider") {
        router.replace("/rider");
        return;
      }

      setOtherUser(result.data.user_type);
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, [router]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setBanner(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = {};
    if (!form.username.trim()) found.username = "Enter your username.";
    if (!form.password) found.password = "Enter your password.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    const result = await loginRider(form.username.trim(), form.password);
    setSubmitting(false);

    if (result.ok) {
      router.push("/rider");
      router.refresh();
      return;
    }

    setBanner({
      tone: "error",
      title: result.message || "Wrong username or password.",
      text:
        result.status === 0
          ? "Make sure the backend is running and try again."
          : "Check your details and try again.",
    });
  }

  async function handleLogout() {
    await logoutRider();
    setOtherUser(null);
    setBanner(null);
    router.refresh();
  }

  return (
    <div className={`${styles.authCard} ${styles.authCardWide}`}>
      <h1 className={styles.authTitle}>Rider sign in</h1>
      <p className={styles.authLead}>
        Manage your availability, active deliveries and performance.
      </p>

      {otherUser && (
        <div className={styles.authNote}>
          <StatusBanner
            tone="info"
            title={`You are already signed in as a ${otherUser}.`}
          >
            <p>Log out first, then sign in with your rider account.</p>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
              onClick={handleLogout}
            >
              Log out
            </button>
          </StatusBanner>
        </div>
      )}

      {banner && (
        <div className={styles.authNote}>
          <StatusBanner
            tone={banner.tone}
            title={banner.title}
            onDismiss={() => setBanner(null)}
          >
            {banner.text}
          </StatusBanner>
        </div>
      )}

      <form
        className={`${styles.form} ${styles.authForm}`}
        method="post"
        onSubmit={handleSubmit}
        noValidate
      >
        <Field
          label="Username"
          name="username"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
          autoComplete="username"
          required
          placeholder="e.g. ali.ibrahim"
        />
        <Field
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
          required
        />
        <button
          type="submit"
          className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`}
          disabled={submitting}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className={styles.authFoot}>
        <span className={styles.muted}>New to DashZone?</span>
        <Link href="/rider/register">Create a rider account</Link>
      </div>
    </div>
  );
}
