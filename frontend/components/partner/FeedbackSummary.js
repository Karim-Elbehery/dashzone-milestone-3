import { formatNumber, formatRating, pluralize } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";

const STARS = [
  { key: "five_star", label: "5 stars" },
  { key: "four_star", label: "4 stars" },
  { key: "three_star", label: "3 stars" },
  { key: "two_star", label: "2 stars" },
  { key: "one_star", label: "1 star" },
];

export default function FeedbackSummary({ feedback }) {
  const count = Number(feedback?.number_of_feedbacks || 0);
  const average = Number(feedback?.avg_rating || 0);
  const maximum = Math.max(
    ...STARS.map((item) => Number(feedback?.[item.key] || 0)),
    1,
  );

  return (
    <div className={styles.card}>
      <div className={styles.sectionHead}>
        <div>
          <h2 className={styles.sectionTitle}>All-time customer feedback</h2>
          <p className={styles.sectionText}>
            Every rating since the business opened, not only the selected
            period.
          </p>
        </div>
      </div>

      {count === 0 ? (
        <p className={styles.note}>No customer feedback yet.</p>
      ) : (
        <div className={styles.feedbackGrid}>
          <div className={styles.ratingBlock}>
            <p className={styles.ratingValue}>{formatRating(average)}</p>
            <div className={styles.stars} aria-hidden="true">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  style={{
                    color:
                      star <= Math.round(average)
                        ? undefined
                        : "var(--line-strong)",
                  }}
                >
                  ★
                </span>
              ))}
            </div>
            <p className={styles.ratingMeta}>
              {formatNumber(count)} {pluralize(count, "rating", "ratings")}
            </p>
          </div>

          <div>
            {STARS.map((row) => {
              const value = Number(feedback?.[row.key] || 0);
              const width = (value / maximum) * 100;

              return (
                <div className={styles.starRow} key={row.key}>
                  <span className={styles.starLabel}>{row.label}</span>
                  <span className={styles.starTrack} aria-hidden="true">
                    <span
                      className={styles.starFill}
                      style={{ width: `${width}%` }}
                    />
                  </span>
                  <span className={styles.starCount}>
                    {formatNumber(value)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
