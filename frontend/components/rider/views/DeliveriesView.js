"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/rider/PageHeader";
import StatusBanner from "@/components/rider/StatusBanner";
import Icon from "@/components/partner/Icon";
import { useRiderSession } from "@/components/rider/RiderSession";
import {
  getActiveDeliveries,
  markDelivered,
  markPickedUp,
} from "@/lib/rider-api";
import styles from "@/components/rider/styles";

function formatTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

const STAGES = ["Assigned", "Picked Up", "Delivered"];

export default function DeliveriesView() {
  const { refreshSide } = useRiderSession();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [banner, setBanner] = useState(null);

  async function load() {
    setLoading(true);
    const result = await getActiveDeliveries();
    if (result.ok) setDeliveries(result.data || []);
    else setBanner({ tone: "error", title: "Could not load deliveries", text: result.message });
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
      setBanner({ tone: "error", title: "The delivery was not updated", text: result.message });
      return;
    }

    setBanner({ tone: "success", title: result.message });
    await load();
    refreshSide?.();
  }

  return (
    <>
      <PageHeader
        title="Deliveries"
        description="Pick up each order, then mark it delivered at the door"
      />

      {banner && (
        <StatusBanner tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      {loading ? (
        <div className={styles.skeletonGrid} role="status">
          <span className="dz-sr">Loading deliveries…</span>
          {[0, 1].map((i) => (
            <span key={i} className={`${styles.skeleton} ${styles.skeletonTicket}`} />
          ))}
        </div>
      ) : deliveries.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>No active deliveries</p>
          <p className={styles.emptyText}>New assignments appear here while you are taking orders.</p>
        </div>
      ) : (
        <div className={styles.ticketGrid}>
          {deliveries.map((delivery) => {
            const picked = delivery.status === "Picked Up";
            const busy = busyId === delivery.delivery_id;
            const stage = STAGES.indexOf(delivery.status);

            return (
              <article className={styles.ticket} key={delivery.delivery_id}>
                <div className={styles.ticketHead}>
                  <span className={styles.ticketNo}>Delivery #{delivery.delivery_id}</span>
                  <span className={`${styles.badge} ${picked ? styles.badgeActive : styles.badgePending}`}>
                    {delivery.status}
                  </span>
                </div>

                <ol className={styles.route}>
                  <li className={styles.routeStop}>
                    <span className={styles.routeLabel}>Pick up</span>
                    <span className={styles.routeName}>{delivery.business_name}</span>
                  </li>
                  <li className={`${styles.routeStop} ${styles.routeEnd}`}>
                    <span className={styles.routeLabel}>Drop off</span>
                    <span className={styles.routeName}>{delivery.customer_name}</span>
                    <span className={styles.routeMeta}>
                      {[delivery.address_description, delivery.zone_name].filter(Boolean).join(" · ")}
                    </span>
                  </li>
                </ol>

                <div className={styles.ticketTear} aria-hidden="true" />

                <div className={styles.ticketFacts}>
                  <span>
                    Order <b>#{delivery.order_id}</b>
                  </span>
                  <span>
                    Assigned <b>{formatTime(delivery.assigned_at)}</b>
                  </span>
                </div>

                <ol className={styles.stages} aria-label={`Journey stage: ${delivery.status}`}>
                  {STAGES.map((name, index) => (
                    <li
                      key={name}
                      className={index < stage ? styles.stageDone : index === stage ? styles.stageNow : undefined}
                    >
                      {name === "Picked Up" ? "Picked up" : name}
                    </li>
                  ))}
                </ol>

                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`}
                  onClick={() => act(delivery)}
                  disabled={busy}
                >
                  {busy ? "Updating…" : picked ? "Mark as delivered" : "Mark as picked up"}
                  {!busy && <Icon name="arrow" size={16} />}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
