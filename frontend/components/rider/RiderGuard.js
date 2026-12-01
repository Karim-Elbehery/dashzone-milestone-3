"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import WorkspaceShell, {
  SideCard,
  SidePass,
  StateScreen,
  WorkspaceLoading,
  shellStyles as sh,
} from "@/components/shell/WorkspaceShell";
import { RiderSessionProvider } from "@/components/rider/RiderSession";
import { getActiveDeliveries, getMe, getRiderProfile, logoutRider } from "@/lib/rider-api";

const NAV = [
  { href: "/rider", label: "Home", icon: "grid", exact: true },
  { href: "/rider/deliveries", label: "Deliveries", icon: "route" },
  { group: "Earnings" },
  { href: "/rider/performance", label: "Performance", icon: "trend" },
];

export default function RiderGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState({
    status: "loading",
    me: null,
    message: null,
    userType: null,
  });
  const [attempt, setAttempt] = useState(0);
  const [side, setSide] = useState({ profile: null, deliveries: [] });
  const [sideTick, setSideTick] = useState(0);
  const ready = view.status === "ready";
  const refreshSide = useCallback(() => setSideTick((value) => value + 1), []);

  // The shift card and the run ticket follow the rider between pages and after each action.
  useEffect(() => {
    if (!ready) return undefined;
    let cancelled = false;
    Promise.all([getRiderProfile(), getActiveDeliveries()]).then(([profile, deliveries]) => {
      if (cancelled) return;
      setSide((current) => ({
        profile: profile.ok ? profile.data : current.profile,
        deliveries: deliveries.ok ? deliveries.data || [] : current.deliveries,
      }));
    });
    return () => {
      cancelled = true;
    };
  }, [ready, pathname, sideTick]);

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

  const profile = side.profile;
  const available = Boolean(profile?.is_available);
  const run = side.deliveries.map((item) => ({
    id: item.delivery_id,
    no: item.delivery_id,
    title: `${item.business_name} → ${item.customer_name}`,
    sub: item.status === "Picked Up" ? "On the road" : "Collect from the business",
    tone: item.status === "Picked Up" ? "action" : "warn",
    live: item.status === "Picked Up",
  }));

  return (
    <RiderSessionProvider value={{ me: view.me, logout: handleLogout, refreshSide }}>
      <WorkspaceShell
        area="Rider"
        homeHref="/rider"
        nav={NAV}
        me={view.me}
        context={
          profile && (
            <SideCard
              label="Shift"
              title={available ? "Taking orders" : "Off shift"}
              status={available ? "On" : "Off"}
              tone={available ? "ok" : "neutral"}
              facts={[
                ["Vehicle", profile.vehicle_type || "—"],
                ["Plate", profile.plate_no || "—"],
                ["Zone", profile.zone_name || "—"],
              ]}
              href="/rider"
            />
          )
        }
        pass={
          <SidePass
            title="Your run"
            items={run}
            empty={available ? "No deliveries assigned yet" : "Switch on to receive deliveries"}
            href="/rider/deliveries"
            linkText="Open deliveries"
          />
        }
        onLogout={handleLogout}
        mainId="rider-main"
      >
        {children}
      </WorkspaceShell>
    </RiderSessionProvider>
  );
}
