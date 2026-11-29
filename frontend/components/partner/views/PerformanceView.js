"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DateRangeForm from "@/components/partner/DateRangeForm";
import EmptyState from "@/components/partner/EmptyState";
import FeedbackSummary from "@/components/partner/FeedbackSummary";
import Icon from "@/components/partner/Icon";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import SalesReport from "@/components/partner/SalesReport";
import StatusBanner from "@/components/partner/StatusBanner";
import { getMyBusiness, getPerformance } from "@/lib/partner-api";
import {
  daysAgoISO,
  formatEGP,
  formatNumber,
  formatPeriod,
  pluralize,
  todayISO,
} from "@/lib/format";
import { validateDateRange } from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";

const PRESET_DAYS = [7, 30, 90];

function sortSales(sales, sort) {
  const rows = [...sales];

  rows.sort((a, b) => {
    if (sort.key === "name") {
      return String(a.product_name).localeCompare(String(b.product_name));
    }

    const left =
      sort.key === "units"
        ? Number(a.units_sold || 0)
        : Number(a.revenue_per_product || 0);
    const right =
      sort.key === "units"
        ? Number(b.units_sold || 0)
        : Number(b.revenue_per_product || 0);

    return left - right;
  });

  if (sort.direction === "desc") rows.reverse();
  return rows;
}

export default function PerformanceView() {
  const router = useRouter();
  const [draft, setDraft] = useState(() => ({
    from: daysAgoISO(30),
    to: todayISO(),
  }));
  const [applied, setApplied] = useState(draft);
  const [business, setBusiness] = useState({ status: "loading" });
  const [report, setReport] = useState({
    status: "loading",
    data: null,
    message: null,
  });
  const [refreshing, setRefreshing] = useState(false);
  const [rangeError, setRangeError] = useState(null);
  const [reportError, setReportError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [sort, setSort] = useState({ key: "revenue", direction: "desc" });

  useEffect(() => {
    let cancelled = false;

    async function loadBusiness() {
      const result = await getMyBusiness();
      if (cancelled) return;

      if (result.status === 401) {
        router.replace("/partner/login");
        return;
      }

      if (result.status === 0 || result.status >= 500) {
        setBusiness({ status: "error", message: result.message });
        return;
      }

      if (!result.ok) {
        setBusiness({ status: "error", message: result.message });
        return;
      }

      setBusiness({ status: "ready", data: result.data });
    }

    loadBusiness();
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  useEffect(() => {
    let cancelled = false;

    async function loadReport() {
      const result = await getPerformance(applied.from, applied.to);
      if (cancelled) return;

      if (result.status === 401) {
        router.replace("/partner/login");
        return;
      }

      if (result.status === 0 || result.status >= 500 || !result.ok) {
        setReportError(result.message);
        setReport((current) => ({
          ...current,
          status: current.data ? "ready" : "error",
        }));
        setRefreshing(false);
        return;
      }

      setReport({ status: "ready", data: result.data, message: null });
      setReportError(null);
      setRefreshing(false);
    }

    loadReport();
    return () => {
      cancelled = true;
    };
  }, [router, applied.from, applied.to, attempt]);

  function applyRange(from, to) {
    const problem = validateDateRange(from, to);
    setRangeError(problem);
    if (problem) return;

    setReportError(null);
    setRefreshing(true);
    setApplied({ from, to });
  }

  function handlePreset(days) {
    const from = daysAgoISO(days);
    const to = todayISO();
    setDraft({ from, to });
    applyRange(from, to);
  }

  function handleSort(key) {
    setSort((current) => {
      if (current.key === key) {
        return {
          key,
          direction: current.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: key === "name" ? "asc" : "desc" };
    });
  }

  const header = (
    <PageHeader
      eyebrow="Partner workspace"
      title="Performance"
      description="Sales for a period you choose, plus all-time customer feedback."
    />
  );

  if (business.status === "loading" || report.status === "loading") {
    return (
      <>
        {header}
        <LoadingBlock variant="stats" />
        <div className={styles.section}>
          <LoadingBlock variant="table" />
        </div>
      </>
    );
  }

  if (business.status === "error") {
    return (
      <>
        {header}
        <StatusBanner tone="error" title="Could not load your performance.">
          <p>{business.message}</p>
          <div className={styles.bannerActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
              onClick={() => {
                setBusiness({ status: "loading" });
                setReport({ status: "loading", data: null, message: null });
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

  if (!business.data) {
    return (
      <>
        {header}
        <EmptyState
          title="Register your business first."
          actions={
            <Link
              href="/partner/business"
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              Go to my business
            </Link>
          }
        >
          Sales and feedback appear here once your business is registered.
        </EmptyState>
      </>
    );
  }

  if (report.status === "error") {
    return (
      <>
        {header}
        <StatusBanner tone="error" title="Could not load your performance.">
          <p>{report.message || "Something went wrong. Try again."}</p>
          <div className={styles.bannerActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
              onClick={() => {
                setReport({ status: "loading", data: null, message: null });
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

  const sales = report.data?.sales || [];
  const feedback = report.data?.feedback || null;
  const sorted = sortSales(sales, sort);
  const totalRevenue = sales.reduce(
    (total, row) => total + Number(row.revenue_per_product || 0),
    0,
  );
  const totalUnits = sales.reduce(
    (total, row) => total + Number(row.units_sold || 0),
    0,
  );
  const activePreset =
    PRESET_DAYS.find(
      (days) =>
        applied.from === daysAgoISO(days) && applied.to === todayISO(),
    ) || null;

  return (
    <>
      {header}

      <DateRangeForm
        from={draft.from}
        to={draft.to}
        onChange={(field, value) => {
          setDraft((current) => ({ ...current, [field]: value }));
          setRangeError(null);
        }}
        onApply={() => applyRange(draft.from, draft.to)}
        onPreset={handlePreset}
        activePreset={activePreset}
        loading={refreshing}
        error={rangeError}
      />

      {reportError && (
        <StatusBanner tone="error" title="Could not refresh the report.">
          <p>{reportError}</p>
          <div className={styles.bannerActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
              onClick={() => {
                setRefreshing(true);
                setReportError(null);
                setAttempt((current) => current + 1);
              }}
            >
              <Icon name="refresh" size={17} />
              Try again
            </button>
          </div>
        </StatusBanner>
      )}

      <p className={styles.periodLine}>
        Showing {formatPeriod(applied.from, applied.to)} · Feedback is
        all-time.
      </p>

      <div
        className={styles.statGrid}
        aria-busy={refreshing ? "true" : undefined}
      >
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total revenue</span>
          <span className={styles.statValue}>{formatEGP(totalRevenue)}</span>
          <span className={styles.statFoot}>In the selected period</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Units sold</span>
          <span className={styles.statValue}>{formatNumber(totalUnits)}</span>
          <span className={styles.statFoot}>Across all products</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Products sold</span>
          <span className={styles.statValue}>{formatNumber(sales.length)}</span>
          <span className={styles.statFoot}>
            {pluralize(sales.length, "product", "products")} with at least one
            sale
          </span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Revenue per unit</span>
          <span className={styles.statValue}>
            {formatEGP(totalUnits > 0 ? totalRevenue / totalUnits : 0)}
          </span>
          <span className={styles.statFoot}>Average across units sold</span>
        </div>
      </div>

      <section className={styles.section} aria-labelledby="sales-heading">
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle} id="sales-heading">
              Sales by product
            </h2>
            <p className={styles.sectionText}>
              Sorted by revenue by default. Use a column heading to re-sort.
            </p>
          </div>
        </div>

        {sorted.length === 0 ? (
          <EmptyState
            title="No sales in this period."
            actions={
              <button
                type="button"
                className={`${styles.btn} ${styles.btnSecondary}`}
                onClick={() => handlePreset(90)}
              >
                Try the last 90 days
              </button>
            }
          >
            Try a wider date range.
          </EmptyState>
        ) : (
          <SalesReport sales={sorted} sort={sort} onSort={handleSort} />
        )}
      </section>

      <section className={styles.section} aria-labelledby="feedback-heading">
        <h2 className="dz-sr" id="feedback-heading">
          Customer feedback
        </h2>
        <FeedbackSummary feedback={feedback} />
      </section>
    </>
  );
}
