"use client";

import styles from "@/app/rider/rider.module.css";

export default function StatusBanner({
  tone = "info",
  title,
  children,
  onDismiss,
}) {
  const toneClass =
    tone === "error"
      ? styles.bannerError
      : tone === "success"
        ? styles.bannerSuccess
        : styles.bannerInfo;

  return (
    <div className={`${styles.banner} ${toneClass}`} role="status">
      <div>
        {title && <p className={styles.bannerTitle}>{title}</p>}
        {children && <div className={styles.bannerText}>{children}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          className={styles.bannerClose}
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          ×
        </button>
      )}
    </div>
  );
}
