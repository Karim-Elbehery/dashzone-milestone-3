"use client";

import Icon from "@/components/partner/Icon";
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
  const icon = tone === "error" ? "alert" : tone === "success" ? "checkCircle" : "info";

  return (
    <div className={`${styles.banner} ${toneClass}`} role={tone === "error" ? "alert" : "status"}>
      <span className={styles.bannerIcon} aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      <div className={styles.bannerBody}>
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
          <Icon name="close" size={18} />
        </button>
      )}
    </div>
  );
}
