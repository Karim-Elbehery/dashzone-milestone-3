"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/rider/PageHeader";
import StatusBanner from "@/components/rider/StatusBanner";
import {
  getRiderEarnings,
  getRiderHistory,
  getRiderRating,
} from "@/lib/rider-api";
import {
  daysAgoISO,
  formatEGP,
  formatNumber,
  formatRating,
  todayISO,
} from "@/lib/format";
import { validateDateRange } from "@/lib/validation";
import styles from "@/components/rider/styles";

function formatTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

const STARS = [
  ["5 stars", "five_star"],
  ["4 stars", "four_star"],
  ["3 stars", "three_star"],
  ["2 stars", "two_star"],
  ["1 star", "one_star"],
];

export default function RiderPerformanceView() {
  const [from, setFrom] = useState(daysAgoISO(29));
  const [to, setTo] = useState(todayISO());
  const [earnings, setEarnings] = useState(null);
  const [rating, setRating] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  async function load(nextFrom = from, nextTo = to) {
    const rangeError = validateDateRange(nextFrom, nextTo);
    if (rangeError) {
      setBanner({ tone: "error", title: "Check the date range", text: rangeError });
      return;
    }

    setLoading(true);
    const [earningsResult, ratingResult, historyResult] = await Promise.all([
      getRiderEarnings(nextFrom, nextTo),
      getRiderRating(),
      getRiderHistory(nextFrom, nextTo),
    ]);

    if (earningsResult.ok) setEarnings(earningsResult.data);
    if (ratingResult.ok) setRating(ratingResult.data);
    if (historyResult.ok) setHistory(historyResult.data || []);

    const failed = [earningsResult, ratingResult, historyResult].find((item) => !item.ok);
    setBanner(
      failed
        ? { tone: "error", title: "Could not load all performance data", text: failed.message }
        : null,
    );
    setLoading(false);
  }

  useEffect(() => {
    void Promise.resolve().then(() => load(daysAgoISO(29), todayISO()));
    // The default period is fetched once; later fetches are form submissions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    load();
  }

  const ratingsCount = Number(rating?.ratings_count) || 0;
  const timed = history.map((item) => Number(item.tracking_time)).filter((value) => Number.isFinite(value) && value > 0);
  const averageTime = timed.length ? Math.round(timed.reduce((sum, value) => sum + value, 0) / timed.length) : null;
  const topStar = Math.max(...STARS.map(([, key]) => Number(rating?.[key]) || 0), 1);

  return (
    <>
      <PageHeader
        title="Performance"
        description="Earnings, ratings and every delivery in the period you choose"
      />

      <form className={styles.rangeCard} onSubmit={handleSubmit}>
        <div className={styles.rangeFields}>
          <label className={styles.field}>
            <span className={styles.label}>From</span>
            <input className={styles.input} type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>To</span>
            <input className={styles.input} type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>
        <div className={styles.rangeActions}>
          <button className={`${styles.btn} ${styles.btnSecondary}`} type="submit" disabled={loading}>
            {loading ? "Updating…" : "Apply"}
          </button>
        </div>
      </form>

      {banner && (
        <StatusBanner tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      {loading ? (
        <div className={styles.skeletonWrap} role="status">
          <span className="dz-sr">Loading performance…</span>
          <div className={styles.skeletonGrid}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`${styles.skeleton} ${styles.skeletonCard}`} />
            ))}
          </div>
          <span className={`${styles.skeleton} ${styles.skeletonPanel}`} />
        </div>
      ) : (
        <>
          <div className={styles.statGrid}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Your earnings</span>
              <span className={styles.statValue}>{formatEGP(earnings?.total_earnings)}</span>
              <span className={styles.statFoot}>
                80% of {formatEGP(earnings?.total_delivery_fees)} in delivery fees
              </span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Completed deliveries</span>
              <span className={styles.statValue}>{formatNumber(earnings?.completed_deliveries)}</span>
              <span className={styles.statFoot}>In the selected period</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Average delivery time</span>
              <span className={styles.statValue}>
                {averageTime == null ? "—" : formatNumber(averageTime)}
                {averageTime != null && <span className={styles.statUnit}>min</span>}
              </span>
              <span className={styles.statFoot}>
                {timed.length
                  ? `Fastest ${Math.min(...timed)} min, slowest ${Math.max(...timed)} min`
                  : "No timed deliveries in this period"}
              </span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Average rating</span>
              <span className={styles.statValue}>
                {rating?.avg_rating == null ? "—" : formatRating(rating.avg_rating)}
                <span className={styles.statUnit}>/ 5</span>
              </span>
              <span className={styles.statFoot}>From {formatNumber(ratingsCount)} ratings, all time</span>
            </div>
          </div>

          <div className={`${styles.section} ${styles.panelGrid}`}>
            <section className={styles.panel} aria-labelledby="history-heading">
              <div className={styles.panelHead}>
                <div>
                  <h2 className={styles.sectionTitle} id="history-heading">
                    Delivery history
                  </h2>
                  <p className={styles.sectionText}>{formatNumber(history.length)} deliveries in this period</p>
                </div>
              </div>
              {history.length === 0 ? (
                <p className={styles.panelEmpty}>No deliveries in this period</p>
              ) : (
                <div className={styles.panelTable}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th scope="col">Delivery</th>
                        <th scope="col">Business</th>
                        <th scope="col">Status</th>
                        <th scope="col">Delivered</th>
                        <th scope="col" className={styles.num}>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((item) => (
                        <tr key={item.delivery_id}>
                          <td>
                            <span className={styles.ticketNo}>#{item.delivery_id}</span>
                            <span className={styles.cellSub}>Order #{item.order_id}</span>
                          </td>
                          <td>{item.business_name}</td>
                          <td>
                            <span className={`${styles.badge} ${item.status === "Delivered" ? styles.badgeActive : styles.badgePending}`}>
                              {item.status}
                            </span>
                          </td>
                          <td className={styles.cellTime}>{formatTime(item.delivered_at)}</td>
                          <td className={styles.num}>
                            {item.tracking_time == null ? "—" : `${item.tracking_time} min`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className={styles.panel} aria-labelledby="ratings-heading">
              <div className={styles.panelHead}>
                <div>
                  <h2 className={styles.sectionTitle} id="ratings-heading">
                    Ratings
                  </h2>
                  <p className={styles.sectionText}>What customers gave your deliveries</p>
                </div>
              </div>
              <div className={styles.panelBody}>
                {STARS.map(([label, key]) => {
                  const count = Number(rating?.[key]) || 0;
                  return (
                    <div className={styles.starRow} key={key}>
                      <span className={styles.starLabel}>{label}</span>
                      <span className={styles.starTrack} aria-hidden="true">
                        <span className={styles.starFill} style={{ width: `${(count / topStar) * 100}%` }} />
                      </span>
                      <span className={styles.starCount}>{formatNumber(count)}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
