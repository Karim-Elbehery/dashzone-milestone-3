"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import { useCustomerSession } from "@/components/customer/CustomerSession";
import ProductTile from "@/components/customer/ProductTile";
import CountUp from "@/components/ui/CountUp";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import { getCart, getOrders, getProfile, getRecommended } from "@/lib/customer-api";
import { formatDateTime, ON_THE_WAY, relativeArrival } from "@/lib/customer-format";
import { formatEGP, formatNumber, pluralize } from "@/lib/format";
import styles from "@/app/ui.module.css";
import own from "@/app/customer/customer.module.css";

// Customer home (3.5a): my name, my active address and my wallet balance,
// plus what is in my cart, what is on the way and what is recommended.
export default function CustomerHomeView() {
  const router = useRouter();
  const { me, refresh } = useCustomerSession();
  const [view, setView] = useState({ status: "loading" });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [profile, cart, orders, recommended] = await Promise.all([
        getProfile(),
        getCart(),
        getOrders(),
        getRecommended(),
      ]);
      if (cancelled) return;
      if ([profile, cart, orders, recommended].some((item) => item.status === 401)) {
        router.replace("/customer/login");
        return;
      }
      if (!profile.ok) {
        setView({ status: "error", message: profile.message });
        return;
      }
      setView({
        status: "ready",
        profile: profile.data,
        cartItems: cart.ok ? cart.data?.items || [] : [],
        orders: orders.ok ? orders.data || [] : [],
        recommended: recommended.ok ? recommended.data || [] : [],
        partial: !cart.ok || !orders.ok || !recommended.ok,
      });
    }
    load();
    refresh();
    return () => {
      cancelled = true;
    };
  }, [router, refresh]);

  const header = (
    <PageHeader
      title="Home"
      description={
        view.profile?.active_address
          ? `Delivering to ${view.profile.active_address}${view.profile.active_zone ? `, ${view.profile.active_zone}` : ""}`
          : `Signed in as @${me?.username}`
      }
      actions={
        <Link href="/customer/browse" className={`${styles.btn} ${styles.btnPrimary}`}>
          <Icon name="search" size={16} />
          Find something to order
        </Link>
      }
    />
  );

  if (view.status === "loading") {
    return (
      <>
        {header}
        <LoadingBlock variant="stats" />
      </>
    );
  }

  if (view.status === "error") {
    return (
      <>
        {header}
        <StatusBanner tone="error" title="Could not load your home page">
          {view.message}
        </StatusBanner>
      </>
    );
  }

  const { profile, cartItems, orders, recommended, partial } = view;
  const cartUnits = cartItems.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const cartTotal = cartItems.reduce((total, item) => total + Number(item.line_total || 0), 0);
  const onTheWay = orders
    .filter((order) => order.status !== "Cancelled" && order.status !== "Delivered")
    .filter((order) => (order.suborders || []).some((sub) => ON_THE_WAY.includes(sub.status)))
    .sort((a, b) => String(b.order_date).localeCompare(String(a.order_date)));
  const delivered = orders.filter((order) => order.status === "Delivered").length;
  const past = orders
    .filter((order) => order.status === "Delivered" || order.status === "Cancelled")
    .sort((a, b) => String(b.order_date).localeCompare(String(a.order_date)));
  const blacklisted = profile.account_status === "Blacklisted";

  return (
    <>
      {header}

      {partial && (
        <StatusBanner tone="warning" title="Partly loaded">
          Some of the summary could not be loaded. Refresh the page to try again.
        </StatusBanner>
      )}

      {blacklisted && (
        <StatusBanner tone="error" title="Your account is blacklisted">
          You cannot create a cart or check out while the blacklist is in
          place. Contact support to have it lifted.
        </StatusBanner>
      )}

      {!profile.active_address_id && (
        <div className={styles.onboarding}>
          <h2 className={styles.onboardingTitle}>Add your delivery address</h2>
          <p className={styles.onboardingText}>
            DashZone shows the businesses that deliver to your active address.
            Add an address once and you can start ordering.
          </p>
          <div className={styles.onboardingActions}>
            <Link href="/customer/addresses" className={`${styles.btn} ${styles.btnPrimary}`}>
              Add an address
            </Link>
          </div>
        </div>
      )}

      <section aria-labelledby="summary-heading">
        <h2 className="dz-sr" id="summary-heading">
          Your account
        </h2>
        <div className={styles.statGridThree}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Wallet balance</span>
            <span className={styles.statValue}><CountUp value={profile.wallet_balance} format={formatEGP} /></span>
            <span className={styles.statFoot}>Pay with Wallet at checkout</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Cart</span>
            <span className={styles.statValue}>
              <CountUp value={cartUnits} />
              <span className={styles.statUnit}>{pluralize(cartUnits, "item", "items")}</span>
            </span>
            <span className={styles.statFoot}>
              {cartUnits > 0 ? (
                <Link href="/customer/cart" className={styles.link}>
                  {formatEGP(cartTotal)}, check out
                </Link>
              ) : (
                "Your cart is empty"
              )}
            </span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Orders</span>
            <span className={styles.statValue}>
              <CountUp value={onTheWay.length} />
              <span className={styles.statUnit}>on the way</span>
            </span>
            <span className={styles.statFoot}>
              {formatNumber(delivered)} delivered so far
            </span>
          </div>
        </div>
      </section>

      <div className={`${styles.section} ${styles.panelGrid}`}>
        <section className={styles.panel} aria-labelledby="rec-heading">
          <div className={styles.panelHead}>
            <div>
              <h2 className={styles.sectionTitle} id="rec-heading">
                Recommended for you
              </h2>
              <p className={styles.sectionText}>
                Products you have not tried yet, from the categories you order most
              </p>
            </div>
            <Link href="/customer/browse" className={styles.textLink}>
              Browse <Icon name="arrow" size={14} />
            </Link>
          </div>
          {message && (
            <div className={own.panelMessage}>
              <StatusBanner tone={message.tone} onDismiss={() => setMessage(null)}>
                {message.text}
              </StatusBanner>
            </div>
          )}
          {recommended.length === 0 ? (
            <p className={styles.panelEmpty}>
              Recommendations appear after your first order. Start by browsing
              the businesses in your zone.
            </p>
          ) : (
            <div className={own.panelProducts}>
              {recommended.slice(0, 4).map((product) => (
                <ProductTile key={product.product_id} product={product} onMessage={setMessage} />
              ))}
            </div>
          )}
        </section>

        <div className={styles.panelStack}>
        {onTheWay.length > 0 && (
          <section className={styles.panel} aria-labelledby="way-heading">
            <div className={styles.panelHead}>
              <div>
                <h2 className={styles.sectionTitle} id="way-heading">
                  On the way
                </h2>
                <p className={styles.sectionText}>
                  {formatNumber(onTheWay.length)} {pluralize(onTheWay.length, "order", "orders")} not delivered yet
                </p>
              </div>
              <Link href="/customer/orders" className={styles.textLink}>
                Track <Icon name="arrow" size={14} />
              </Link>
            </div>
            <ul className={styles.rowList}>
              {onTheWay.slice(0, 4).map((order) => (
                <li className={styles.row} key={order.order_id}>
                  <span className={styles.rowMain}>
                    <span className={styles.rowTitle}>
                      <span className={styles.ticketNo}>#{order.order_id}</span>{" "}
                      {(order.suborders || []).map((sub) => sub.business_name).join(", ")}
                    </span>
                    <span className={styles.rowSub}>
                      {order.estimated_arrival
                        ? `Arrives ${relativeArrival(order.estimated_arrival)}`
                        : `Placed ${formatDateTime(order.order_date)}`}
                    </span>
                  </span>
                  <span className={styles.rowValue}>{formatEGP(order.total_amount)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

          <section className={styles.panel} aria-labelledby="past-heading">
            <div className={styles.panelHead}>
              <div>
                <h2 className={styles.sectionTitle} id="past-heading">
                  Recent orders
                </h2>
                <p className={styles.sectionText}>
                  {formatNumber(past.length)} finished {pluralize(past.length, "order", "orders")}
                </p>
              </div>
              <Link href="/customer/orders" className={styles.textLink}>
                Reorder <Icon name="arrow" size={14} />
              </Link>
            </div>
            {past.length === 0 ? (
              <p className={styles.panelEmpty}>Orders you finish show here, ready to reorder</p>
            ) : (
              <ul className={styles.rowList}>
                {past.slice(0, 4).map((order) => (
                  <li className={styles.row} key={order.order_id}>
                    <span
                      className={`${styles.dot} ${order.status === "Delivered" ? styles.dotOn : ""}`}
                      aria-hidden="true"
                    />
                    <span className={styles.rowMain}>
                      <span className={styles.rowTitle}>
                        <span className={styles.ticketNo}>#{order.order_id}</span>{" "}
                        {(order.suborders || []).map((sub) => sub.business_name).join(", ")}
                      </span>
                      <span className={styles.rowSub}>
                        {order.status} · {formatDateTime(order.order_date)}
                      </span>
                    </span>
                    <span className={styles.rowValue}>{formatEGP(order.total_amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
