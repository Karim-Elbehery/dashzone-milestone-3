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
import { PartnerSessionProvider } from "@/components/partner/PartnerSession";
import { getMe, getMyBusiness, getMyProducts, logoutPartner } from "@/lib/partner-api";
import { formatEGP, formatHours } from "@/lib/format";

const TYPE_LABEL = {
  customer: "customer",
  rider: "rider",
  admin: "admin",
};

const NAV = [
  { href: "/partner", label: "Home", icon: "grid", exact: true },
  { group: "Business" },
  { href: "/partner/business", label: "My business", icon: "store" },
  { href: "/partner/products", label: "Products", icon: "box" },
  { group: "Reports" },
  { href: "/partner/performance", label: "Performance", icon: "trend" },
];

const STATUS_TONE = { Active: "ok", Pending: "warn", Suspended: "danger", Rejected: "danger" };

export default function PartnerGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState({ status: "loading", me: null, message: null });
  const [attempt, setAttempt] = useState(0);
  const [side, setSide] = useState({ business: null, products: [] });
  const [sideTick, setSideTick] = useState(0);
  const ready = view.status === "ready";
  const refreshSide = useCallback(() => setSideTick((value) => value + 1), []);

  // The business card and the menu ticket follow the partner between pages and after edits.
  useEffect(() => {
    if (!ready) return undefined;
    let cancelled = false;
    Promise.all([getMyBusiness(), getMyProducts()]).then(([business, products]) => {
      if (cancelled) return;
      setSide((current) => ({
        business: business.ok ? business.data : current.business,
        products: products.ok ? products.data || [] : current.products,
      }));
    });
    return () => {
      cancelled = true;
    };
  }, [ready, pathname, sideTick]);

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

  const { business, products } = side;
  const unavailable = products.filter((product) => !product.is_available);
  const discounted = products.filter((product) => product.is_available && Number(product.discount_amount) > 0);
  const menuItems = [
    ...unavailable.map((product) => ({
      id: `off-${product.product_id}`,
      title: product.product_name,
      sub: "Unavailable to customers",
      tone: "warn",
    })),
    ...discounted.map((product) => ({
      id: `deal-${product.product_id}`,
      title: product.product_name,
      sub: `${formatEGP(product.discount_amount)} off, now ${formatEGP(product.final_price)}`,
      tone: "action",
    })),
  ];

  return (
    <PartnerSessionProvider value={{ me: view.me, logout: handleLogout, refreshSide }}>
      <WorkspaceShell
        area="Partner"
        homeHref="/partner"
        nav={NAV}
        me={view.me}
        context={
          business ? (
            <SideCard
              label="Your business"
              title={business.business_name}
              status={business.status}
              tone={STATUS_TONE[business.status]}
              facts={[
                ["Hours", formatHours(business.opening_hour, business.closing_hour)],
                ["Zone", business.zone_name || "—"],
              ]}
              href="/partner/business"
            />
          ) : (
            <SideCard label="Your business" title="Not registered yet" href="/partner/business" />
          )
        }
        pass={
          business && (
            <SidePass
              title="Menu check"
              items={menuItems}
              empty="Every product is available at full price"
              href="/partner/products"
              linkText="Manage products"
            />
          )
        }
        onLogout={handleLogout}
        mainId="partner-main"
      >
        {children}
      </WorkspaceShell>
    </PartnerSessionProvider>
  );
}
