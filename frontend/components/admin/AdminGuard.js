"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import WorkspaceShell, {
  SidePass,
  StateScreen,
  WorkspaceLoading,
  shellStyles as sh,
} from "@/components/shell/WorkspaceShell";
import { adminApi } from "@/lib/admin-api";

const AdminContext = createContext(null);
export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin requires AdminGuard");
  return context;
}

const NAV = [
  { href: "/admin", label: "Overview", icon: "grid", exact: true },
  { group: "Manage" },
  { href: "/admin/businesses", label: "Businesses", icon: "store" },
  { href: "/admin/governance", label: "People and vouchers", icon: "users" },
  { href: "/admin/zones", label: "Zones", icon: "map" },
  { group: "Reports" },
  { href: "/admin/insights", label: "Insights", icon: "trend" },
];

export default function AdminGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState({ loading: true, me: null, error: null });
  const [retry, setRetry] = useState(0);
  const [attention, setAttention] = useState([]);
  const [sideTick, setSideTick] = useState(0);
  const ready = !state.loading && !state.error && Boolean(state.me);

  // What needs a decision: applications waiting for approval and payments that do not add up.
  useEffect(() => {
    if (!ready) return undefined;
    let cancelled = false;
    Promise.all([adminApi.pending(), adminApi.dashboard()]).then(([pending, dashboard]) => {
      if (cancelled) return;
      const applications = (pending.ok && Array.isArray(pending.data) ? pending.data : []).map((row) => ({
        id: `biz-${row.business_id}`,
        title: row.business_name,
        sub: [row.business_type, row.zone_name, "awaiting approval"].filter(Boolean).join(" · "),
        tone: "warn",
      }));
      const mismatched = dashboard.ok && Array.isArray(dashboard.data?.mismatched_orders) ? dashboard.data.mismatched_orders : [];
      const payments = mismatched.map((row) => ({
        id: `order-${row.order_id}`,
        no: row.order_id,
        title: "Payment does not match",
        sub: "Order total and payment differ",
        tone: "danger",
      }));
      setAttention([...payments, ...applications]);
    });
    return () => {
      cancelled = true;
    };
  }, [ready, pathname, sideTick]);

  useEffect(() => {
    let alive = true;
    adminApi.me().then((result) => {
      if (!alive) return;
      if (result.status === 401) { router.replace("/admin/login"); return; }
      if (!result.ok) { setState({ loading: false, error: result.message, me: null }); return; }
      if (result.data?.user_type !== "admin") {
        setState({ loading: false, error: "This workspace is only for admin accounts. Log out of the other account first.", me: null });
        return;
      }
      setState({ loading: false, error: null, me: result.data });
    });
    return () => { alive = false; };
  }, [router, retry]);

  async function logout() {
    await adminApi.logout();
    router.replace("/admin/login");
    router.refresh();
  }

  if (state.loading) return <WorkspaceLoading area="admin" rows={5} />;

  if (state.error) {
    return (
      <StateScreen
        area="Admin"
        tone="error"
        title="Cannot open the admin workspace"
        actions={
          <>
            <button
              type="button"
              className={`${sh.btn} ${sh.btnPrimary}`}
              onClick={() => { setState({ loading: true, me: null, error: null }); setRetry((n) => n + 1); }}
            >
              <Icon name="refresh" size={18} />
              Try again
            </button>
            <button type="button" className={`${sh.btn} ${sh.btnSecondary}`} onClick={logout}>
              <Icon name="logout" size={18} />
              Log out
            </button>
          </>
        }
      >
        {state.error}
      </StateScreen>
    );
  }

  const me = state.me;
  const superAdmin = me?.profile?.role === "Super Admin";
  const role = me?.profile?.role || "Admin";
  const zone = me?.profile?.zone_name;

  return (
    <AdminContext.Provider value={{ me, superAdmin, refreshSide: () => setSideTick((n) => n + 1) }}>
      <WorkspaceShell
        area="Admin"
        homeHref="/admin"
        nav={NAV}
        me={me}
        accountMeta={zone ? `${role} · ${zone}` : role}
        pass={
          <SidePass
            title="Needs attention"
            items={attention}
            empty="Nothing waiting. Every application is decided and every payment matches"
            href={attention.some((item) => item.no == null) ? "/admin/businesses" : "/admin"}
            linkText={attention.some((item) => item.no == null) ? "Review applications" : "See reconciliation"}
          />
        }
        onLogout={logout}
        mainId="main-content"
      >
        {children}
      </WorkspaceShell>
    </AdminContext.Provider>
  );
}
