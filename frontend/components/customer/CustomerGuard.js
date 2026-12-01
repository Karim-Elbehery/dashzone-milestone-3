"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Icon from "@/components/partner/Icon";
import WorkspaceShell, {
  SidePass,
  StateScreen,
  WorkspaceLoading,
  shellStyles as sh,
} from "@/components/shell/WorkspaceShell";
import { CustomerSessionProvider } from "@/components/customer/CustomerSession";
import { getCart, getMe, getOrders, logoutCustomer } from "@/lib/customer-api";
import { ON_THE_WAY, relativeArrival } from "@/lib/customer-format";
import { formatEGP } from "@/lib/format";
import own from "@/app/customer/customer.module.css";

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

// Orders with at least one part still on its way, newest first, for the sidebar ticket.
function onTheWayOf(result) {
  if (!result?.ok) return [];
  return (result.data || [])
    .filter((order) => order.status !== "Cancelled" && order.status !== "Delivered")
    .filter((order) => (order.suborders || []).some((sub) => ON_THE_WAY.includes(sub.status)))
    .sort((a, b) => String(b.order_date).localeCompare(String(a.order_date)))
    .map((order) => {
      const moving = (order.suborders || []).some((sub) => sub.status === "Picked Up");
      const arrival = relativeArrival(order.estimated_arrival);
      return {
        id: order.order_id,
        no: order.order_id,
        title: (order.suborders || []).map((sub) => sub.business_name).join(", "),
        sub: arrival ? `Arrives ${arrival}` : moving ? "Picked up" : "Being prepared",
        tone: moving ? "action" : "warn",
        live: moving,
      };
    });
}

function DeliverTo({ profile }) {
  return (
    <div className={own.deliverTo}>
      <span className={own.deliverIcon} aria-hidden="true">
        <Icon name="pin" size={16} />
      </span>
      <span className={own.deliverBody}>
        <span className={own.deliverLabel}>Delivering to</span>
        <span className={own.deliverValue}>
          {profile?.active_address
            ? `${profile.active_address} · ${profile.active_zone}`
            : "No active address yet"}
        </span>
      </span>
      <span className={own.deliverWallet}>
        <span className={own.deliverLabel}>Wallet</span>
        <span className={own.deliverAmount}>{formatEGP(profile?.wallet_balance)}</span>
      </span>
    </div>
  );
}

// Every page under /customer (except login and register) is wrapped in this.
// It only shows the page to a signed-in customer; anyone else is sent to the
// customer sign-in page or asked to log out of their other account.
export default function CustomerGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState({ status: "loading", me: null, message: null });
  const [cartCount, setCartCount] = useState(0);
  const [onTheWay, setOnTheWay] = useState([]);
  const [attempt, setAttempt] = useState(0);
  const ready = view.status === "ready";

  // The sidebar ticket follows the orders as the customer moves between pages.
  useEffect(() => {
    if (!ready) return undefined;
    let cancelled = false;
    getOrders().then((result) => {
      if (!cancelled) setOnTheWay(onTheWayOf(result));
    });
    return () => {
      cancelled = true;
    };
  }, [ready, pathname]);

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
    const [cart, orders] = await Promise.all([getCart(), getOrders()]);
    setCartCount(cartCountOf(cart));
    setOnTheWay(onTheWayOf(orders));
    return cart;
  }, []);

  const handleLogout = useCallback(async () => {
    await logoutCustomer();
    router.replace("/customer/login");
    router.refresh();
  }, [router]);

  if (view.status === "loading") return <WorkspaceLoading area="customer" rows={7} />;

  if (view.status === "offline" || view.status === "error") {
    return (
      <StateScreen
        area="Customer"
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
        area="Customer"
        tone="lock"
        title="Customers only"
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
            <a href="/customer/login" className={`${sh.btn} ${sh.btnSecondary}`}>
              Go to customer sign in
            </a>
          </>
        }
      >
        You are signed in with a {label} account. This area is for customers.
        Log out first, then sign in with a customer account.
      </StateScreen>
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

  const nav = [
    { href: "/customer", label: "Home", icon: "grid", exact: true },
    { href: "/customer/browse", label: "Browse", icon: "compass" },
    {
      href: "/customer/cart",
      label: "Cart",
      icon: "bag",
      badge: cartCount > 0 ? cartCount : null,
      badgeLabel: "items in your cart",
    },
    { href: "/customer/orders", label: "My orders", icon: "receipt" },
    { group: "Saved" },
    { href: "/customer/favorites", label: "Favorites", icon: "heart" },
    { href: "/customer/addresses", label: "Addresses", icon: "pin" },
    { href: "/customer/cards", label: "Cards", icon: "card" },
  ];

  return (
    <CustomerSessionProvider value={session}>
      <WorkspaceShell
        area="Customer"
        homeHref="/customer"
        nav={nav}
        me={view.me}
        context={<DeliverTo profile={session.profile} />}
        pass={
          <SidePass
            title="On the way"
            items={onTheWay}
            empty="Nothing on the way. Orders you place show here until they arrive"
            href="/customer/orders"
            linkText="Track your orders"
          />
        }
        onLogout={handleLogout}
        mainId="customer-main"
      >
        {children}
      </WorkspaceShell>
    </CustomerSessionProvider>
  );
}
