"use client";

import { useState } from "react";
import Field from "@/components/partner/Field";
import Modal from "@/components/partner/Modal";
import StatusBanner from "@/components/partner/StatusBanner";
import { formatEGP } from "@/lib/format";
import { validatePromotion } from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";

export default function PromotionDialog({
  product,
  submitting = false,
  serverError = null,
  onClose,
  onSubmit,
}) {
  const [amount, setAmount] = useState(
    Number(product.discount_amount) > 0 ? String(product.discount_amount) : "",
  );
  const [error, setError] = useState(null);

  const maximum = Number(product.price) / 2;
  const currentDiscount = Number(product.discount_amount || 0);

  function handleSubmit(event) {
    event.preventDefault();

    const found = validatePromotion(amount, product.price);
    setError(found);
    if (found) return;

    onSubmit(Number(amount));
  }

  return (
    <Modal
      open
      onClose={() => {
        if (!submitting) onClose();
      }}
      title="Set a discount"
      description={product.product_name}
    >
      {serverError && (
        <StatusBanner tone="error" title="Could not set the discount.">
          {serverError}
        </StatusBanner>
      )}

      <div className={styles.promoSummary}>
        <div className={styles.promoRow}>
          <span className={styles.promoLabel}>Price</span>
          <span className={styles.promoValue}>{formatEGP(product.price)}</span>
        </div>
        <div className={styles.promoRow}>
          <span className={styles.promoLabel}>Current discount</span>
          <span className={styles.promoValue}>
            {currentDiscount > 0 ? formatEGP(currentDiscount) : "None"}
          </span>
        </div>
        <div className={styles.promoRow}>
          <span className={styles.promoLabel}>Final price now</span>
          <span className={styles.promoValue}>
            {formatEGP(product.final_price)}
          </span>
        </div>
        <div className={styles.promoRow}>
          <span className={styles.promoLabel}>Maximum discount</span>
          <span className={styles.promoValue}>{formatEGP(maximum)}</span>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Field
          label="Discount amount"
          name="discount_amount"
          type="number"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value);
            setError(null);
          }}
          error={error}
          min="0"
          max={maximum}
          step="0.01"
          inputMode="decimal"
          hint={`EGP. Half of the price is ${formatEGP(maximum)}. Set 0 to remove the discount.`}
          required
        />

        <div className={styles.modalFooter}>
          {currentDiscount > 0 && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnDanger}`}
              onClick={() => onSubmit(0)}
              disabled={submitting}
            >
              Remove discount
            </button>
          )}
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
            {submitting ? "Saving…" : "Save discount"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
