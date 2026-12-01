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
import { RiderSessionProvider } from "@/components/rider/RiderSession";
import { getMe, logoutRider } from "@/lib/rider-api";

const NAV = [
  { href: "/rider", label: "Home", icon: "grid", exact: true },
  { href: "/rider/deliveries", label: "Deliveries", icon: "route" },
  { href: "/rider/performance", label: "Performance", icon: "trend" },
];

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

  if (view.status === "loading") return <WorkspaceLoading area="rider" rows={3} />;

  if (view.status !== "ready") {
    const wrongType = view.status === "wrong-type";
    return (
      <StateScreen
        area="Rider"
        tone={wrongType ? "lock" : "error"}
        title={
          wrongType
            ? "Riders only"
            : view.status === "offline"
              ? "Cannot reach the server."
              : "Something went wrong."
        }
        actions={
          <>
            {wrongType ? (
              <button
                type="button"
                className={`${sh.btn} ${sh.btnPrimary}`}
                onClick={handleLogout}
              >
                <Icon name="logout" size={18} />
                Log out
              </button>
            ) : (
              <button
                type="button"
                className={`${sh.btn} ${sh.btnPrimary}`}
                onClick={() => {
                  setView({ status: "loading", me: null, message: null });
                  setAttempt((value) => value + 1);
                }}
              >
                <Icon name="refresh" size={18} />
                Try again
              </button>
            )}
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

  return (
    <RiderSessionProvider value={{ me: view.me, logout: handleLogout }}>
      <WorkspaceShell
        area="Rider"
        homeHref="/rider"
        nav={NAV}
        me={view.me}
        onLogout={handleLogout}
        mainId="rider-main"
      >
        {children}
      </WorkspaceShell>
    </RiderSessionProvider>
  );
}
