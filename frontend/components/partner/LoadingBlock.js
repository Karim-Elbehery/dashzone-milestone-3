import styles from "@/app/partner/partner.module.css";

export default function LoadingBlock({ variant = "page" }) {
  if (variant === "stats") {
    return (
      <div className={styles.skeletonGrid} role="status" aria-live="polite">
        <span className="dz-sr">Loading…</span>
        {[0, 1, 2, 3].map((item) => (
          <span key={item} className={`${styles.skeleton} ${styles.skeletonCard}`} />
        ))}
      </div>
    );
  }

  if (variant === "table") {
    return (
      <div className={styles.skeletonWrap} role="status" aria-live="polite">
        <span className="dz-sr">Loading…</span>
        <span className={`${styles.skeleton} ${styles.skeletonTitle}`} />
        {[0, 1, 2, 3, 4].map((item) => (
          <span key={item} className={`${styles.skeleton} ${styles.skeletonRow}`} />
        ))}
      </div>
    );
  }

  if (variant === "cards") {
    return (
      <div className={styles.skeletonGrid} role="status" aria-live="polite">
        <span className="dz-sr">Loading…</span>
        {[0, 1, 2].map((item) => (
          <span key={item} className={`${styles.skeleton} ${styles.skeletonCard}`} />
        ))}
      </div>
    );
  }

  return (
    <div className={styles.skeletonWrap} role="status" aria-live="polite">
      <span className="dz-sr">Loading…</span>
      <span className={`${styles.skeleton} ${styles.skeletonTitle}`} />
      <span className={`${styles.skeleton} ${styles.skeletonLine}`} />
      <span className={`${styles.skeleton} ${styles.skeletonLine}`} />
      <span className={`${styles.skeleton} ${styles.skeletonCard}`} />
    </div>
  );
}
