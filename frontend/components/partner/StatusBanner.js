import Icon from "@/components/partner/Icon";
import styles from "@/app/partner/partner.module.css";

const TONES = {
  success: styles.bannerSuccess,
  error: styles.bannerError,
  warning: styles.bannerWarning,
  info: styles.bannerInfo,
};

const ICONS = {
  success: "checkCircle",
  error: "alert",
  warning: "alert",
  info: "info",
};

export default function StatusBanner({
  tone = "info",
  title,
  children,
  onDismiss,
  className = "",
}) {
  const role = tone === "error" ? "alert" : "status";

  return (
    <div
      className={`${styles.banner} ${TONES[tone] || TONES.info} ${className}`}
      role={role}
      aria-live={tone === "error" ? "assertive" : "polite"}
    >
      <span className={styles.bannerIcon}>
        <Icon name={ICONS[tone] || "info"} size={18} />
      </span>
      <div className={styles.bannerText}>
        {title && <p className={styles.bannerTitle}>{title}</p>}
        <div>{children}</div>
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
