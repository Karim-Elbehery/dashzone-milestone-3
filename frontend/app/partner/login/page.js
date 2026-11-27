"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../../lib/api";
import Field from "../field";
import styles from "../partner.module.css";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    const found = {};
    if (!form.username.trim()) found.username = "Enter your username.";
    if (!form.password) found.password = "Enter your password.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    const result = await apiFetch("/auth/partner/login", {
      method: "POST",
      body: { username: form.username.trim(), password: form.password },
    });
    setSubmitting(false);

    if (result.ok) {
      router.push("/partner");
    } else {
      setMessage(result.message); // "Wrong username or password." comes from the backend
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Partner login</h1>
        <p className={styles.subtitle}>Log in to manage your business.</p>

        {message && (
          <div
            role="alert"
            className={`${styles.banner} ${styles.bannerError}`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Field
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
            maxLength={30}
            autoComplete="username"
          />
          <Field
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            maxLength={30}
            autoComplete="current-password"
          />
          <button type="submit" className={styles.button} disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <div className={styles.links}>
          <Link href="/partner/register">Create a partner account</Link>
          <Link href="/">Back to start</Link>
        </div>
      </div>
    </main>
  );
}
