"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import styles from "@/app/partner/partner.module.css";

const NAV = [
  { href: "/partner", label: "Home", icon: "home", exact: true },
  { href: "/partner/business", label: "My business", icon: "store" },
  { href: "/partner/products", label: "Products", icon: "box" },
  { href: "/partner/performance", label: "Performance", icon: "chart" },
];

function isActive(pathname, item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function PartnerNav({ me, onLogout }) {
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const sheetRef = useRef(null);
  const toggleRef = useRef(null);

  const displayName = me?.name || me?.username || "Partner";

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

  function toggleMenu() {
    setOpenAt(open ? null : pathname);
  }

  return (
    <>
      <aside className={styles.sidebar} aria-label="Partner workspace">
        <Link href="/partner" className={styles.brand}>
          <BrandMark size={30} className={styles.mark} />
          <span className={styles.brandText}>
            <span className={styles.brandName}>DashZone</span>
            <span className={styles.brandSub}>Partner</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Partner pages">
          {NAV.map((item) => {
            const active = isActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={item.icon} size={19} className={styles.navIcon} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFoot}>
          <div className={styles.account}>
            <span className={styles.accountName}>{displayName}</span>
            <span className={styles.accountMeta}>@{me?.username}</span>
          </div>
          <button type="button" className={styles.logoutButton} onClick={onLogout}>
            <Icon name="logout" size={19} />
            Log out
          </button>
        </div>
      </aside>

      <div className={styles.mobileBar}>
        <Link href="/partner" className={styles.mobileBrand}>
          <BrandMark size={24} className={styles.mark} />
          DashZone
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className={styles.menuButton}
          onClick={toggleMenu}
          aria-expanded={open}
          aria-controls="partner-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <Icon name={open ? "close" : "menu"} size={20} />
        </button>
      </div>

      {open && (
        <div className={styles.mobileSheet} id="partner-menu" ref={sheetRef}>
          <nav className={styles.mobileNav} aria-label="Partner pages">
            {NAV.map((item) => {
              const active = isActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenAt(null)}
                  className={`${styles.mobileNavLink} ${
                    active ? styles.mobileNavLinkActive : ""
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon name={item.icon} size={20} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className={styles.mobileAccount}>
            <div className={styles.account}>
              <span className={styles.accountName}>{displayName}</span>
              <span className={styles.accountMeta}>@{me?.username}</span>
            </div>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.btnBlock}`}
              onClick={onLogout}
            >
              <Icon name="logout" size={18} />
              Log out
            </button>
          </div>
        </div>
      )}
    </>
  );
}
