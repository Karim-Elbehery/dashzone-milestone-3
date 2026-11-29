"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import CustomerNav from "@/components/customer/CustomerNav";
import { CustomerSessionProvider } from "@/components/customer/CustomerSession";
import { getCart, getMe, logoutCustomer } from "@/lib/customer-api";
import styles from "@/app/partner/partner.module.css";

const TYPE_LABEL = {
  partner: "partner",
  rider: "rider",
  admin: "admin",
};

function cartCountOf(result) {
  if (!result?.ok) return 0;
  return (result.data?.items || []).reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );
}

function LoadingShell() {
  return (
    <div className={styles.loadingShell} role="status" aria-live="polite">
      <span className="dz-sr">Loading your account…</span>
      <div className={styles.loadingSidebar} aria-hidden="true">
        <span className={styles.skeleton} style={{ width: 140, height: 30 }} />
        {[0, 1, 2, 3, 4, 5].map((item) => (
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

function CenteredCard({ title, children, actions }) {
  return (
    <div className={styles.centered}>
      <div className={styles.centeredCard}>
        <div className={styles.authBrand}>
          <BrandMark size={30} className={styles.mark} />
          <span className={styles.authBrandText}>
            <span className={styles.authBrandName}>DashZone</span>
            <span className={styles.authBrandSub}>Customer</span>
          </span>
        </div>
        <h1 className={styles.centeredTitle}>{title}</h1>
        <div className={styles.centeredText}>{children}</div>
        <div className={styles.centeredActions}>{actions}</div>
      </div>
    </div>
  );
}

// Every page under /customer (except login and register) is wrapped in this.
// It only shows the page to a signed-in customer; anyone else is sent to the
// customer sign-in page or asked to log out of their other account.
export default function CustomerGuard({ children }) {
  const router = useRouter();
  const [view, setView] = useState({ status: "loading", me: null, message: null });
  const [cartCount, setCartCount] = useState(0);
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
        router.replace("/customer/login");
        return;
      }
      if (!result.ok || result.data?.user_type !== "customer") {
        setView({
          status: "wrong-type",
          me: null,
          userType: result.data?.user_type || null,
        });
        return;
      }

      const cart = await getCart();
      if (cancelled) return;
      setCartCount(cartCountOf(cart));
      setView({ status: "ready", me: result.data, message: null });
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  // Pages call these after a change, so the sidebar (wallet, active address,
  // cart badge) always shows the current state.
  const refresh = useCallback(async () => {
    const result = await getMe();
    if (result.status === 401) {
      router.replace("/customer/login");
      return;
    }
    if (result.ok && result.data?.user_type === "customer") {
      setView((current) => ({ ...current, me: result.data }));
    }
  }, [router]);

  const refreshCart = useCallback(async () => {
    const cart = await getCart();
    setCartCount(cartCountOf(cart));
    return cart;
  }, []);

  const handleLogout = useCallback(async () => {
    await logoutCustomer();
    router.replace("/customer/login");
    router.refresh();
  }, [router]);

  if (view.status === "loading") return <LoadingShell />;

  if (view.status === "offline" || view.status === "error") {
    return (
      <CenteredCard
        title={view.status === "offline" ? "Cannot reach the server." : "Something went wrong."}
        actions={
          <>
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
          </>
        }
      >
        {view.message}
      </CenteredCard>
    );
  }

  if (view.status === "wrong-type") {
    const label = TYPE_LABEL[view.userType] || "another type of";
    return (
      <CenteredCard
        title="Customers only"
        actions={
          <>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={handleLogout}
            >
              <Icon name="logout" size={18} />
              Log out
            </button>
            <Link
              href="/customer/login"
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              Go to customer sign in
            </Link>
          </>
        }
      >
        You are signed in with a {label} account. This area is for customers.
        Log out first, then sign in with a customer account.
      </CenteredCard>
    );
  }

  const session = {
    me: view.me,
    profile: view.me?.profile || null,
    cartCount,
    refresh,
    refreshCart,
    logout: handleLogout,
  };

  return (
    <CustomerSessionProvider value={session}>
      <div className={styles.shell}>
        <a className="dz-skip" href="#customer-main">
          Skip to content
        </a>
        <CustomerNav
          me={view.me}
          profile={session.profile}
          cartCount={cartCount}
          onLogout={handleLogout}
        />
        <div className={styles.main}>
          <main className={styles.content} id="customer-main">
            {children}
          </main>
        </div>
      </div>
    </CustomerSessionProvider>
  );
}
