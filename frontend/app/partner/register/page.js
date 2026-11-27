"use client";

import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "../../../lib/api";
import Field from "../field";
import styles from "../partner.module.css";

const emptyForm = {
  first_name: "",
  middle_name: "",
  last_name: "",
  username: "",
  password: "",
  email: "",
  phone: "",
  dob: "",
};

// Mirrors the backend rules (models.py) so mistakes are caught before sending.
function validate(f) {
  const errors = {};
  if (!f.first_name.trim()) errors.first_name = "Enter your first name.";
  if (!f.last_name.trim()) errors.last_name = "Enter your last name.";
  if (!f.username.trim()) errors.username = "Choose a username.";
  if (!f.password) errors.password = "Choose a password.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }
  if (!/^\d{11}$/.test(f.phone)) {
    errors.phone = "The phone number must be exactly 11 digits.";
  }
  if (f.dob && f.dob > new Date().toISOString().slice(0, 10)) {
    errors.dob = "The date of birth cannot be in the future.";
  }
  return errors;
}

export default function PartnerRegisterPage() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null); // {type: "error" | "success", text}
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "phone" ? value.replace(/\D/g, "") : value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBanner(null);

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    const result = await apiFetch("/auth/partner/register", {
      method: "POST",
      body: {
        first_name: form.first_name.trim(),
        middle_name: form.middle_name.trim() || null, // optional: "" becomes null
        last_name: form.last_name.trim(),
        username: form.username.trim(),
        password: form.password,
        email: form.email.trim(),
        phone: form.phone,
        dob: form.dob || null, // optional: "" becomes null
      },
    });
    setSubmitting(false);

    if (result.ok) {
      setBanner({ type: "success", text: result.message });
      setForm(emptyForm);
    } else {
      setBanner({ type: "error", text: result.message });
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Register as a partner</h1>
        <p className={styles.subtitle}>
          Create your account first. You will register your business after you
          log in.
        </p>

        {banner && (
          <div
            role="alert"
            className={`${styles.banner} ${
              banner.type === "success"
                ? styles.bannerSuccess
                : styles.bannerError
            }`}
          >
            {banner.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Field
            label="First name"
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
            error={errors.first_name}
            maxLength={30}
          />
          <Field
            label="Middle name (optional)"
            name="middle_name"
            value={form.middle_name}
            onChange={handleChange}
            maxLength={30}
          />
          <Field
            label="Last name"
            name="last_name"
            value={form.last_name}
            onChange={handleChange}
            error={errors.last_name}
            maxLength={30}
          />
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
            autoComplete="new-password"
          />
          <Field
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            maxLength={100}
          />
          <Field
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
            maxLength={11}
            inputMode="numeric"
            hint="11 digits, for example 01012345678"
          />
          <Field
            label="Date of birth (optional)"
            name="dob"
            type="date"
            value={form.dob}
            onChange={handleChange}
            error={errors.dob}
          />

          <button type="submit" className={styles.button} disabled={submitting}>
            {submitting ? "Creating your account..." : "Create account"}
          </button>
        </form>

        <div className={styles.links}>
          <Link href="/partner/login">I already have an account</Link>
          <Link href="/">Back to start</Link>
        </div>
      </div>
    </main>
  );
}
