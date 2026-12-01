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
import styles from "@/app/rider/rider.module.css";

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
      setBanner({ tone: "error", title: "Could not load everything.", text: failed.message });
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
      setBanner({ tone: "error", title: "Availability was not changed.", text: result.message });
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
        eyebrow="Rider workspace"
        title={profile ? `Welcome, ${profile.rider_name.split(" ")[0]}.` : "Your rider workspace"}
        description="Manage your shift, deliveries and performance from one place."
        actions={
          <span className={`${styles.availabilityBadge} ${available ? styles.available : styles.unavailable}`}>
            {available ? "Available" : "Unavailable"}
          </span>
        }
      />

      {banner && (
        <StatusBanner tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      {loading ? (
        <div className={styles.loadingBlock}>Loading your dashboard…</div>
      ) : (
        <>
          <section className={styles.statGrid}>
            <article className={styles.statCard}>
              <span className={styles.statIcon} aria-hidden="true"><Icon name="route" size={17} /></span>
              <span>Active deliveries</span>
              <strong>{deliveries.length}</strong>
              <small>Assigned or picked up</small>
            </article>
            <article className={styles.statCard}>
              <span className={styles.statIcon} aria-hidden="true"><Icon name="bike" size={17} /></span>
              <span>Picked up</span>
              <strong>{pickedUp}</strong>
              <small>Currently on the road</small>
            </article>
            <article className={styles.statCard}>
              <span className={styles.statIcon} aria-hidden="true"><Icon name="map" size={17} /></span>
              <span>Zone</span>
              <strong className={styles.statText}>{profile?.zone_name || "—"}</strong>
              <small>{profile?.vehicle_type || "Vehicle"}</small>
            </article>
          </section>

          <div className={styles.twoColumn}>
            <section className={styles.card}>
              <div className={styles.cardHead}>
                <div>
                  <p className={styles.eyebrow}>Shift status</p>
                  <h2>Availability</h2>
                </div>
              </div>
              <p className={styles.muted}>
                Turn availability on when you are ready to receive new assignments.
              </p>
              <div className={styles.switchRow}>
                <div className={styles.switchText}>
                  <span className={styles.switchTitle} id="availability-label">
                    {available ? "You are receiving orders" : "You are off shift"}
                  </span>
                  <span className={styles.switchHint}>
                    {busy ? "Updating…" : available ? "Switch off to pause new assignments" : "Switch on to start your shift"}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={available}
                  aria-labelledby="availability-label"
                  className={styles.switch}
                  onClick={toggleAvailability}
                  disabled={busy}
                />
              </div>
            </section>

            <section className={styles.card}>
              <div className={styles.cardHead}>
                <div>
                  <p className={styles.eyebrow}>Profile</p>
                  <h2>{profile?.rider_name || "Rider"}</h2>
                </div>
              </div>
              <dl className={styles.details}>
                <div><dt>Vehicle</dt><dd>{profile?.vehicle_type || "—"}</dd></div>
                <div><dt>Plate</dt><dd>{profile?.plate_no || "—"}</dd></div>
                <div><dt>Zone</dt><dd>{profile?.zone_name || "—"}</dd></div>
                <div><dt>Account</dt><dd>{profile?.account_status || "—"}</dd></div>
              </dl>
            </section>
          </div>

          <section className={styles.card}>
            <div className={styles.cardHead}>
              <div>
                <p className={styles.eyebrow}>Up next</p>
                <h2>Active deliveries</h2>
              </div>
              <Link href="/rider/deliveries" className={styles.textLink}>View all <Icon name="arrow" size={15} /></Link>
            </div>
            {deliveries.length === 0 ? (
              <div className={styles.empty}>No active deliveries right now.</div>
            ) : (
              <div className={styles.previewList}>
                {deliveries.slice(0, 3).map((item) => (
                  <div className={styles.previewRow} key={item.delivery_id}>
                    <div>
                      <strong>{item.business_name}</strong>
                      <span>Delivery #{item.delivery_id} · {item.customer_name}</span>
                    </div>
                    <span className={styles.statusPill} data-status={item.status}>{item.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
