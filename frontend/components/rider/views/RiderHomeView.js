"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/rider/PageHeader";
import StatusBanner from "@/components/rider/StatusBanner";
import Icon from "@/components/partner/Icon";
import {
  getActiveDeliveries,
  getRiderProfile,
  setRiderAvailability,
} from "@/lib/rider-api";
import { formatNumber } from "@/lib/format";
import styles from "@/components/rider/styles";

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
  const [profile, setProfile] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState(null);

  async function load() {
    setLoading(true);
    const [profileResult, deliveryResult] = await Promise.all([
      getRiderProfile(),
      getActiveDeliveries(),
    ]);

    if (profileResult.ok) setProfile(profileResult.data);
    if (deliveryResult.ok) setDeliveries(deliveryResult.data || []);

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
  }

  const available = Boolean(profile?.is_available);
  const pickedUp = deliveries.filter((item) => item.status === "Picked Up").length;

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
              <span className={styles.statValue}>{formatNumber(deliveries.length)}</span>
              <span className={styles.statFoot}>Assigned or picked up</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>On the road</span>
              <span className={styles.statValue}>{formatNumber(pickedUp)}</span>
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
        </>
      )}
    </>
  );
}
