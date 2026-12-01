"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/rider/PageHeader";
import StatusBanner from "@/components/rider/StatusBanner";
import Icon from "@/components/partner/Icon";
import {
  getActiveDeliveries,
  markDelivered,
  markPickedUp,
} from "@/lib/rider-api";
import styles from "@/app/rider/rider.module.css";

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-GB");
}

export default function DeliveriesView() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [banner, setBanner] = useState(null);

  async function load() {
    setLoading(true);
    const result = await getActiveDeliveries();
    if (result.ok) setDeliveries(result.data || []);
    else setBanner({ tone: "error", title: "Could not load deliveries.", text: result.message });
    setLoading(false);
  }

  useEffect(() => {
    void Promise.resolve().then(load);
  }, []);

  async function act(delivery) {
    const pickingUp = delivery.status === "Assigned";
    const action = pickingUp ? "mark this delivery as Picked Up" : "mark this delivery as Delivered";

    if (!window.confirm(`Are you sure you want to ${action}?`)) return;

    setBusyId(delivery.delivery_id);
    const result = pickingUp
      ? await markPickedUp(delivery.delivery_id)
      : await markDelivered(delivery.delivery_id);
    setBusyId(null);

    if (!result.ok) {
      setBanner({ tone: "error", title: "The delivery was not updated.", text: result.message });
      return;
    }

    setBanner({ tone: "success", title: result.message });
    await load();
  }

  return (
    <>
      <PageHeader
        eyebrow="My deliveries"
        title="Active deliveries"
        description="See each assigned delivery and move it through the correct journey stage."
      />

      {banner && (
        <StatusBanner tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      {loading ? (
        <div className={styles.loadingBlock}>Loading deliveries…</div>
      ) : deliveries.length === 0 ? (
        <div className={`${styles.card} ${styles.emptyLarge}`}>
          <div>
            <span className={styles.statIcon} aria-hidden="true"><Icon name="route" size={18} /></span>
            <p className={styles.switchTitle}>No active deliveries</p>
            <p className={styles.switchHint}>New assignments will appear here.</p>
          </div>
        </div>
      ) : (
        <div className={styles.deliveryGrid}>
          {deliveries.map((delivery) => {
            const picked = delivery.status === "Picked Up";
            const busy = busyId === delivery.delivery_id;

            return (
              <article className={styles.deliveryCard} key={delivery.delivery_id}>
                <div className={styles.cardHead}>
                  <div>
                    <p className={styles.eyebrow}>Delivery #{delivery.delivery_id}</p>
                    <h2>{delivery.business_name}</h2>
                  </div>
                  <span className={styles.statusPill} data-status={delivery.status}>{delivery.status}</span>
                </div>

                <dl className={styles.details}>
                  <div><dt>Customer</dt><dd>{delivery.customer_name}</dd></div>
                  <div><dt>Address</dt><dd>{delivery.address_description}</dd></div>
                  <div><dt>Zone</dt><dd>{delivery.zone_name}</dd></div>
                  <div><dt>Order</dt><dd>#{delivery.order_id}</dd></div>
                  <div><dt>Assigned</dt><dd>{formatDateTime(delivery.assigned_at)}</dd></div>
                </dl>

                <div
                  className={styles.progress}
                  style={{ "--progress": picked ? 0.5 : 0 }}
                  aria-label={`Journey stage: ${delivery.status}`}
                >
                  <span className={`${styles.progressDone} ${picked ? "" : styles.progressCurrent}`}>Assigned</span>
                  <span className={picked ? `${styles.progressDone} ${styles.progressCurrent}` : ""}>Picked Up</span>
                  <span>Delivered</span>
                </div>

                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`}
                  onClick={() => act(delivery)}
                  disabled={busy}
                >
                  {busy ? "Updating…" : picked ? "Mark as Delivered" : "Mark as Picked Up"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
