"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ConfirmDialog from "@/components/customer/ConfirmDialog";
import CustomerIcon from "@/components/customer/CustomerIcon";
import CustomerModal from "@/components/customer/CustomerModal";
import { useCustomerSession } from "@/components/customer/CustomerSession";
import StarPicker from "@/components/customer/StarPicker";
import EmptyState from "@/components/partner/EmptyState";
import Field from "@/components/partner/Field";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import {
  cancelOrder,
  getAddresses,
  getOrders,
  rateRider,
  reorder,
  submitFeedback,
} from "@/lib/customer-api";
import {
  canCancel,
  formatDateTime,
  formatTime,
  ON_THE_WAY,
  refundAmount,
  relativeArrival,
  stepIndex,
  SUBORDER_STEPS,
} from "@/lib/customer-format";
import { validateFeedback } from "@/lib/customer-validation";
import { formatEGP, formatNumber, pluralize } from "@/lib/format";
import { hasErrors } from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "On the way" },
  { value: "Delivered", label: "Delivered" },
  { value: "Cancelled", label: "Cancelled" },
];

const BADGE = {
  Placed: styles.badgePending,
  "In Progress": styles.badgePending,
  Assigned: styles.badgePending,
  "Picked Up": styles.badgePending,
  Delivered: styles.badgeActive,
  Cancelled: styles.badgeRejected,
};

function OrderStatus({ status }) {
  return (
    <span className={`${styles.badge} ${BADGE[status] || styles.badgeNeutral}`}>
      <span className={styles.badgeDot} aria-hidden="true" />
      {status}
    </span>
  );
}

function stepTime(sub, step) {
  if (step === "Assigned") return sub.assigned_at;
  if (step === "Picked Up") return sub.picked_up_at;
  if (step === "Delivered") return sub.delivered_at;
  return null;
}

function Progress({ sub, orderDate }) {
  if (sub.status === "Cancelled") {
    return <p className={own.cancelledNote}>This part of the order was cancelled.</p>;
  }
  const current = stepIndex(sub.status);
  return (
    <ol className={own.stepper} aria-label={`Progress: ${sub.status}`}>
      {SUBORDER_STEPS.map((step, index) => {
        const done = index <= current;
        const time = step === "Placed" ? orderDate : stepTime(sub, step);
        return (
          <li
            key={step}
            className={`${own.stepItem} ${done ? own.stepDone : ""} ${index === current ? own.stepCurrent : ""}`}
            aria-current={index === current ? "step" : undefined}
          >
            <span className={own.stepBar} aria-hidden="true" />
            <span>
              {step}
              {done && time && <span className={own.stepTime}> · {formatTime(time)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function matches(order, filter) {
  if (filter === "all") return true;
  if (filter === "active") {
    return (
      order.status !== "Cancelled" &&
      (order.suborders || []).some((sub) => ON_THE_WAY.includes(sub.status))
    );
  }
  return order.status === filter;
}

// 3.6c–e: where is my order and when will it arrive, cancel (showing the
// refund) or reorder, and feedback plus rider rating after delivery.
export default function OrdersView() {
  const router = useRouter();
  const { refresh, refreshCart } = useCustomerSession();
  const [view, setView] = useState({ status: "loading" });
  const [addresses, setAddresses] = useState([]);
  const [filter, setFilter] = useState("all");
  const [banner, setBanner] = useState(null);
  const [now, setNow] = useState(null);

  const [cancelling, setCancelling] = useState(null);
  const [reordering, setReordering] = useState(null);
  const [reorderAddress, setReorderAddress] = useState("");
  const [reorderError, setReorderError] = useState(null);
  const [feedbackFor, setFeedbackFor] = useState(null);
  const [feedback, setFeedback] = useState({ headline: "", description: "", rating: 0 });
  const [feedbackErrors, setFeedbackErrors] = useState({});
  const [riderFor, setRiderFor] = useState(null);
  const [riderRating, setRiderRating] = useState(0);
  const [riderError, setRiderError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [orders, addrs] = await Promise.all([getOrders(), getAddresses()]);
    if (orders.status === 401) {
      router.replace("/customer/login");
      return;
    }
    if (!orders.ok) {
      setView({ status: "error", message: orders.message });
      return;
    }
    const list = [...(orders.data || [])].sort(
      (a, b) =>
        String(b.order_date).localeCompare(String(a.order_date)) || b.order_id - a.order_id,
    );
    setAddresses(addrs.ok ? addrs.data || [] : []);
    setNow(new Date());
    setView({ status: "ready", orders: list });
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!cancelled) await load();
    })();
    // Keep the "arrives in" times current while the page is open.
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [load]);

  async function handleCancel() {
    setBusy(true);
    const result = await cancelOrder(cancelling.order_id);
    setBusy(false);
    setCancelling(null);
    setBanner({ tone: result.ok ? "success" : "error", text: result.message });
    if (result.ok) {
      refresh();
      await load();
    }
  }

  function openReorder(order) {
    const active = addresses.find((address) => address.is_active);
    setReorderAddress(active ? String(active.address_id) : "");
    setReorderError(null);
    setReordering(order);
  }

  async function handleReorder(event) {
    event.preventDefault();
    if (!reorderAddress) {
      setReorderError("Choose the address to deliver to.");
      return;
    }
    setBusy(true);
    const result = await reorder(reordering.order_id, Number(reorderAddress));
    setBusy(false);
    if (!result.ok) {
      setReorderError(result.message);
      return;
    }
    setReordering(null);
    refresh();
    refreshCart();
    setBanner({
      tone: "success",
      text: result.message,
      action: { href: "/customer/cart", label: "Go to cart" },
    });
  }

  function openFeedback(sub) {
    setFeedback({ headline: "", description: "", rating: 0 });
    setFeedbackErrors({});
    setFeedbackFor(sub);
  }

  async function handleFeedback(event) {
    event.preventDefault();
    const found = validateFeedback(feedback);
    setFeedbackErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    const result = await submitFeedback(feedbackFor.suborder_id, {
      headline: feedback.headline.trim(),
      description: feedback.description.trim() || null,
      rating: Number(feedback.rating),
    });
    setBusy(false);
    if (!result.ok) {
      setFeedbackErrors({ form: result.message });
      return;
    }
    setFeedbackFor(null);
    setBanner({ tone: "success", text: result.message });
    await load();
  }

  async function handleRider(event) {
    event.preventDefault();
    if (!riderRating) {
      setRiderError("Choose a rating from 1 to 5 stars.");
      return;
    }
    setBusy(true);
    const result = await rateRider(riderFor.suborder_id, riderRating);
    setBusy(false);
    if (!result.ok) {
      setRiderError(result.message);
      return;
    }
    setRiderFor(null);
    setBanner({ tone: "success", text: result.message });
    await load();
  }

  const header = (
    <PageHeader
      eyebrow="Customer"
      title="My orders"
      description="Each business in an order is delivered separately, so each part shows its own progress."
      actions={
        view.status === "ready" && (
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={() => load()}
          >
            <CustomerIcon name="refresh" size={18} />
            Refresh
          </button>
        )
      }
    />
  );

  if (view.status === "loading") {
    return (
      <>
        {header}
        <LoadingBlock variant="table" />
      </>
    );
  }

  if (view.status === "error") {
    return (
      <>
        {header}
        <StatusBanner tone="error" title="Could not load your orders.">
          {view.message}
        </StatusBanner>
      </>
    );
  }

  const shown = view.orders.filter((order) => matches(order, filter));

  return (
    <>
      {header}

      {banner && (
        <StatusBanner tone={banner.tone} onDismiss={() => setBanner(null)}>
          <p>{banner.text}</p>
          {banner.action && (
            <div className={styles.bannerActions}>
              <Link href={banner.action.href} className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSmall}`}>
                {banner.action.label}
              </Link>
            </div>
          )}
        </StatusBanner>
      )}

      {view.orders.length === 0 ? (
        <div className={styles.section}>
          <EmptyState
            title="You have not ordered yet."
            actions={
              <Link href="/customer/browse" className={`${styles.btn} ${styles.btnPrimary}`}>
                Browse businesses
              </Link>
            }
          >
            Your orders and their progress will appear here.
          </EmptyState>
        </div>
      ) : (
        <div className={styles.section}>
          <div className={own.filters} role="group" aria-label="Show orders">
            {FILTERS.map((item) => {
              const count = view.orders.filter((order) => matches(order, item.value)).length;
              return (
                <button
                  key={item.value}
                  type="button"
                  className={`${styles.presetButton} ${filter === item.value ? styles.presetButtonActive : ""}`}
                  aria-pressed={filter === item.value}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label} ({formatNumber(count)})
                </button>
              );
            })}
          </div>

          {shown.length === 0 ? (
            <EmptyState title="No orders here.">Choose another filter.</EmptyState>
          ) : (
            <div className={own.list}>
              {shown.map((order) => {
                const subs = order.suborders || [];
                const cancellable = canCancel(order);
                return (
                  <article className={`${styles.card} ${own.orderCard}`} key={order.order_id}>
                    <header className={own.orderHead}>
                      <div>
                        <div className={own.inlineActions}>
                          <h2 className={own.orderTitle}>Order #{order.order_id}</h2>
                          <OrderStatus status={order.status} />
                        </div>
                        <p className={own.orderMeta}>
                          {formatDateTime(order.order_date)} · {order.zone_name} ·{" "}
                          {formatNumber(order.number_of_suborders)}{" "}
                          {pluralize(order.number_of_suborders, "business", "businesses")} ·{" "}
                          {order.payment_method || "—"}
                        </p>
                      </div>
                      <div className={own.orderAmount}>
                        <p className={own.orderTotal}>{formatEGP(order.total_amount)}</p>
                        {Number(order.discount_amount) > 0 && (
                          <p className={own.orderMeta}>Voucher − {formatEGP(order.discount_amount)}</p>
                        )}
                        {Number(order.refunded_amount) > 0 && (
                          <p className={own.orderMeta}>Refunded {formatEGP(order.refunded_amount)}</p>
                        )}
                      </div>
                    </header>

                    {order.estimated_arrival && order.status !== "Cancelled" && (
                      <div className={own.eta}>
                        <CustomerIcon name="clock" size={18} />
                        <span>
                          Estimated arrival <strong>{formatTime(order.estimated_arrival)}</strong>{" "}
                          ({relativeArrival(order.estimated_arrival, now || undefined)}). Based on
                          the business&apos;s delivery time and how fast this zone really delivers.
                        </span>
                      </div>
                    )}

                    {subs.map((sub) => {
                      const delivered = sub.status === "Delivered";
                      const hasFeedback = Boolean(Number(sub.has_feedback));
                      const riderRated = sub.rider_rating !== null && sub.rider_rating !== undefined;
                      return (
                        <section className={own.suborder} key={sub.suborder_id} aria-label={sub.business_name}>
                          <div className={own.rowBetween}>
                            <div>
                              <p className={own.listTitle}>{sub.business_name}</p>
                              <p className={own.listMeta}>
                                {formatEGP(sub.total_price)} + {formatEGP(sub.delivery_fee)} delivery
                                {sub.rider_name ? ` · Rider: ${sub.rider_name}` : ""}
                                {sub.estimated_arrival && ` · arrives ~${formatTime(sub.estimated_arrival)}`}
                              </p>
                            </div>
                            {delivered && (
                              <div className={own.inlineActions}>
                                {hasFeedback ? (
                                  <span className={`${own.tag} ${own.tagOk}`}>Feedback sent</span>
                                ) : (
                                  <button
                                    type="button"
                                    className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
                                    onClick={() => openFeedback(sub)}
                                  >
                                    Leave feedback
                                  </button>
                                )}
                                {sub.delivery_id &&
                                  (riderRated ? (
                                    <span className={`${own.tag} ${own.tagOk}`}>
                                      Rider rated {sub.rider_rating}★
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
                                      onClick={() => {
                                        setRiderRating(0);
                                        setRiderError(null);
                                        setRiderFor(sub);
                                      }}
                                    >
                                      Rate rider
                                    </button>
                                  ))}
                              </div>
                            )}
                          </div>
                          <Progress sub={sub} orderDate={order.order_date} />
                        </section>
                      );
                    })}

                    <footer className={own.orderFoot}>
                      {cancellable && (
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}
                          onClick={() => setCancelling(order)}
                        >
                          Cancel order
                        </button>
                      )}
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
                        onClick={() => openReorder(order)}
                      >
                        <CustomerIcon name="repeat" size={17} />
                        Reorder
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelling)}
        title={`Cancel order #${cancelling?.order_id}?`}
        danger
        confirmLabel="Cancel order"
        busyLabel="Cancelling…"
        busy={busy}
        onConfirm={handleCancel}
        onClose={() => setCancelling(null)}
      >
        <p>
          Every part of this order will be cancelled and{" "}
          <strong>{formatEGP(refundAmount(cancelling))}</strong> will be refunded.
        </p>
        <p className={styles.muted}>This cannot be undone. You can reorder it later.</p>
      </ConfirmDialog>

      <CustomerModal
        open={Boolean(reordering)}
        onClose={() => !busy && setReordering(null)}
        title={`Reorder #${reordering?.order_id}`}
        description="The products that can still be ordered go into a new cart for the address you choose. You check out from the cart."
      >
        <form className={styles.form} onSubmit={handleReorder} noValidate>
          <Field
            label="Deliver to"
            name="reorder_address"
            type="select"
            value={reorderAddress}
            onChange={(event) => {
              setReorderAddress(event.target.value);
              setReorderError(null);
            }}
            placeholder={addresses.length ? "Choose an address" : "No addresses yet"}
            options={addresses.map((address) => ({
              value: String(address.address_id),
              label: `${address.description} · ${address.zone_name}${address.is_active ? " (active)" : ""}`,
            }))}
            hint={`This order was in ${reordering?.zone_name}. Businesses only deliver inside their zone.`}
            required
          />
          {reorderError && <StatusBanner tone="error">{reorderError}</StatusBanner>}
          <div className={styles.modalFooter}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary}`}
              onClick={() => setReordering(null)}
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy}>
              {busy ? "Creating cart…" : "Create cart"}
            </button>
          </div>
        </form>
      </CustomerModal>

      <CustomerModal
        open={Boolean(feedbackFor)}
        onClose={() => !busy && setFeedbackFor(null)}
        title={`Feedback for ${feedbackFor?.business_name || "this business"}`}
        description="Tell other customers how it went. You can leave feedback once per delivery."
      >
        <form className={styles.form} onSubmit={handleFeedback} noValidate>
          <StarPicker
            label="Rating"
            name="feedback-rating"
            value={feedback.rating}
            onChange={(rating) => {
              setFeedback((current) => ({ ...current, rating }));
              setFeedbackErrors((current) => ({ ...current, rating: undefined }));
            }}
            error={feedbackErrors.rating}
          />
          <Field
            label="Headline"
            name="headline"
            value={feedback.headline}
            onChange={(event) => {
              setFeedback((current) => ({ ...current, headline: event.target.value }));
              setFeedbackErrors((current) => ({ ...current, headline: undefined }));
            }}
            error={feedbackErrors.headline}
            maxLength={100}
            placeholder="e.g. Hot and on time"
            required
          />
          <Field
            label="Details"
            name="description"
            type="textarea"
            value={feedback.description}
            onChange={(event) => {
              setFeedback((current) => ({ ...current, description: event.target.value }));
              setFeedbackErrors((current) => ({ ...current, description: undefined }));
            }}
            error={feedbackErrors.description}
            maxLength={500}
            hint="Optional, up to 500 characters."
          />
          {feedbackErrors.form && <StatusBanner tone="error">{feedbackErrors.form}</StatusBanner>}
          <div className={styles.modalFooter}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary}`}
              onClick={() => setFeedbackFor(null)}
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy}>
              {busy ? "Sending…" : "Send feedback"}
            </button>
          </div>
        </form>
      </CustomerModal>

      <CustomerModal
        open={Boolean(riderFor)}
        onClose={() => !busy && setRiderFor(null)}
        title={`Rate ${riderFor?.rider_name || "your rider"}`}
        description={`For the delivery from ${riderFor?.business_name}.`}
      >
        <form className={styles.form} onSubmit={handleRider} noValidate>
          <StarPicker
            label="Rider rating"
            name="rider-rating"
            value={riderRating}
            onChange={(rating) => {
              setRiderRating(rating);
              setRiderError(null);
            }}
            error={riderError}
          />
          <div className={styles.modalFooter}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary}`}
              onClick={() => setRiderFor(null)}
              disabled={busy}
            >
              Cancel
            </button>
            <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy}>
              {busy ? "Sending…" : "Rate rider"}
            </button>
          </div>
        </form>
      </CustomerModal>
    </>
  );
}
