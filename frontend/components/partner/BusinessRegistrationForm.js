"use client";

import { useState } from "react";
import Field from "@/components/partner/Field";
import { formatEGP, toInputTime } from "@/lib/format";
import {
  hasErrors,
  validateBusinessRegistration,
} from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";

function initialForm(business) {
  if (!business) {
    return {
      name: "",
      description: "",
      website: "",
      zone_id: "",
      opening_hour: "",
      closing_hour: "",
      expected_delivery_time: "",
      phone: "",
      business_type: "",
      cuisine_type: "",
      food_category: "",
      pharmacy_type: "",
    };
  }

  return {
    name: business.business_name || "",
    description: business.description || "",
    website: business.link_website || "",
    zone_id: String(business.zone_id || ""),
    opening_hour: toInputTime(business.opening_hour),
    closing_hour: toInputTime(business.closing_hour),
    expected_delivery_time: String(business.expected_delivery_time ?? ""),
    phone: business.phones?.[0] || "",
    business_type: business.business_type || "",
    cuisine_type: business.cuisine_type || "",
    food_category: business.food_category || "",
    pharmacy_type: business.pharmacy_type || "",
  };
}

export default function BusinessRegistrationForm({
  business = null,
  zones = [],
  mode = "register",
  submitting = false,
  onSubmit,
}) {
  const [form, setForm] = useState(() => initialForm(business));
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleTypeChange(type) {
    setForm((current) => ({
      ...current,
      business_type: type,
      cuisine_type: type === "Restaurant" ? current.cuisine_type : "",
      food_category: type === "Restaurant" ? current.food_category : "",
      pharmacy_type: type === "Pharmacy" ? current.pharmacy_type : "",
    }));
    setErrors((current) => ({
      ...current,
      business_type: undefined,
      cuisine_type: undefined,
      food_category: undefined,
      pharmacy_type: undefined,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const found = validateBusinessRegistration(form);
    setErrors(found);
    if (hasErrors(found)) return;

    const isRestaurant = form.business_type === "Restaurant";

    onSubmit({
      name: form.name.trim(),
      description: form.description.trim() || null,
      link_website: form.website.trim() || null,
      zone_id: Number(form.zone_id),
      opening_hour: form.opening_hour,
      closing_hour: form.closing_hour,
      expected_delivery_time: Number(form.expected_delivery_time),
      phone: form.phone.trim() || null,
      business_type: form.business_type,
      cuisine_type: isRestaurant ? form.cuisine_type.trim() : null,
      food_category: isRestaurant ? form.food_category.trim() : null,
      pharmacy_type: isRestaurant ? null : form.pharmacy_type.trim(),
    });
  }

  const zoneOptions = zones.map((zone) => ({
    value: String(zone.zone_id),
    label: `${zone.zone_name} — ${formatEGP(zone.delivery_fee)} delivery`,
  }));

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.formGrid}>
        <Field
          label="Business name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          maxLength={100}
          className={styles.fieldFull}
          required
        />

        <Field
          label="Description"
          name="description"
          type="textarea"
          value={form.description}
          onChange={handleChange}
          error={errors.description}
          maxLength={255}
          rows={3}
          hint="Optional. What do you sell or offer?"
          className={styles.fieldFull}
        />

        <Field
          label="Website"
          name="website"
          value={form.website}
          onChange={handleChange}
          error={errors.website}
          maxLength={255}
          placeholder="example.com"
          hint="Optional. We add https:// when opening the link."
          className={styles.fieldFull}
        />

        <Field
          label="Zone"
          name="zone_id"
          type="select"
          value={form.zone_id}
          onChange={handleChange}
          error={errors.zone_id}
          options={zoneOptions}
          placeholder="Choose a zone"
          hint="Customers in this zone can order from you."
          required
        />

        <Field
          label="Expected delivery time"
          name="expected_delivery_time"
          type="number"
          value={form.expected_delivery_time}
          onChange={handleChange}
          error={errors.expected_delivery_time}
          min="1"
          step="1"
          inputMode="numeric"
          hint="Minutes, for example 30."
          required
        />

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
          label="Phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          error={errors.phone}
          inputMode="numeric"
          maxLength={11}
          placeholder="01012345678"
          hint="Optional. 11 digits."
          className={styles.fieldFull}
        />

        <div className={styles.fieldFull}>
          <span className={styles.label}>
            Business type
            <span className={styles.req} aria-hidden="true">
              {" "}
              *
            </span>
          </span>
          <div
            className={styles.choiceGrid}
            role="radiogroup"
            aria-label="Business type"
          >
            {["Restaurant", "Pharmacy"].map((type) => (
              <label
                key={type}
                className={`${styles.choice} ${
                  form.business_type === type ? styles.choiceSelected : ""
                }`}
              >
                <input
                  className={styles.choiceInput}
                  type="radio"
                  name="business_type"
                  value={type}
                  checked={form.business_type === type}
                  onChange={() => handleTypeChange(type)}
                />
                <span className={styles.choiceBody}>
                  <span className={styles.choiceTitle}>{type}</span>
                  <span className={styles.choiceText}>
                    {type === "Restaurant"
                      ? "Food and drinks"
                      : "Medicines and health products"}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {errors.business_type && (
            <p className={styles.errorText}>{errors.business_type}</p>
          )}
        </div>

        {form.business_type === "Restaurant" && (
          <>
            <Field
              label="Cuisine type"
              name="cuisine_type"
              value={form.cuisine_type}
              onChange={handleChange}
              error={errors.cuisine_type}
              maxLength={50}
              placeholder="Egyptian"
              required
            />
            <Field
              label="Food category"
              name="food_category"
              value={form.food_category}
              onChange={handleChange}
              error={errors.food_category}
              maxLength={50}
              placeholder="Fast food"
              required
            />
          </>
        )}

        {form.business_type === "Pharmacy" && (
          <Field
            label="Pharmacy type"
            name="pharmacy_type"
            value={form.pharmacy_type}
            onChange={handleChange}
            error={errors.pharmacy_type}
            maxLength={50}
            placeholder="Retail"
            className={styles.fieldFull}
            required
          />
        )}
      </div>

      <div className={styles.formActions}>
        <button
          type="submit"
          className={`${styles.btn} ${styles.btnPrimary}`}
          disabled={submitting}
        >
          {submitting
            ? "Submitting…"
            : mode === "reregister"
              ? "Register again"
              : "Register business"}
        </button>
      </div>
    </form>
  );
}
