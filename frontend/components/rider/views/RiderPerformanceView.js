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
import styles from "@/app/rider/rider.module.css";

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-GB");
}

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
      setBanner({ tone: "error", title: "Check the date range.", text: rangeError });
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
        ? { tone: "error", title: "Could not load all performance data.", text: failed.message }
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

  return (
    <>
      <PageHeader
        eyebrow="My performance"
        title="Earnings, ratings and history"
        description="Review completed deliveries and customer feedback for the period you choose."
        actions={
          <form className={styles.dateForm} onSubmit={handleSubmit}>
            <label>From<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
            <label>To<input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
            <button className={`${styles.btn} ${styles.btnSecondary}`} type="submit">Apply</button>
          </form>
        }
      />

      {banner && (
        <StatusBanner tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      {loading ? (
        <div className={styles.loadingBlock}>Loading performance…</div>
      ) : (
        <>
          <section className={styles.statGrid}>
            <article className={styles.statCard}>
              <span>Total earnings</span>
              <strong className={styles.statText}>{formatEGP(earnings?.total_earnings)}</strong>
              <small>80% of delivered fees</small>
            </article>
            <article className={styles.statCard}>
              <span>Completed deliveries</span>
              <strong>{formatNumber(earnings?.completed_deliveries)}</strong>
              <small>In selected period</small>
            </article>
            <article className={styles.statCard}>
              <span>Average rating</span>
              <strong>{rating?.avg_rating == null ? "—" : formatRating(rating.avg_rating)}</strong>
              <small>{formatNumber(rating?.ratings_count)} ratings</small>
            </article>
          </section>

          <div className={styles.twoColumn}>
            <section className={styles.card}>
              <div className={styles.cardHead}>
                <div>
                  <p className={styles.eyebrow}>Customer feedback</p>
                  <h2>Rating breakdown</h2>
                </div>
              </div>
              <div className={styles.ratingRows}>
                {[
                  ["5 stars", rating?.five_star],
                  ["4 stars", rating?.four_star],
                  ["3 stars", rating?.three_star],
                  ["2 stars", rating?.two_star],
                  ["1 star", rating?.one_star],
                ].map(([label, count]) => {
                  const total = Number(rating?.ratings_count) || 0;
                  const share = total ? (Number(count) || 0) / total : 0;
                  return (
                    <div className={styles.ratingRow} key={label}>
                      <span>{label}</span>
                      <span className={styles.ratingTrack} aria-hidden="true">
                        <i style={{ width: `${Math.round(share * 100)}%` }} />
                      </span>
                      <span>{formatNumber(count)}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className={styles.card}>
              <div className={styles.cardHead}>
                <div>
                  <p className={styles.eyebrow}>Selected period</p>
                  <h2>Earnings summary</h2>
                </div>
              </div>
              <dl className={styles.details}>
                <div><dt>Total delivery fees</dt><dd>{formatEGP(earnings?.total_delivery_fees)}</dd></div>
                <div><dt>Your earnings</dt><dd>{formatEGP(earnings?.total_earnings)}</dd></div>
                <div><dt>Completed</dt><dd>{formatNumber(earnings?.completed_deliveries)}</dd></div>
              </dl>
            </section>
          </div>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              <div>
                <p className={styles.eyebrow}>Past work</p>
                <h2>Delivery history</h2>
              </div>
              <span className={styles.muted}>{history.length} records</span>
            </div>

            {history.length === 0 ? (
              <div className={styles.empty}>No deliveries in this period.</div>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Delivery</th>
                      <th>Business</th>
                      <th>Status</th>
                      <th>Assigned</th>
                      <th>Picked up</th>
                      <th>Delivered</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr key={item.delivery_id}>
                        <td>#{item.delivery_id}<small>Order #{item.order_id}</small></td>
                        <td>{item.business_name}</td>
                        <td><span className={styles.statusPill} data-status={item.status}>{item.status}</span></td>
                        <td>{formatDateTime(item.assigned_at)}</td>
                        <td>{formatDateTime(item.picked_up_at)}</td>
                        <td>{formatDateTime(item.delivered_at)}</td>
                        <td>{item.tracking_time == null ? "—" : `${item.tracking_time} min`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
