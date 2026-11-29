"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CustomerIcon from "@/components/customer/CustomerIcon";
import { useCustomerSession } from "@/components/customer/CustomerSession";
import ProductTile from "@/components/customer/ProductTile";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import { getCart, getOrders, getProfile, getRecommended } from "@/lib/customer-api";
import { formatDateTime, ON_THE_WAY, relativeArrival } from "@/lib/customer-format";
import { formatEGP, formatNumber, pluralize } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

function QuickLink({ href, icon, title, children }) {
  return (
    <Link href={href} className={styles.cardLink}>
      <span className={styles.stepNum} aria-hidden="true">
        <CustomerIcon name={icon} size={15} />
      </span>
      <span className={styles.cardTitle}>{title}</span>
      <span className={styles.cardText}>{children}</span>
      <span className={styles.cardArrow}>
        <CustomerIcon name="arrow" size={18} />
      </span>
    </Link>
  );
}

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

  const firstName = (view.profile?.customer_name || me?.name || "").split(" ")[0];

  const header = (
    <PageHeader
      eyebrow="Customer"
      title={firstName ? `Hi, ${firstName}` : "Home"}
      description={`Signed in as @${me?.username}.`}
      actions={
        <Link href="/customer/browse" className={`${styles.btn} ${styles.btnPrimary}`}>
          <CustomerIcon name="search" size={18} />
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
        <StatusBanner tone="error" title="Could not load your home page.">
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
        <StatusBanner tone="error" title="Your account is blacklisted.">
          You cannot create a cart or check out while the blacklist is in
          place. Contact support to have it lifted.
        </StatusBanner>
      )}

      {!profile.active_address_id && (
        <div className={styles.onboarding}>
          <p className={styles.eyebrow}>Getting started</p>
          <h2 className={styles.onboardingTitle}>Add your delivery address.</h2>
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

      <section className={styles.section} aria-labelledby="summary-heading">
        <h2 className="dz-sr" id="summary-heading">
          Your account
        </h2>
        <div className={styles.statGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Name</span>
            <span className={styles.statValue} style={{ fontSize: 20 }}>
              {profile.customer_name}
            </span>
            <span className={styles.statFoot}>@{me?.username}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Wallet balance</span>
            <span className={styles.statValue}>{formatEGP(profile.wallet_balance)}</span>
            <span className={styles.statFoot}>Pay with Wallet at checkout</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Active address</span>
            <span className={styles.statValue} style={{ fontSize: 18 }}>
              {profile.active_address || "None yet"}
            </span>
            <span className={styles.statFoot}>
              {profile.active_zone ? `Zone: ${profile.active_zone}` : (
                <Link href="/customer/addresses" className={styles.link}>Add one</Link>
              )}
            </span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Cart</span>
            <span className={styles.statValue}>
              {formatNumber(cartUnits)}
              <span className={styles.statUnit}> {pluralize(cartUnits, "item", "items")}</span>
            </span>
            <span className={styles.statFoot}>
              {cartUnits > 0 ? (
                <Link href="/customer/cart" className={styles.link}>
                  {formatEGP(cartTotal)} · Check out
                </Link>
              ) : (
                "Your cart is empty"
              )}
            </span>
          </div>
        </div>
      </section>

      {onTheWay.length > 0 && (
        <section className={styles.section} aria-labelledby="way-heading">
          <div className={styles.sectionHead}>
            <div>
              <h2 className={styles.sectionTitle} id="way-heading">
                On the way
              </h2>
              <p className={styles.sectionText}>
                {formatNumber(onTheWay.length)} {pluralize(onTheWay.length, "order", "orders")} not delivered yet.
              </p>
            </div>
            <Link href="/customer/orders" className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}>
              Track my orders
            </Link>
          </div>
          <div className={own.list}>
            {onTheWay.slice(0, 3).map((order) => (
              <div className={own.listItem} key={order.order_id}>
                <div className={own.listMain}>
                  <span className={own.listIcon}>
                    <CustomerIcon name="truck" size={20} />
                  </span>
                  <div>
                    <p className={own.listTitle}>
                      Order #{order.order_id} · {formatEGP(order.total_amount)}
                    </p>
                    <p className={own.listMeta}>
                      Placed {formatDateTime(order.order_date)} ·{" "}
                      {(order.suborders || []).map((sub) => `${sub.business_name}: ${sub.status}`).join(" · ")}
                    </p>
                  </div>
                </div>
                {order.estimated_arrival && (
                  <span className={`${own.tag} ${own.tagAction}`}>
                    Arrives {relativeArrival(order.estimated_arrival)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className={styles.section} aria-labelledby="rec-heading">
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle} id="rec-heading">
              Recommended for you
            </h2>
            <p className={styles.sectionText}>
              Products you have not tried yet, from the categories you order most.
            </p>
          </div>
          <Link href="/customer/favorites" className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}>
            See all
          </Link>
        </div>
        {message && (
          <StatusBanner tone={message.tone} onDismiss={() => setMessage(null)}>
            {message.text}
          </StatusBanner>
        )}
        {recommended.length === 0 ? (
          <p className={styles.note}>
            Recommendations appear after your first order. Start by browsing
            the businesses in your zone.
          </p>
        ) : (
          <div className={own.productGrid}>
            {recommended.slice(0, 6).map((product) => (
              <ProductTile key={product.product_id} product={product} onMessage={setMessage} />
            ))}
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="links-heading">
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle} id="links-heading">
            Your account
          </h2>
        </div>
        <div className={styles.cardGrid}>
          <QuickLink href="/customer/addresses" icon="pin" title="Addresses">
            Add, edit or delete addresses and choose where we deliver.
          </QuickLink>
          <QuickLink href="/customer/cards" icon="card" title="Cards">
            Save a card for checkout. Only the last 4 digits are shown.
          </QuickLink>
          <QuickLink href="/customer/orders" icon="receipt" title="My orders">
            Track, cancel or reorder, and leave feedback after delivery.
          </QuickLink>
        </div>
      </section>
    </>
  );
}
