"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Field from "@/components/partner/Field";
import StatusBanner from "@/components/partner/StatusBanner";
import { getMe, loginPartner, logoutPartner } from "@/lib/partner-api";
import styles from "@/app/partner/partner.module.css";

const OTHER_TYPE_LABEL = {
  customer: "customer",
  rider: "rider",
  admin: "admin",
};

export default function PartnerLoginPage() {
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

      if (result.data.user_type === "partner") {
        router.replace("/partner");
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
    const result = await loginPartner(form.username.trim(), form.password);
    setSubmitting(false);

    if (result.ok) {
      router.push("/partner");
      router.refresh();
      return;
    }

    if (result.status === 0 || result.status >= 500) {
      setBanner({ tone: "error", text: result.message });
      return;
    }

    setBanner({
      tone: "error",
      title: result.message || "Wrong username or password.",
      text: "Check your details and try again. If you do not have an account yet, create one first.",
    });
  }

  async function handleLogout() {
    await logoutPartner();
    setOtherUser(null);
    setBanner(null);
    router.refresh();
  }

  const otherLabel = OTHER_TYPE_LABEL[otherUser] || "different";

  return (
    <div className={`${styles.authCard} ${styles.authCardWide}`}>
      <h1 className={styles.authTitle}>Partner sign in</h1>
      <p className={styles.authLead}>
        Manage your business, products and performance in one workspace.
      </p>

      {otherUser && (
        <div className={styles.authNote}>
          <StatusBanner
            tone="info"
            title={`You are signed in as a ${otherLabel}.`}
          >
            <p>
              Log out of that account before signing in as a partner. Only one
              account can be active in this browser.
            </p>
            <div className={styles.authSuccessActions}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
                onClick={handleLogout}
              >
                Log out
              </button>
              <Link
                href="/"
                className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}
              >
                Back to start
              </Link>
            </div>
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

      <form className={`${styles.form} ${styles.authForm}`} onSubmit={handleSubmit} noValidate>
        <Field
          label="Username"
          name="username"
          value={form.username}
          onChange={handleChange}
          error={errors.username}
          autoComplete="username"
          required
          placeholder="e.g. tarek.fouad"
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
        <Link href="/partner/register">Create a partner account</Link>
      </div>

      <p className={styles.authNote}>
        Partner accounts are separate from customer, rider and admin accounts.
      </p>
    </div>
  );
}
