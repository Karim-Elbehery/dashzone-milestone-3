"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/rider/PageHeader";
import StatusBanner from "@/components/rider/StatusBanner";
import Icon from "@/components/partner/Icon";
import CountUp from "@/components/ui/CountUp";
import { useRiderSession } from "@/components/rider/RiderSession";
import {
  getActiveDeliveries,
  getRiderEarnings,
  getRiderHistory,
  getRiderProfile,
  getRiderRating,
  setRiderAvailability,
} from "@/lib/rider-api";
import { daysAgoISO, formatEGP, formatNumber, formatRating, todayISO } from "@/lib/format";
import styles from "@/components/rider/styles";

function formatWhen(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function AvailabilitySwitch({ available, busy, onToggle }) {
  return (
    <div className={styles.switchControl}>
      <span className={styles.switchLabel} id="availability-label">
        {busy ? "Updating…" : available ? "Taking orders" : "Off shift"}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={available}
        aria-labelledby="availability-label"
        className={styles.switch}
        onClick={onToggle}
        disabled={busy}
      />
    </div>
  );
}

export default function RiderHomeView() {
  const { refreshSide } = useRiderSession();
  const [profile, setProfile] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [week, setWeek] = useState(null);
  const [recent, setRecent] = useState([]);
  const [rating, setRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState(null);

  async function load() {
    setLoading(true);
    const [profileResult, deliveryResult, weekResult, historyResult, ratingResult] = await Promise.all([
      getRiderProfile(),
      getActiveDeliveries(),
      getRiderEarnings(daysAgoISO(7), todayISO()),
      getRiderHistory(daysAgoISO(30), todayISO()),
      getRiderRating(),
    ]);

    if (profileResult.ok) setProfile(profileResult.data);
    if (deliveryResult.ok) setDeliveries(deliveryResult.data || []);
    if (weekResult.ok) setWeek(weekResult.data);
    if (historyResult.ok) setRecent(historyResult.data || []);
    if (ratingResult.ok) setRating(ratingResult.data);

    const failed = [profileResult, deliveryResult].find((result) => !result.ok);
    if (failed) {
      setBanner({ tone: "error", title: "Could not load everything", text: failed.message });
    }
    setLoading(false);
  }

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  async function toggleAvailability() {
    if (!profile) return;
    setBusy(true);
    const next = !Boolean(profile.is_available);
    const result = await setRiderAvailability(next);
    setBusy(false);

    if (!result.ok) {
      setBanner({ tone: "error", title: "Availability was not changed", text: result.message });
      return;
    }

    setProfile((current) => ({ ...current, is_available: next }));
    setBanner({ tone: "success", title: result.message });
    refreshSide?.();
  }

  const available = Boolean(profile?.is_available);
  const pickedUp = deliveries.filter((item) => item.status === "Picked Up").length;
  const weekHistory = recent.filter((item) => {
    const date = new Date(item.assigned_at);
    return !Number.isNaN(date.getTime()) && date >= new Date(`${daysAgoISO(7)}T00:00:00`);
  });
  const timed = weekHistory
    .filter((item) => item.status === "Delivered")
    .map((item) => Number(item.tracking_time))
    .filter((value) => Number.isFinite(value) && value > 0);
  const averageTime = timed.length ? Math.round(timed.reduce((sum, value) => sum + value, 0) / timed.length) : null;

  return (
    <>
      <PageHeader
        title={profile?.rider_name || "Home"}
        description={
          profile
            ? [profile.vehicle_type, profile.plate_no, profile.zone_name].filter(Boolean).join(" · ")
            : "Your shift and deliveries"
        }
        actions={
          profile && (
            <AvailabilitySwitch available={available} busy={busy} onToggle={toggleAvailability} />
          )
        }
      />

      {banner && (
        <StatusBanner tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      {loading ? (
        <div className={styles.skeletonWrap} role="status">
          <span className="dz-sr">Loading your dashboard…</span>
          <div className={styles.skeletonGrid}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`${styles.skeleton} ${styles.skeletonCard}`} />
            ))}
          </div>
          <span className={`${styles.skeleton} ${styles.skeletonPanel}`} />
        </div>
      ) : (
        <>
          <div className={styles.statGridThree}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Active deliveries</span>
              <span className={styles.statValue}><CountUp value={deliveries.length} /></span>
              <span className={styles.statFoot}>Assigned or picked up</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>On the road</span>
              <span className={styles.statValue}><CountUp value={pickedUp} /></span>
              <span className={styles.statFoot}>Picked up, not yet delivered</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Account</span>
              <span className={styles.statValue}>{profile?.account_status || "—"}</span>
              <span className={styles.statFoot}>{available ? "Receiving new assignments" : "Not receiving assignments"}</span>
            </div>
          </div>

          <section className={`${styles.panel} ${styles.section}`} aria-labelledby="next-heading">
            <div className={styles.panelHead}>
              <div>
                <h2 className={styles.sectionTitle} id="next-heading">
                  Up next
                </h2>
                <p className={styles.sectionText}>Deliveries in the order they were assigned</p>
              </div>
              <Link href="/rider/deliveries" className={styles.textLink}>
                All deliveries <Icon name="arrow" size={14} />
              </Link>
            </div>
            {deliveries.length === 0 ? (
              <p className={styles.panelEmpty}>No active deliveries right now</p>
            ) : (
              <ul className={styles.rowList}>
                {deliveries.map((item) => (
                  <li className={styles.row} key={item.delivery_id}>
                    <span className={styles.ticketNo}>#{item.delivery_id}</span>
                    <span className={styles.rowMain}>
                      <span className={styles.rowTitle}>
                        {item.business_name}
                        <Icon name="arrow" size={13} className={styles.rowArrow} />
                        {item.customer_name}
                      </span>
                      <span className={styles.rowSub}>
                        {item.address_description || item.zone_name}
                      </span>
                    </span>
                    <span
                      className={`${styles.badge} ${item.status === "Picked Up" ? styles.badgeActive : styles.badgePending}`}
                    >
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className={`${styles.section} ${styles.panelGrid}`}>
            <section className={styles.panel} aria-labelledby="recent-heading">
              <div className={styles.panelHead}>
                <div>
                  <h2 className={styles.sectionTitle} id="recent-heading">
                    Recent deliveries
                  </h2>
                  <p className={styles.sectionText}>Your last finished runs, past 30 days</p>
                </div>
                <Link href="/rider/performance" className={styles.textLink}>
                  History <Icon name="arrow" size={14} />
                </Link>
              </div>
              {recent.length === 0 ? (
                <p className={styles.panelEmpty}>No finished deliveries in the past 30 days</p>
              ) : (
                <ul className={styles.rowList}>
                  {recent.slice(0, 5).map((item) => (
                    <li className={styles.row} key={item.delivery_id}>
                      <span
                        className={`${styles.dot} ${item.status === "Delivered" ? styles.dotOn : ""}`}
                        aria-hidden="true"
                      />
                      <span className={styles.rowMain}>
                        <span className={styles.rowTitle}>
                          <span className={styles.ticketNo}>#{item.order_id}</span> {item.business_name}
                        </span>
                        <span className={styles.rowSub}>
                          {item.status === "Delivered" ? `Delivered ${formatWhen(item.delivered_at)}` : "Cancelled"}
                        </span>
                      </span>
                      <span className={styles.rowValue}>
                        {item.status === "Delivered" && item.tracking_time != null ? `${item.tracking_time} min` : "—"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={styles.panel} aria-labelledby="week-heading">
              <div className={styles.panelHead}>
                <div>
                  <h2 className={styles.sectionTitle} id="week-heading">
                    This week
                  </h2>
                  <p className={styles.sectionText}>The last 7 days, up to today</p>
                </div>
              </div>
              <dl className={styles.weekList}>
                <div className={styles.weekLine}>
                  <dt>Earnings</dt>
                  <dd><CountUp value={week?.total_earnings ?? 0} format={formatEGP} /></dd>
                </div>
                <div className={styles.weekLine}>
                  <dt>Completed deliveries</dt>
                  <dd><CountUp value={week?.completed_deliveries ?? 0} /></dd>
                </div>
                <div className={styles.weekLine}>
                  <dt>Average delivery time</dt>
                  <dd>{averageTime == null ? "—" : <><CountUp value={averageTime} /> min</>}</dd>
                </div>
                <div className={styles.weekLine}>
                  <dt>Your rating, all time</dt>
                  <dd>
                    {rating?.avg_rating != null ? (
                      <>
                        <CountUp value={rating.avg_rating} format={formatRating} /> / 5
                      </>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
              </dl>
              <p className={styles.weekFoot}>
                You keep 80% of each delivery fee. {formatNumber(rating?.ratings_count || 0)} customers have rated you
              </p>
            </section>
          </div>
        </>
      )}
    </>
  );
}
