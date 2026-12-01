"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import FeedbackSummary from "@/components/partner/FeedbackSummary";
import CountUp from "@/components/ui/CountUp";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import StatusBadge from "@/components/partner/StatusBadge";
import StatusBanner from "@/components/partner/StatusBanner";
import { usePartnerSession } from "@/components/partner/PartnerSession";
import {
  getMyBusiness,
  getMyProducts,
  getPerformance,
} from "@/lib/partner-api";
import {
  daysAgoISO,
  formatEGP,
  formatHours,
  formatNumber,
  pluralize,
  todayISO,
} from "@/lib/format";
import styles from "@/app/ui.module.css";

function BestSellers({ sales }) {
  const ranked = [...sales]
    .sort((a, b) => Number(b.revenue_per_product || 0) - Number(a.revenue_per_product || 0))
    .slice(0, 5);
  const top = Math.max(...ranked.map((row) => Number(row.revenue_per_product || 0)), 1);

  return (
    <section className={styles.panel} aria-labelledby="best-heading">
      <div className={styles.panelHead}>
        <div>
          <h2 className={styles.sectionTitle} id="best-heading">
            Best sellers
          </h2>
          <p className={styles.sectionText}>Revenue by product, last 30 days</p>
        </div>
        <Link href="/partner/performance" className={styles.textLink}>
          Full report <Icon name="arrow" size={14} />
        </Link>
      </div>

      {ranked.length === 0 ? (
        <p className={styles.panelEmpty}>No sales in the last 30 days</p>
      ) : (
        <ol className={styles.rowList}>
          {ranked.map((row, index) => {
            const revenue = Number(row.revenue_per_product || 0);
            return (
              <li className={styles.row} key={row.product_id}>
                <span className={styles.rank}>{index + 1}</span>
                <span className={styles.rowMain}>
                  <span className={styles.rowTitle}>{row.product_name}</span>
                  <span className={styles.meter} aria-hidden="true">
                    <span
                      className={`${styles.meterFill} ${index === 0 ? styles.meterLead : ""}`}
                      style={{ width: `${(revenue / top) * 100}%` }}
                    />
                  </span>
                </span>
                <span className={styles.rowMeta}>{formatNumber(row.units_sold)} sold</span>
                <span className={styles.rowValue}>{formatEGP(revenue)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function Menu({ products }) {
  const shown = products.slice(0, 6);

  return (
    <section className={styles.panel} aria-labelledby="menu-heading">
      <div className={styles.panelHead}>
        <div>
          <h2 className={styles.sectionTitle} id="menu-heading">
            Menu
          </h2>
          <p className={styles.sectionText}>
            {products.filter((product) => product.is_available).length} of{" "}
            {products.length} available
          </p>
        </div>
        <Link href="/partner/products" className={styles.textLink}>
          Manage <Icon name="arrow" size={14} />
        </Link>
      </div>

      {shown.length === 0 ? (
        <p className={styles.panelEmpty}>No products yet</p>
      ) : (
        <ul className={styles.rowList}>
          {shown.map((product) => (
            <li className={styles.row} key={product.product_id}>
              <span
                className={`${styles.dot} ${product.is_available ? styles.dotOn : ""}`}
                aria-hidden="true"
              />
              <span className={styles.rowMain}>
                <span className={styles.rowTitle}>{product.product_name}</span>
                <span className={styles.rowSub}>
                  {product.category}
                  {!product.is_available && " · Unavailable"}
                </span>
              </span>
              <span className={styles.rowValue}>{formatEGP(product.final_price)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function PartnerHomeView() {
  const router = useRouter();
  const { me } = usePartnerSession();
  const [view, setView] = useState({ status: "loading", message: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [business, products, performance] = await Promise.all([
        getMyBusiness(),
        getMyProducts(),
        getPerformance(daysAgoISO(30), todayISO()),
      ]);

      if (cancelled) return;

      if ([business, products, performance].some((item) => item.status === 401)) {
        router.replace("/partner/login");
        return;
      }

      if (business.status === 0 || business.status >= 500) {
        setView({ status: "error", message: business.message });
        return;
      }

      if (!business.ok) {
        setView({ status: "error", message: business.message });
        return;
      }

      setView({
        status: "ready",
        message: null,
        business: business.data,
        products: products.ok ? products.data || [] : [],
        performance: performance.ok ? performance.data : null,
        partial:
          !products.ok || !performance.ok
            ? "Some of the summary could not be loaded."
            : null,
      });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  if (view.status === "loading") {
    return (
      <>
        <PageHeader title="Home" description="Your business, menu and recent sales" />
        <LoadingBlock variant="stats" />
        <div className={styles.section}>
          <LoadingBlock variant="page" />
        </div>
      </>
    );
  }

  if (view.status === "error") {
    return (
      <>
        <PageHeader title="Home" description="Your business, menu and recent sales" />
        <StatusBanner tone="error" title="Could not load your workspace">
          <p>{view.message}</p>
          <div className={styles.bannerActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
              onClick={() => {
                setView({ status: "loading", message: null });
                setAttempt((current) => current + 1);
              }}
            >
              <Icon name="refresh" size={16} />
              Try again
            </button>
          </div>
        </StatusBanner>
      </>
    );
  }

  const { business, products, performance, partial } = view;
  const sales = performance?.sales || [];
  const totalRevenue = sales.reduce(
    (total, row) => total + Number(row.revenue_per_product || 0),
    0,
  );
  const totalUnits = sales.reduce(
    (total, row) => total + Number(row.units_sold || 0),
    0,
  );
  const available = products.filter((product) => product.is_available).length;

  if (!business) {
    return (
      <>
        <PageHeader title="Home" description={`Signed in as @${me?.username}`} />
        <div className={styles.onboarding}>
          <p className={styles.eyebrow}>Getting started</p>
          <h2 className={styles.onboardingTitle}>Register your business to start selling</h2>
          <p className={styles.onboardingText}>
            Add your business details once. An admin reviews them, and after
            approval your products can go live on the marketplace.
          </p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum} aria-hidden="true">1</span>
              <span className={styles.stepText}>
                <strong>Register your business.</strong> Name, zone, opening
                hours and contact details.
              </span>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum} aria-hidden="true">2</span>
              <span className={styles.stepText}>
                <strong>Add products.</strong> You can prepare the list while
                approval is pending.
              </span>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum} aria-hidden="true">3</span>
              <span className={styles.stepText}>
                <strong>Go live.</strong> Once approved, customers can order
                from your business.
              </span>
            </li>
          </ol>
          <div className={styles.onboardingActions}>
            <Link href="/partner/business" className={`${styles.btn} ${styles.btnPrimary}`}>
              Register your business
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={business.business_name || me?.name}
        description={[
          business.business_type,
          business.business_type === "Restaurant" ? business.cuisine_type : null,
          business.zone_name,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={<StatusBadge status={business.status} />}
      />

      {partial && (
        <StatusBanner tone="warning" title="Partly loaded">
          {partial} Refresh the page to try again.
        </StatusBanner>
      )}

      {business.status === "Pending" && (
        <StatusBanner tone="warning" title="Waiting for admin approval">
          You can prepare products now. They go live after approval.
        </StatusBanner>
      )}

      {business.status === "Suspended" && (
        <StatusBanner tone="error" title="Your business is suspended">
          <p>{business.suspension_reason}</p>
          <p>
            You can still view details and deactivate products. Product
            changes that add or reactivate items are blocked.
          </p>
        </StatusBanner>
      )}

      {business.status === "Rejected" && (
        <StatusBanner tone="error" title="Your business was rejected">
          <p>{business.suspension_reason || "The details did not pass review."}</p>
          <p>You can register again with corrected details.</p>
        </StatusBanner>
      )}

      <div className={styles.statGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Revenue, last 30 days</span>
          <span className={styles.statValue}><CountUp value={totalRevenue} format={formatEGP} /></span>
          <span className={styles.statFoot}>
            From {pluralize(sales.length, "product", "products")}
          </span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Units sold, last 30 days</span>
          <span className={styles.statValue}><CountUp value={totalUnits} /></span>
          <span className={styles.statFoot}>Across the whole menu</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Products listed</span>
          <span className={styles.statValue}><CountUp value={products.length} /></span>
          <span className={styles.statFoot}>{available} available now</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Delivery time</span>
          <span className={styles.statValue}>
            <CountUp value={business.expected_delivery_time} />
            <span className={styles.statUnit}>min</span>
          </span>
          <span className={styles.statFoot}>
            {formatHours(business.opening_hour, business.closing_hour)}
          </span>
        </div>
      </div>

      <div className={`${styles.section} ${styles.panelGrid}`}>
        <div className={styles.panelStack}>
          <BestSellers sales={sales} />
          <FeedbackSummary feedback={performance?.feedback} />
        </div>
        <Menu products={products} />
      </div>
    </>
  );
}
