"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import WorkspaceShell, {
  StateScreen,
  WorkspaceLoading,
  shellStyles as sh,
} from "@/components/shell/WorkspaceShell";
import { adminApi } from "@/lib/admin-api";
import s from "@/app/admin/admin.module.css";

const AdminContext = createContext(null);
export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin requires AdminGuard");
  return context;
}

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "grid", exact: true },
  { href: "/admin/businesses", label: "Businesses", icon: "store" },
  { href: "/admin/governance", label: "Governance", icon: "users" },
  { href: "/admin/zones", label: "Zones", icon: "map" },
  { href: "/admin/insights", label: "Insights", icon: "trend" },
];

export default function AdminGuard({ children }) {
  const router = useRouter();
  const [state, setState] = useState({ loading: true, me: null, error: null });
  const [retry, setRetry] = useState(0);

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
    <AdminContext.Provider value={{ me, superAdmin }}>
      <WorkspaceShell
        area="Admin"
        homeHref="/admin"
        nav={NAV}
        me={me}
        accountMeta={zone ? `${role} · ${zone}` : role}
        context={
          <div className={s.roleCard}>
            <span className={s.roleIcon} aria-hidden="true">
              <Icon name="shield" size={16} />
            </span>
            <span className={s.roleText}>
              <span className={s.roleName}>{role}</span>
              <span className={s.roleMeta}>{zone || "Platform-wide access"}</span>
            </span>
          </div>
        }
        onLogout={logout}
        mainId="main-content"
      >
        {children}
      </WorkspaceShell>
    </AdminContext.Provider>
  );
}
