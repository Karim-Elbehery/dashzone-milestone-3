"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import styles from "@/app/rider/rider.module.css";

const NAV = [
  { href: "/rider", label: "Home", exact: true },
  { href: "/rider/deliveries", label: "Deliveries" },
  { href: "/rider/performance", label: "Performance" },
];

function active(pathname, item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function RiderNav({ me, onLogout }) {
  const pathname = usePathname();
  const displayName = me?.name || me?.username || "Rider";

  return (
    <>
      <aside className={styles.sidebar} aria-label="Rider workspace">
        <Link href="/rider" className={styles.brand}>
          <BrandMark size={30} className={styles.mark} />
          <span className={styles.brandText}>
            <span className={styles.brandName}>DashZone</span>
            <span className={styles.brandSub}>Rider</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Rider pages">
          {NAV.map((item) => {
            const selected = active(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${selected ? styles.navLinkActive : ""}`}
                aria-current={selected ? "page" : undefined}
              >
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
            Log out
          </button>
        </div>
      </aside>

      <div className={styles.mobileBar}>
        <Link href="/rider" className={styles.mobileBrand}>
          <BrandMark size={24} className={styles.mark} />
          DashZone Rider
        </Link>
        <nav className={styles.mobileNav} aria-label="Rider pages">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={active(pathname, item) ? styles.mobileNavActive : ""}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
