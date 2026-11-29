import { statusLabel, statusTone } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";

const TONES = {
  active: styles.badgeActive,
  pending: styles.badgePending,
  suspended: styles.badgeSuspended,
  rejected: styles.badgeRejected,
  neutral: styles.badgeNeutral,
};

export default function StatusBadge({ status }) {
  const tone = statusTone(status);

  return (
    <span className={`${styles.badge} ${TONES[tone]}`}>
      <span className={styles.badgeDot} aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}
