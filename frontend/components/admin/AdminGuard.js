"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import { adminApi } from "@/lib/admin-api";
import s from "@/app/admin/admin.module.css";

const AdminContext = createContext(null);
export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin requires AdminGuard");
  return context;
}
const NAV = [
  { href: "/admin", text: "Dashboard" },
  { href: "/admin/businesses", text: "Businesses" },
  { href: "/admin/governance", text: "Governance" },
  { href: "/admin/zones", text: "Zones" },
  { href: "/admin/insights", text: "Insights" },
];

export default function AdminGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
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
  if (state.loading) return <div className={s.messagePage} role="status">Loading admin workspace…</div>;
  if (state.error) return <div className={s.messagePage}><div className={s.panel}><h1>Cannot open admin workspace</h1><p>{state.error}</p><button onClick={() => { setState({ loading: true, me: null, error: null }); setRetry(n => n + 1); }}>Try again</button> <button onClick={logout}>Log out</button> <Link href="/">Home</Link></div></div>;
  const me = state.me;
  const superAdmin = me?.profile?.role === "Super Admin";
  return <AdminContext.Provider value={{ me, superAdmin }}>
    <div className={s.shell}>
      <aside className={s.sidebar}>
        <Link href="/admin" className={s.brand}><BrandMark size={30} /> <span><strong>DashZone</strong><small>Administration</small></span></Link>
        <nav className={s.nav} aria-label="Admin pages">{NAV.map(x => <Link key={x.href} href={x.href} className={`${s.navLink} ${pathname === x.href ? s.navActive : ""}`} aria-current={pathname === x.href ? "page" : undefined}>{x.text}</Link>)}</nav>
        <div className={s.account}><strong>{me.name || me.username}</strong><small>{me.profile?.role || "Admin"}{me.profile?.zone_name ? ` · ${me.profile.zone_name}` : ""}</small><button className={s.outline} onClick={logout}>Log out</button></div>
      </aside>
      <div className={s.main}><header className={s.mobileNav}><Link href="/admin">DashZone Admin</Link><button onClick={logout}>Log out</button></header><nav className={s.mobileLinks}>{NAV.map(x => <Link key={x.href} href={x.href} aria-current={pathname === x.href ? "page" : undefined}>{x.text}</Link>)}</nav><main id="main-content" className={s.content}>{children}</main></div>
    </div>
  </AdminContext.Provider>;
}
