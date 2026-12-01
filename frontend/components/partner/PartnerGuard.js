"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import WorkspaceShell, {
  StateScreen,
  WorkspaceLoading,
  shellStyles as sh,
} from "@/components/shell/WorkspaceShell";
import { PartnerSessionProvider } from "@/components/partner/PartnerSession";
import { getMe, logoutPartner } from "@/lib/partner-api";

const TYPE_LABEL = {
  customer: "customer",
  rider: "rider",
  admin: "admin",
};

const NAV = [
  { href: "/partner", label: "Home", icon: "grid", exact: true },
  { href: "/partner/business", label: "My business", icon: "store" },
  { href: "/partner/products", label: "Products", icon: "box" },
  { href: "/partner/performance", label: "Performance", icon: "trend" },
];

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
    return <WorkspaceLoading area="partner" />;
  }

  if (view.status === "offline" || view.status === "error") {
    return (
      <StateScreen
        area="Partner"
        tone="error"
        title={view.status === "offline" ? "Cannot reach the server." : "Something went wrong."}
        actions={
          <>
            <button
              type="button"
              className={`${sh.btn} ${sh.btnPrimary}`}
              onClick={() => {
                setView({ status: "loading", me: null, message: null });
                setAttempt((current) => current + 1);
              }}
            >
              <Icon name="refresh" size={18} />
              Try again
            </button>
            <Link href="/" className={`${sh.btn} ${sh.btnSecondary}`}>
              Back to start
            </Link>
          </>
        }
      >
        {view.message}
      </StateScreen>
    );
  }

  if (view.status === "wrong-type") {
    const label = TYPE_LABEL[view.userType] || "another type of";
    return (
      <StateScreen
        area="Partner"
        tone="lock"
        title="Partners only"
        actions={
          <>
            <button
              type="button"
              className={`${sh.btn} ${sh.btnPrimary}`}
              onClick={handleLogout}
            >
              <Icon name="logout" size={18} />
              Log out
            </button>
            <a href="/partner/login" className={`${sh.btn} ${sh.btnSecondary}`}>
              Go to partner sign in
            </a>
          </>
        }
      >
        You are signed in as a {label} account. {view.message}
      </StateScreen>
    );
  }

  return (
    <PartnerSessionProvider value={{ me: view.me, logout: handleLogout }}>
      <WorkspaceShell
        area="Partner"
        homeHref="/partner"
        nav={NAV}
        me={view.me}
        onLogout={handleLogout}
        mainId="partner-main"
      >
        {children}
      </WorkspaceShell>
    </PartnerSessionProvider>
  );
}
