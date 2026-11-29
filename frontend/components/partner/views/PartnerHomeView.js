"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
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
import styles from "@/app/partner/partner.module.css";

function QuickLink({ href, icon, title, children }) {
  return (
    <Link href={href} className={styles.cardLink}>
      <span className={styles.stepNum} aria-hidden="true">
        <Icon name={icon} size={15} />
      </span>
      <span className={styles.cardTitle}>{title}</span>
      <span className={styles.cardText}>{children}</span>
      <span className={styles.cardArrow}>
        <Icon name="arrow" size={18} />
      </span>
    </Link>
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
        <PageHeader
          eyebrow="Partner workspace"
          title="Home"
          description="A quick look at your business, products and recent sales."
        />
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
        <PageHeader
          eyebrow="Partner workspace"
          title="Home"
          description="A quick look at your business, products and recent sales."
        />
        <StatusBanner tone="error" title="Could not load your workspace.">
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
              <Icon name="refresh" size={17} />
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
  const businessName = business?.business_name || me?.name;

  return (
    <>
      <PageHeader
        eyebrow="Partner workspace"
        title="Home"
        description={`Signed in as @${me?.username}.`}
      />

      {partial && (
        <StatusBanner tone="warning" title="Partly loaded">
          {partial} Refresh the page to try again.
        </StatusBanner>
      )}

      {!business && (
        <div className={styles.onboarding}>
          <p className={styles.eyebrow}>Getting started</p>
          <h2 className={styles.onboardingTitle}>
            You have not registered a business yet.
          </h2>
          <p className={styles.onboardingText}>
            Add your business details once. An admin reviews them, and after
            approval your products can go live on the marketplace.
          </p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <span className={styles.stepText}>
                <strong>Register your business.</strong> Name, zone, opening
                hours and contact details.
              </span>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <span className={styles.stepText}>
                <strong>Add products.</strong> You can prepare the list while
                approval is pending.
              </span>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <span className={styles.stepText}>
                <strong>Go live.</strong> Once approved, customers can order
                from your business.
              </span>
            </li>
          </ol>
          <div className={styles.onboardingActions}>
            <Link
              href="/partner/business"
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              Register your business
            </Link>
          </div>
        </div>
      )}

      {business && (
        <>
          {business.status === "Pending" && (
            <StatusBanner
              tone="warning"
              title="Your business is waiting for admin approval."
            >
              You can prepare products now. They go live after approval.
            </StatusBanner>
          )}

          {business.status === "Active" && (
            <StatusBanner tone="success" title="Your business is live.">
              Customers can find your business and order your available
              products.
            </StatusBanner>
          )}

          {business.status === "Suspended" && (
            <StatusBanner
              tone="error"
              title="Your business is suspended."
            >
              <p>{business.suspension_reason}</p>
              <p>
                You can still view details and deactivate products. Product
                changes that add or reactivate items are blocked.
              </p>
            </StatusBanner>
          )}

          {business.status === "Rejected" && (
            <StatusBanner
              tone="error"
              title="Your business was rejected."
            >
              <p>{business.suspension_reason || "The details did not pass review."}</p>
              <p>You can register again with corrected details.</p>
            </StatusBanner>
          )}

          <section className={styles.section} aria-labelledby="overview-heading">
            <div className={styles.sectionHead}>
              <div>
                <h2 className={styles.sectionTitle} id="overview-heading">
                  {businessName}
                </h2>
                <p className={styles.sectionText}>
                  {business.business_type}
                  {business.business_type === "Restaurant" &&
                    business.cuisine_type &&
                    ` · ${business.cuisine_type}`}
                  {business.zone_name && ` · ${business.zone_name}`}
                </p>
              </div>
              <StatusBadge status={business.status} />
            </div>

            <div className={styles.statGrid}>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Revenue, last 30 days</span>
                <span className={styles.statValue}>
                  {formatEGP(totalRevenue)}
                </span>
                <span className={styles.statFoot}>
                  From {pluralize(sales.length, "product", "products")} sold
                </span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Units sold, last 30 days</span>
                <span className={styles.statValue}>{formatNumber(totalUnits)}</span>
                <span className={styles.statFoot}>Across all products</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Products listed</span>
                <span className={styles.statValue}>{formatNumber(products.length)}</span>
                <span className={styles.statFoot}>
                  {available} available now
                </span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Delivery time</span>
                <span className={styles.statValue}>
                  {business.expected_delivery_time}
                  <span className={styles.statUnit}> min</span>
                </span>
                <span className={styles.statFoot}>
                  {formatHours(business.opening_hour, business.closing_hour)}
                </span>
              </div>
            </div>
          </section>
        </>
      )}

      <section className={styles.section} aria-labelledby="workspace-heading">
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle} id="workspace-heading">
              Your workspace
            </h2>
            <p className={styles.sectionText}>
              Three places to keep things up to date.
            </p>
          </div>
        </div>

        <div className={styles.cardGrid}>
          <QuickLink
            href="/partner/business"
            icon="store"
            title="My business"
          >
            {business
              ? "Review details, change hours or website, and add a phone number."
              : "Register your business to start selling on DashZone."}
          </QuickLink>
          <QuickLink href="/partner/products" icon="box" title="Products">
            {business
              ? "Add products, set prices and discounts, and control availability."
              : "Product management opens after your business is registered."}
          </QuickLink>
          <QuickLink
            href="/partner/performance"
            icon="chart"
            title="Performance"
          >
            Sales for a period you choose, plus all-time customer feedback.
          </QuickLink>
        </div>
      </section>
    </>
  );
}
