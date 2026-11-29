"use client";

import CustomerModal from "@/components/customer/CustomerModal";
import styles from "@/app/partner/partner.module.css";

// Asks before anything that cannot be undone and says what will happen.
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = "Confirm",
  busyLabel = "Working…",
  danger = false,
  busy = false,
  onConfirm,
  onClose,
}) {
  return (
    <CustomerModal open={open} onClose={busy ? () => {} : onClose} title={title}>
      <div className={styles.stack}>{children}</div>
      <div className={styles.modalFooter}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnSecondary}`}
          onClick={onClose}
          disabled={busy}
        >
          Keep it
        </button>
        <button
          type="button"
          className={`${styles.btn} ${danger ? styles.btnDanger : styles.btnPrimary}`}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </CustomerModal>
  );
}
