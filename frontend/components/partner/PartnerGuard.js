"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import PartnerNav from "@/components/partner/PartnerNav";
import { PartnerSessionProvider } from "@/components/partner/PartnerSession";
import { getMe, logoutPartner } from "@/lib/partner-api";
import styles from "@/app/partner/partner.module.css";

const TYPE_LABEL = {
  customer: "customer",
  rider: "rider",
  admin: "admin",
};

function LoadingShell() {
  return (
    <div className={styles.loadingShell} role="status" aria-live="polite">
      <span className="dz-sr">Loading your workspace…</span>
      <div className={styles.loadingSidebar} aria-hidden="true">
        <span className={`${styles.skeleton}`} style={{ width: 140, height: 30 }} />
        {[0, 1, 2, 3].map((item) => (
          <span
            key={item}
            className={styles.skeleton}
            style={{ width: "100%", height: 40 }}
          />
        ))}
      </div>
      <div className={styles.loadingMain} aria-hidden="true">
        <span
          className={styles.skeleton}
          style={{ width: 240, height: 30, display: "block" }}
        />
        <span
          className={styles.skeleton}
          style={{ width: "100%", height: 14, display: "block", marginTop: 14 }}
        />
        <span
          className={styles.skeleton}
          style={{ width: "100%", height: 160, display: "block", marginTop: 24 }}
        />
      </div>
    </div>
  );
}

export default function PartnerGuard({ children }) {
  const router = useRouter();
  const [view, setView] = useState({ status: "loading", me: null, message: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      const result = await getMe();
      if (cancelled) return;

      if (result.status === 0) {
        setView({ status: "offline", me: null, message: result.message });
        return;
      }

      if (result.status >= 500) {
        setView({
          status: "error",
          me: null,
          message:
            "Something went wrong on our side. Your data is safe — try again in a moment.",
        });
        return;
      }

      if (result.status === 401) {
        router.replace("/partner/login");
        return;
      }

      if (!result.ok || result.data?.user_type !== "partner") {
        setView({
          status: "wrong-type",
          me: null,
          message: "This area is for partners. Sign in with a partner account.",
          userType: result.data?.user_type || null,
        });
        return;
      }

      setView({ status: "ready", me: result.data, message: null });
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  async function handleLogout() {
    await logoutPartner();
    router.replace("/partner/login");
    router.refresh();
  }

  if (view.status === "loading") {
    return <LoadingShell />;
  }

  if (view.status === "offline" || view.status === "error") {
    return (
      <div className={styles.centered}>
        <div className={styles.centeredCard}>
          <div className={styles.authBrand}>
            <BrandMark size={30} className={styles.mark} />
            <span className={styles.authBrandText}>
              <span className={styles.authBrandName}>DashZone</span>
              <span className={styles.authBrandSub}>Partner</span>
            </span>
          </div>
          <h1 className={styles.centeredTitle}>
            {view.status === "offline"
              ? "Cannot reach the server."
              : "Something went wrong."}
          </h1>
          <p className={styles.centeredText}>{view.message}</p>
          <div className={styles.centeredActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={() => {
                setView({ status: "loading", me: null, message: null });
                setAttempt((current) => current + 1);
              }}
            >
              <Icon name="refresh" size={18} />
              Try again
            </button>
            <Link href="/" className={`${styles.btn} ${styles.btnSecondary}`}>
              Back to start
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (view.status === "wrong-type") {
    const label = TYPE_LABEL[view.userType] || "another type of";
    return (
      <div className={styles.centered}>
        <div className={styles.centeredCard}>
          <div className={styles.authBrand}>
            <BrandMark size={30} className={styles.mark} />
            <span className={styles.authBrandText}>
              <span className={styles.authBrandName}>DashZone</span>
              <span className={styles.authBrandSub}>Partner</span>
            </span>
          </div>
          <h1 className={styles.centeredTitle}>Partners only</h1>
          <p className={styles.centeredText}>
            You are signed in as a {label} account. {view.message}
          </p>
          <div className={styles.centeredActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={handleLogout}
            >
              <Icon name="logout" size={18} />
              Log out
            </button>
            <Link
              href="/partner/login"
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              Go to partner sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PartnerSessionProvider value={{ me: view.me, logout: handleLogout }}>
      <div className={styles.shell}>
        <a className="dz-skip" href="#partner-main">
          Skip to content
        </a>
        <PartnerNav me={view.me} onLogout={handleLogout} />
        <div className={styles.main}>
          <main className={styles.content} id="partner-main">
            {children}
          </main>
        </div>
      </div>
    </PartnerSessionProvider>
  );
}
