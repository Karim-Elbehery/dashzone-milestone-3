"use client";

import { useState } from "react";
import Field from "@/components/partner/Field";
import { toInputTime } from "@/lib/format";
import { hasErrors, validateBusinessUpdate } from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";

export default function BusinessEditForm({ business, submitting = false, onSubmit }) {
  const [form, setForm] = useState({
    opening_hour: toInputTime(business.opening_hour),
    closing_hour: toInputTime(business.closing_hour),
    website: business.link_website || "",
    phone: "",
  });
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const found = validateBusinessUpdate(form);
    setErrors(found);
    if (hasErrors(found)) return;

    const payload = {
      opening_hour: form.opening_hour,
      closing_hour: form.closing_hour,
      link_website: form.website.trim(),
    };

    const phone = form.phone.trim();
    if (phone) payload.phone = phone;

    onSubmit(payload);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.formGrid}>
        <Field
          label="Opening hour"
          name="opening_hour"
          type="time"
          value={form.opening_hour}
          onChange={handleChange}
          error={errors.opening_hour}
          required
        />

        <Field
          label="Closing hour"
          name="closing_hour"
          type="time"
          value={form.closing_hour}
          onChange={handleChange}
          error={errors.closing_hour}
          hint="Earlier than opening means the next day."
          required
        />

        <Field
          label="Website"
          name="website"
          value={form.website}
          onChange={handleChange}
          error={errors.website}
          maxLength={255}
          placeholder="example.com"
          hint="Leave empty to remove the website."
          className={styles.fieldFull}
        />

        <Field
          label="Add phone number"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          error={errors.phone}
          inputMode="numeric"
          maxLength={11}
          placeholder="01012345678"
          hint="Optional. Leave blank to keep the numbers already saved. Phone numbers cannot be removed."
          className={styles.fieldFull}
        />
      </div>

      <div className={styles.formActions}>
        <button
          type="submit"
          className={`${styles.btn} ${styles.btnPrimary}`}
          disabled={submitting}
        >
          {submitting ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
