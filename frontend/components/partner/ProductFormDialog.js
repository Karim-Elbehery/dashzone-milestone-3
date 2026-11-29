"use client";

import { useState } from "react";
import Field from "@/components/partner/Field";
import Modal from "@/components/partner/Modal";
import StatusBanner from "@/components/partner/StatusBanner";
import { formatEGP } from "@/lib/format";
import { hasErrors, validateProduct } from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";

export default function ProductFormDialog({
  product = null,
  categories = [],
  submitting = false,
  serverError = null,
  onClose,
  onSubmit,
  onEditDiscount,
}) {
  const [form, setForm] = useState({
    name: product?.product_name || "",
    description: product?.description || "",
    category: product?.category || "",
    price: product ? String(product.price) : "",
    available: product ? Boolean(product.is_available) : true,
  });
  const [errors, setErrors] = useState({});

  const currentDiscount = Number(product?.discount_amount || 0);
  const discountBlocksPrice =
    currentDiscount > 0 &&
    Number(form.price) > 0 &&
    Number(form.price) < 2 * currentDiscount;

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const found = validateProduct(form, currentDiscount);
    setErrors(found);
    if (hasErrors(found)) return;

    onSubmit({
      name: form.name.trim(),
      description: form.description.trim() || null,
      category: form.category.trim(),
      price: Number(form.price),
      is_available: form.available,
    });
  }

  return (
    <Modal
      open
      onClose={() => {
        if (!submitting) onClose();
      }}
      title={product ? "Edit product" : "Add product"}
      description={
        product
          ? "Changes apply to the storefront immediately."
          : "The product starts in the list you can manage here."
      }
    >
      {serverError && (
        <StatusBanner tone="error" title="Could not save the product.">
          <p>{serverError}</p>
          {discountBlocksPrice && onEditDiscount && (
            <div className={styles.bannerActions}>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
                onClick={() => onEditDiscount(product)}
              >
                Edit discount
              </button>
            </div>
          )}
        </StatusBanner>
      )}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Field
          label="Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          maxLength={100}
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
          hint="Optional. Shown under the product name."
        />

        <Field
          label="Category"
          name="category"
          value={form.category}
          onChange={handleChange}
          error={errors.category}
          maxLength={50}
          suggestions={categories}
          hint={
            categories.length > 0
              ? "Start typing to reuse a category you already use."
              : "For example Starters, Main dishes or Desserts."
          }
          required
        />

        <Field
          label="Price"
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          error={errors.price}
          min="0.01"
          step="0.01"
          inputMode="decimal"
          hint={
            currentDiscount > 0
              ? `Current discount is ${formatEGP(currentDiscount)}. The price must stay at least ${formatEGP(2 * currentDiscount)}.`
              : "EGP, at most two decimals."
          }
          required
        />

        {discountBlocksPrice && (
          <div className={styles.noteWarn}>
            <p>
              The current discount ({formatEGP(currentDiscount)}) is more than
              half of the new price. Remove or lower the discount first.
            </p>
            {product && onEditDiscount && (
              <div className={styles.bannerActions}>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
                  onClick={() => onEditDiscount(product)}
                >
                  Edit discount
                </button>
              </div>
            )}
          </div>
        )}

        <Field
          label="Available"
          name="available"
          type="checkbox"
          value={form.available}
          onChange={handleChange}
          hint="Unavailable products stay in the list but cannot be ordered."
        />

        <div className={styles.modalFooter}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`${styles.btn} ${styles.btnPrimary}`}
            disabled={submitting}
          >
            {submitting ? "Saving…" : product ? "Save changes" : "Add product"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
