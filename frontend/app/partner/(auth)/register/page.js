"use client";

import { useState } from "react";
import Link from "next/link";
import Field from "@/components/partner/Field";
import StatusBanner from "@/components/partner/StatusBanner";
import { registerPartner } from "@/lib/partner-api";
import { hasErrors, validatePartnerRegistration } from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";

const EMPTY_FORM = {
  first_name: "",
  middle_name: "",
  last_name: "",
  username: "",
  password: "",
  email: "",
  phone: "",
  dob: "",
};

export default function PartnerRegisterPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setBanner(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = validatePartnerRegistration(form);
    setErrors(found);
    if (hasErrors(found)) {
      setBanner({
        tone: "error",
        title: "Check the highlighted fields.",
        text: "A few details are missing or not in the right format.",
      });
      return;
    }

    const body = {
      first_name: form.first_name.trim(),
      middle_name: form.middle_name.trim() || null,
      last_name: form.last_name.trim(),
      username: form.username.trim(),
      password: form.password,
      email: form.email.trim(),
      phone: form.phone.trim(),
      dob: form.dob || null,
    };

    setSubmitting(true);
    const result = await registerPartner(body);
    setSubmitting(false);

    if (result.ok) {
      setCreated(true);
      return;
    }

    if (result.code === -2) {
      setBanner({
        tone: "error",
        title: "That account already exists.",
        text: result.message,
      });
      return;
    }

    setBanner({ tone: "error", title: "Could not create the account.", text: result.message });
  }

  if (created) {
    return (
      <div className={`${styles.authCard} ${styles.authCardWide}`}>
        <h1 className={styles.authSuccessTitle}>Your account was created.</h1>
        <p className={styles.authSuccessText}>
          You can now log in and register your business. Approval usually
          happens after an admin reviews the details.
        </p>
        <div className={styles.authSuccessActions}>
          <Link
            href="/partner/login"
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            Log in
          </Link>
          <Link href="/" className={`${styles.btn} ${styles.btnSecondary}`}>
            Back to start
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.authCard} ${styles.authCardWide}`}>
      <h1 className={styles.authTitle}>Create a partner account</h1>
      <p className={styles.authLead}>
        This account manages one business on DashZone. You will add the
        business details after signing in.
      </p>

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
        <div className={styles.formGrid}>
          <Field
            label="First name"
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
            error={errors.first_name}
            autoComplete="given-name"
            maxLength={30}
            required
          />
          <Field
            label="Middle name"
            name="middle_name"
            value={form.middle_name}
            onChange={handleChange}
            error={errors.middle_name}
            autoComplete="additional-name"
            maxLength={30}
            hint="Optional."
          />
          <Field
            label="Last name"
            name="last_name"
            value={form.last_name}
            onChange={handleChange}
            error={errors.last_name}
            autoComplete="family-name"
            maxLength={30}
            required
          />
          <Field
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
            autoComplete="username"
            maxLength={30}
            hint="You will use this to sign in."
            required
          />
          <Field
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="new-password"
            maxLength={30}
            hint="Up to 30 characters."
            required
          />
          <Field
            label="Date of birth"
            name="dob"
            type="date"
            value={form.dob}
            onChange={handleChange}
            error={errors.dob}
            autoComplete="bday"
            hint="Optional."
          />
          <Field
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            autoComplete="email"
            maxLength={100}
            className={styles.fieldFull}
            required
          />
          <Field
            label="Phone number"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
            autoComplete="tel"
            inputMode="numeric"
            maxLength={11}
            placeholder="01012345678"
            hint="11 digits, no spaces."
            className={styles.fieldFull}
            required
          />
        </div>

        <button
          type="submit"
          className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`}
          disabled={submitting}
        >
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className={styles.authFoot}>
        <span className={styles.muted}>Already have an account?</span>
        <Link href="/partner/login">Log in</Link>
      </div>
    </div>
  );
}
