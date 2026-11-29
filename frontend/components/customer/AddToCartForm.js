"use client";

import { useState } from "react";
import StatusBanner from "@/components/partner/StatusBanner";
import { useCustomerSession } from "@/components/customer/CustomerSession";
import { addToCart, createCart } from "@/lib/customer-api";
import { validateQuantity } from "@/lib/customer-validation";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

// Quantity (1–10) and an optional note, then Add_To_Cart. When there is no
// active cart yet, the customer is offered Create_Cart for their active
// address first, so the cart is always created on purpose.
export default function AddToCartForm({ productId, productName, onAdded }) {
  const { refreshCart } = useCustomerSession();
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState(null);
  const [banner, setBanner] = useState(null);
  const [needsCart, setNeedsCart] = useState(false);
  const [busy, setBusy] = useState(false);

  async function add() {
    const result = await addToCart(productId, Number(quantity), notes.trim());
    if (result.ok) {
      setBanner({ tone: "success", text: `${productName} × ${quantity} is in your cart.` });
      setNeedsCart(false);
      setQuantity("1");
      setNotes("");
      refreshCart();
      onAdded?.(result);
      return;
    }
    // -9 from this endpoint means there is no active cart yet.
    if (result.code === -9) {
      setNeedsCart(true);
      setBanner(null);
      return;
    }
    setBanner({ tone: "error", text: result.message });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = validateQuantity(quantity);
    setError(problem);
    if (problem) return;
    setBusy(true);
    await add();
    setBusy(false);
  }

  async function handleCreateCart() {
    setBusy(true);
    const created = await createCart();
    if (!created.ok && created.code !== -2) {
      setBusy(false);
      setNeedsCart(false);
      setBanner({ tone: "error", text: created.message });
      return;
    }
    await add();
    setBusy(false);
  }

  return (
    <div className={styles.stack}>
      <form className={own.addRow} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`qty-${productId}`}>
            Quantity
          </label>
          <input
            id={`qty-${productId}`}
            className={styles.input}
            type="number"
            min={1}
            max={10}
            inputMode="numeric"
            value={quantity}
            onChange={(event) => {
              setQuantity(event.target.value);
              setError(null);
            }}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={error ? `qty-${productId}-error` : undefined}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`note-${productId}`}>
            Note <span className={styles.muted}>(optional)</span>
          </label>
          <input
            id={`note-${productId}`}
            className={styles.input}
            maxLength={255}
            value={notes}
            placeholder="e.g. no onions"
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSmall}`}
          disabled={busy}
        >
          {busy ? "Adding…" : "Add to cart"}
        </button>
      </form>
      {error && (
        <p className={styles.errorText} id={`qty-${productId}-error`}>
          {error}
        </p>
      )}

      {needsCart && (
        <StatusBanner tone="info" title="You do not have a cart yet.">
          <p>A cart is created for your active address. Products must come from businesses in that zone.</p>
          <div className={styles.bannerActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSmall}`}
              onClick={handleCreateCart}
              disabled={busy}
            >
              {busy ? "Creating…" : "Create my cart and add this"}
            </button>
          </div>
        </StatusBanner>
      )}

      {banner && (
        <StatusBanner tone={banner.tone} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}
    </div>
  );
}
