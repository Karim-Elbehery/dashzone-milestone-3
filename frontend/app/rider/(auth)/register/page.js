"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Field from "@/components/rider/Field";
import StatusBanner from "@/components/rider/StatusBanner";
import { getZones, registerRider } from "@/lib/rider-api";
import { validateRiderRegistration } from "@/lib/rider-validation";
import { hasErrors } from "@/lib/validation";
import styles from "@/app/rider/rider.module.css";

const EMPTY_FORM = {
  first_name: "",
  middle_name: "",
  last_name: "",
  username: "",
  password: "",
  email: "",
  phone: "",
  dob: "",
  vehicle_type: "",
  plate_no: "",
  license_no: "",
  zone_id: "",
};

export default function RiderRegisterPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [zones, setZones] = useState([]);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getZones().then((result) => {
      if (cancelled) return;
      if (result.ok) setZones(result.data || []);
      else
        setBanner({
          tone: "error",
          title: "Could not load zones.",
          text: result.message,
        });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setBanner(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = validateRiderRegistration(form);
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
      vehicle_type: form.vehicle_type.trim(),
      plate_no: form.plate_no.trim(),
      license_no: form.license_no.trim(),
      zone_id: Number(form.zone_id),
    };

    setSubmitting(true);
    const result = await registerRider(body);
    setSubmitting(false);

    if (result.ok) {
      setCreated(true);
      return;
    }

    setBanner({
      tone: "error",
      title: result.code === -2 ? "That rider account already exists." : "Could not create the account.",
      text: result.message,
    });
  }

  if (created) {
    return (
      <div className={`${styles.authCard} ${styles.authCardWide}`}>
        <h1 className={styles.authSuccessTitle}>Your rider account was created.</h1>
        <p className={styles.authSuccessText}>
          You can now sign in and start managing your availability and deliveries.
        </p>
        <div className={styles.authSuccessActions}>
          <Link href="/rider/login" className={`${styles.btn} ${styles.btnPrimary}`}>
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
      <h1 className={styles.authTitle}>Create a rider account</h1>
      <p className={styles.authLead}>
        Add your account, vehicle, licence and working zone.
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

      <form
        className={`${styles.form} ${styles.authForm}`}
        method="post"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className={styles.formGrid}>
          <Field label="First name" name="first_name" value={form.first_name} onChange={handleChange} error={errors.first_name} maxLength={30} required />
          <Field label="Middle name" name="middle_name" value={form.middle_name} onChange={handleChange} error={errors.middle_name} maxLength={30} hint="Optional." />
          <Field label="Last name" name="last_name" value={form.last_name} onChange={handleChange} error={errors.last_name} maxLength={30} required />
          <Field label="Username" name="username" value={form.username} onChange={handleChange} error={errors.username} maxLength={30} required />
          <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} maxLength={30} required />
          <Field label="Date of birth" name="dob" type="date" value={form.dob} onChange={handleChange} error={errors.dob} hint="Optional." />
          <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} maxLength={100} className={styles.fieldFull} required />
          <Field label="Phone number" name="phone" type="tel" value={form.phone} onChange={handleChange} error={errors.phone} maxLength={11} inputMode="numeric" placeholder="01012345678" className={styles.fieldFull} required />
          <Field label="Vehicle type" name="vehicle_type" value={form.vehicle_type} onChange={handleChange} error={errors.vehicle_type} maxLength={30} placeholder="Motorcycle, bicycle, car…" required />
          <Field label="Plate number" name="plate_no" value={form.plate_no} onChange={handleChange} error={errors.plate_no} maxLength={15} required />
          <Field label="Licence number" name="license_no" value={form.license_no} onChange={handleChange} error={errors.license_no} maxLength={20} required />
          <Field label="Working zone" name="zone_id" as="select" value={form.zone_id} onChange={handleChange} error={errors.zone_id} required>
            <option value="">Choose a zone</option>
            {zones.map((zone) => (
              <option key={zone.zone_id} value={zone.zone_id}>
                {zone.zone_name}
              </option>
            ))}
          </Field>
        </div>

        <button type="submit" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`} disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className={styles.authFoot}>
        <span className={styles.muted}>Already have a rider account?</span>
        <Link href="/rider/login">Log in</Link>
      </div>
    </div>
  );
}
