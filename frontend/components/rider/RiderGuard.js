"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import RiderNav from "@/components/rider/RiderNav";
import { RiderSessionProvider } from "@/components/rider/RiderSession";
import { getMe, logoutRider } from "@/lib/rider-api";
import styles from "@/app/rider/rider.module.css";

function LoadingShell() {
  return (
    <div className={styles.loadingShell} role="status" aria-live="polite">
      <span className="dz-sr">Loading your rider workspace…</span>
      <div className={styles.loadingSidebar} aria-hidden="true" />
      <div className={styles.loadingMain} aria-hidden="true">
        <span className={styles.skeleton} />
        <span className={styles.skeletonWide} />
        <span className={styles.skeletonCard} />
      </div>
    </div>
  );
}

export default function RiderGuard({ children }) {
  const router = useRouter();
  const [view, setView] = useState({
    status: "loading",
    me: null,
    message: null,
    userType: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function check() {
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
          message: "Something went wrong on our side. Try again in a moment.",
        });
        return;
      }

      if (result.status === 401) {
        router.replace("/rider/login");
        return;
      }

      if (!result.ok || result.data?.user_type !== "rider") {
        setView({
          status: "wrong-type",
          me: null,
          message: "This workspace is for rider accounts.",
          userType: result.data?.user_type || null,
        });
        return;
      }

      setView({ status: "ready", me: result.data, message: null });
    }

    check();
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  async function handleLogout() {
    await logoutRider();
    router.replace("/rider/login");
    router.refresh();
  }

  if (view.status === "loading") return <LoadingShell />;

  if (view.status !== "ready") {
    return (
      <div className={styles.centered}>
        <div className={styles.centeredCard}>
          <div className={styles.authBrand}>
            <BrandMark size={30} className={styles.mark} />
            <span className={styles.authBrandText}>
              <span className={styles.authBrandName}>DashZone</span>
              <span className={styles.authBrandSub}>Rider</span>
            </span>
          </div>
          <h1 className={styles.centeredTitle}>
            {view.status === "wrong-type"
              ? "Riders only"
              : view.status === "offline"
                ? "Cannot reach the server."
                : "Something went wrong."}
          </h1>
          <p className={styles.centeredText}>{view.message}</p>
          <div className={styles.centeredActions}>
            {view.status === "wrong-type" ? (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={handleLogout}
              >
                Log out
              </button>
            ) : (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={() => {
                  setView({ status: "loading", me: null, message: null });
                  setAttempt((value) => value + 1);
                }}
              >
                Try again
              </button>
            )}
            <Link href="/" className={`${styles.btn} ${styles.btnSecondary}`}>
              Back to start
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <RiderSessionProvider value={{ me: view.me, logout: handleLogout }}>
      <div className={styles.shell}>
        <a className="dz-skip" href="#rider-main">
          Skip to content
        </a>
        <RiderNav me={view.me} onLogout={handleLogout} />
        <div className={styles.main}>
          <main className={styles.content} id="rider-main">
            {children}
          </main>
        </div>
      </div>
    </RiderSessionProvider>
  );
}
