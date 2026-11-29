"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import CustomerIcon from "@/components/customer/CustomerIcon";
import { formatEGP } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

const NAV = [
  { href: "/customer", label: "Home", icon: "home", exact: true },
  { href: "/customer/browse", label: "Browse", icon: "compass" },
  { href: "/customer/cart", label: "Cart", icon: "bag", badge: true },
  { href: "/customer/orders", label: "My orders", icon: "receipt" },
  { href: "/customer/favorites", label: "Favorites", icon: "heart" },
  { href: "/customer/addresses", label: "Addresses", icon: "pin" },
  { href: "/customer/cards", label: "Cards", icon: "card" },
];

function isActive(pathname, item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function DeliverTo({ profile }) {
  return (
    <div className={own.deliverTo}>
      <span className={own.deliverLabel}>Delivering to</span>
      <span className={own.deliverValue}>
        {profile?.active_address
          ? `${profile.active_address} · ${profile.active_zone}`
          : "No active address yet"}
      </span>
      <span className={own.deliverWallet}>
        Wallet {formatEGP(profile?.wallet_balance)}
      </span>
    </div>
  );
}

export default function CustomerNav({ me, profile, cartCount, onLogout }) {
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const sheetRef = useRef(null);
  const toggleRef = useRef(null);
  const displayName = me?.name || me?.username || "Customer";

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpenAt(null);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    sheetRef.current?.querySelector("a, button")?.focus();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  function renderLinks(mobile) {
    return NAV.map((item) => {
      const active = isActive(pathname, item);
      const base = mobile ? styles.mobileNavLink : styles.navLink;
      const activeClass = mobile ? styles.mobileNavLinkActive : styles.navLinkActive;
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={mobile ? () => setOpenAt(null) : undefined}
          className={`${base} ${active ? activeClass : ""}`}
          aria-current={active ? "page" : undefined}
        >
          <CustomerIcon name={item.icon} size={mobile ? 20 : 19} className={styles.navIcon} />
          {item.label}
          {item.badge && cartCount > 0 && (
            <span className={own.navBadge}>
              {cartCount}
              <span className="dz-sr"> items in your cart</span>
            </span>
          )}
        </Link>
      );
    });
  }

  return (
    <>
      <aside className={styles.sidebar} aria-label="Customer account">
        <Link href="/customer" className={styles.brand}>
          <BrandMark size={30} className={styles.mark} />
          <span className={styles.brandText}>
            <span className={styles.brandName}>DashZone</span>
            <span className={styles.brandSub}>Customer</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Customer pages">
          {renderLinks(false)}
        </nav>

        <div className={styles.sidebarFoot}>
          <DeliverTo profile={profile} />
          <div className={styles.account}>
            <span className={styles.accountName}>{displayName}</span>
            <span className={styles.accountMeta}>@{me?.username}</span>
          </div>
          <button type="button" className={styles.logoutButton} onClick={onLogout}>
            <CustomerIcon name="logout" size={19} />
            Log out
          </button>
        </div>
      </aside>

      <div className={styles.mobileBar}>
        <Link href="/customer" className={styles.mobileBrand}>
          <BrandMark size={24} className={styles.mark} />
          DashZone
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className={styles.menuButton}
          onClick={() => setOpenAt(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="customer-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <CustomerIcon name={open ? "close" : "menu"} size={20} />
        </button>
      </div>

      {open && (
        <div className={styles.mobileSheet} id="customer-menu" ref={sheetRef}>
          <nav className={styles.mobileNav} aria-label="Customer pages">
            {renderLinks(true)}
          </nav>
          <div className={styles.mobileAccount}>
            <DeliverTo profile={profile} />
            <div className={styles.account}>
              <span className={styles.accountName}>{displayName}</span>
              <span className={styles.accountMeta}>@{me?.username}</span>
            </div>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.btnBlock}`}
              onClick={onLogout}
            >
              <CustomerIcon name="logout" size={18} />
              Log out
            </button>
          </div>
        </div>
      )}
    </>
  );
}
