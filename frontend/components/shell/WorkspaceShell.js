"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ui from "@/app/ui.module.css";
import s from "./shell.module.css";

function isActive(pathname, item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function initialsOf(name) {
  const parts = String(name || "?").trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] || "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function Avatar({ name, size = 28 }) {
  return (
    <span
      className={s.avatar}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}

function NavLinks({ nav, pathname, onNavigate }) {
  return (
    <ul className={s.navList}>
      {nav.map((item) => {
        const active = isActive(pathname, item);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className={`${s.navLink} ${active ? s.navLinkActive : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon name={item.icon} size={16} className={s.navIcon} />
              <span className={s.navLabel}>{item.label}</span>
              {item.badge ? (
                <span className={s.navCount}>
                  {item.badge}
                  {item.badgeLabel && <span className="dz-sr"> {item.badgeLabel}</span>}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Account({ name, meta, onLogout }) {
  return (
    <div className={s.account}>
      <Avatar name={name} />
      <span className={s.accountText}>
        <span className={s.accountName}>{name}</span>
        <span className={s.accountMeta}>{meta}</span>
      </span>
      <ThemeToggle className={s.iconButton} />
      <button
        type="button"
        className={s.iconButton}
        onClick={onLogout}
        aria-label="Log out"
        title="Log out"
      >
        <Icon name="logout" size={16} />
      </button>
    </div>
  );
}

// The frame of every signed-in workspace: a quiet sidebar with the navigation and the account,
// and the page on the right. Under 960px the sidebar becomes a top bar with a menu sheet.
export default function WorkspaceShell({
  area,
  homeHref,
  nav,
  me,
  accountMeta,
  context,
  onLogout,
  mainId,
  children,
}) {
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const sheetRef = useRef(null);
  const toggleRef = useRef(null);
  const displayName = me?.name || me?.username || area;
  const meta = accountMeta || `@${me?.username}`;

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

  const closeSheet = () => setOpenAt(null);

  return (
    <div className={s.shell}>
      <a className="dz-skip" href={`#${mainId}`}>
        Skip to content
      </a>

      <aside className={s.sidebar} aria-label={`${area} workspace`}>
        <Link href={homeHref} className={s.brand}>
          <BrandMark size={20} />
          <span className={s.brandName}>DashZone</span>
          <span className={s.brandArea}>{area}</span>
        </Link>

        {context && <div className={s.context}>{context}</div>}

        <nav className={s.nav} aria-label={`${area} pages`}>
          <NavLinks nav={nav} pathname={pathname} />
        </nav>

        <div className={s.sidebarFoot}>
          <Account name={displayName} meta={meta} onLogout={onLogout} />
        </div>
      </aside>

      <header className={s.topbar}>
        <Link href={homeHref} className={s.brand}>
          <BrandMark size={20} />
          <span className={s.brandName}>DashZone</span>
          <span className={s.brandArea}>{area}</span>
        </Link>
        <div className={s.topActions}>
          <ThemeToggle className={s.iconButton} />
          <button
            ref={toggleRef}
            type="button"
            className={s.iconButton}
            onClick={() => setOpenAt(open ? null : pathname)}
            aria-expanded={open}
            aria-controls={`${mainId}-menu`}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <Icon name={open ? "close" : "menu"} size={18} />
          </button>
        </div>
      </header>

      {open && (
        <div className={s.sheet} id={`${mainId}-menu`} ref={sheetRef}>
          {context && <div className={s.context}>{context}</div>}
          <nav className={s.nav} aria-label={`${area} pages`}>
            <NavLinks nav={nav} pathname={pathname} onNavigate={closeSheet} />
          </nav>
          <div className={s.sheetFoot}>
            <Account name={displayName} meta={meta} onLogout={onLogout} />
          </div>
        </div>
      )}

      <main className={s.content} id={mainId}>
        <div key={pathname} className={`${s.page} dz-stagger`}>
          {children}
        </div>
      </main>
    </div>
  );
}

export function WorkspaceLoading({ area, rows = 4 }) {
  return (
    <div className={s.shell} role="status" aria-live="polite">
      <span className="dz-sr">Loading your {area} workspace…</span>
      <div className={s.sidebar} aria-hidden="true">
        <span className={s.sk} style={{ width: 132, height: 20, margin: "6px 8px 24px" }} />
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} className={s.sk} style={{ height: 32, margin: "2px 0" }} />
        ))}
      </div>
      <div className={s.content} aria-hidden="true">
        <div className={s.page}>
          <span className={s.sk} style={{ width: 240, height: 32 }} />
          <span className={s.sk} style={{ width: 360, height: 16, marginTop: 12 }} />
          <div className={s.loadingGrid}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={s.sk} style={{ height: 104 }} />
            ))}
          </div>
          <span className={s.sk} style={{ height: 280, marginTop: 16 }} />
        </div>
      </div>
    </div>
  );
}

export function StateScreen({ area, tone = "info", title, children, actions }) {
  return (
    <div className={s.state}>
      <div className={s.stateCard}>
        <div className={s.stateBrand}>
          <BrandMark size={20} />
          <span className={s.brandName}>DashZone</span>
          <span className={s.brandArea}>{area}</span>
        </div>
        <span className={s.stateIcon} data-tone={tone} aria-hidden="true">
          <Icon name={tone === "error" ? "alert" : tone === "lock" ? "shield" : "info"} size={18} />
        </span>
        <h1 className={s.stateTitle}>{title}</h1>
        <div className={s.stateText}>{children}</div>
        {actions && <div className={s.stateActions}>{actions}</div>}
      </div>
    </div>
  );
}

// The guards' state screens use the same buttons as the pages.
export const shellStyles = { ...s, btn: ui.btn, btnPrimary: ui.btnPrimary, btnSecondary: ui.btnSecondary };
