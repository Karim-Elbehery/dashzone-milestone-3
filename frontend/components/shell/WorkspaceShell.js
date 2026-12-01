"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import ThemeToggle from "@/components/ui/ThemeToggle";
import s from "./shell.module.css";

function isActive(pathname, item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

const AVATAR_HUES = [222, 200, 160, 24, 340, 190, 250, 12];

function initialsOf(name) {
  const parts = String(name || "?").trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] || "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function Avatar({ name, size = 36 }) {
  const text = String(name || "");
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const hue = AVATAR_HUES[hash % AVATAR_HUES.length];
  return (
    <span
      className={s.avatar}
      style={{ "--av-h": hue, width: size, height: size, fontSize: Math.round(size * 0.38) }}
      aria-hidden="true"
    >
      {initialsOf(text)}
    </span>
  );
}

function NavLinks({ nav, pathname, onNavigate, mobile = false }) {
  const activeIndex = nav.findIndex((item) => isActive(pathname, item));

  return (
    <div
      className={mobile ? s.sheetLinks : s.navLinks}
      style={{ "--active": Math.max(activeIndex, 0) }}
    >
      {!mobile && activeIndex >= 0 && <span className={s.navIndicator} aria-hidden="true" />}
      {nav.map((item) => {
        const active = isActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`${mobile ? s.sheetLink : s.navLink} ${active ? s.navLinkActive : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon name={item.icon} size={mobile ? 20 : 18} className={s.navIcon} />
            <span className={s.navLabel}>{item.label}</span>
            {item.badge ? (
              <span className={s.navBadge}>
                {item.badge}
                {item.badgeLabel && <span className="dz-sr"> {item.badgeLabel}</span>}
              </span>
            ) : null}
          </Link>
        );
      })}
    </div>
  );
}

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
  const current = nav.find((item) => isActive(pathname, item));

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
          <BrandMark size={30} />
          <span className={s.brandName}>DashZone</span>
          <span className={s.areaChip}>{area}</span>
        </Link>

        {context && <div className={s.context}>{context}</div>}

        <nav className={s.nav} aria-label={`${area} pages`}>
          <p className={s.navHeading}>Workspace</p>
          <NavLinks nav={nav} pathname={pathname} />
        </nav>

        <div className={s.sidebarFoot}>
          <div className={s.account}>
            <Avatar name={displayName} />
            <span className={s.accountText}>
              <span className={s.accountName}>{displayName}</span>
              <span className={s.accountMeta}>{accountMeta || `@${me?.username}`}</span>
            </span>
          </div>
          <div className={s.footActions}>
            <ThemeToggle className={s.iconButton} />
            <button type="button" className={s.logout} onClick={onLogout}>
              <Icon name="logout" size={17} />
              Log out
            </button>
          </div>
        </div>
      </aside>

      <div className={s.main}>
        <header className={s.topbar}>
          <div className={s.crumbs}>
            <Link href={homeHref} className={s.mobileBrand}>
              <BrandMark size={28} />
              <span className="dz-sr">DashZone {area} home</span>
            </Link>
            <span className={s.crumbArea}>{area}</span>
            {current && !current.exact && (
              <>
                <Icon name="chevronRight" size={14} className={s.crumbSep} />
                <span className={s.crumbPage}>{current.label}</span>
              </>
            )}
            {current?.exact && (
              <>
                <Icon name="chevronRight" size={14} className={s.crumbSep} />
                <span className={s.crumbPage}>Overview</span>
              </>
            )}
          </div>
          <div className={s.topActions}>
            <span className={s.liveDot} aria-hidden="true" />
            <span className={s.liveText}>Live data</span>
            <ThemeToggle className={`${s.iconButton} ${s.topToggle}`} />
            <button
              ref={toggleRef}
              type="button"
              className={`${s.iconButton} ${s.menuButton}`}
              onClick={() => setOpenAt(open ? null : pathname)}
              aria-expanded={open}
              aria-controls={`${mainId}-menu`}
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <Icon name={open ? "close" : "menu"} size={19} />
            </button>
          </div>
        </header>

        {open && (
          <div className={s.sheet} id={`${mainId}-menu`} ref={sheetRef}>
            <nav aria-label={`${area} pages`}>
              <NavLinks nav={nav} pathname={pathname} onNavigate={closeSheet} mobile />
            </nav>
            <div className={s.sheetFoot}>
              {context && <div className={s.context}>{context}</div>}
              <div className={s.account}>
                <Avatar name={displayName} />
                <span className={s.accountText}>
                  <span className={s.accountName}>{displayName}</span>
                  <span className={s.accountMeta}>{accountMeta || `@${me?.username}`}</span>
                </span>
              </div>
              <button type="button" className={s.sheetLogout} onClick={onLogout}>
                <Icon name="logout" size={18} />
                Log out
              </button>
            </div>
          </div>
        )}

        <main className={s.content} id={mainId}>
          <div key={pathname} className={`${s.page} dz-stagger`}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export function WorkspaceLoading({ area, rows = 4 }) {
  return (
    <div className={s.loading} role="status" aria-live="polite">
      <span className="dz-sr">Loading your {area} workspace…</span>
      <div className={s.loadingSidebar} aria-hidden="true">
        <span className={s.sk} style={{ width: 150, height: 30 }} />
        <span className={s.sk} style={{ width: "100%", height: 64, marginTop: 12 }} />
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} className={s.sk} style={{ width: "100%", height: 38 }} />
        ))}
      </div>
      <div className={s.loadingMain} aria-hidden="true">
        <span className={s.sk} style={{ width: 120, height: 14 }} />
        <span className={s.sk} style={{ width: 280, height: 34, marginTop: 14 }} />
        <div className={s.loadingGrid}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={s.sk} style={{ height: 112 }} />
          ))}
        </div>
        <span className={s.sk} style={{ width: "100%", height: 260, marginTop: 20 }} />
      </div>
    </div>
  );
}

export function StateScreen({ area, tone = "info", title, children, actions }) {
  return (
    <div className={s.state}>
      <div className={s.stateCard}>
        <div className={s.stateBrand}>
          <BrandMark size={30} />
          <span className={s.brandName}>DashZone</span>
          <span className={s.areaChip}>{area}</span>
        </div>
        <span className={`${s.stateIcon} ${s[`stateIcon_${tone}`] || ""}`} aria-hidden="true">
          <Icon name={tone === "error" ? "alert" : tone === "lock" ? "shield" : "info"} size={22} />
        </span>
        <h1 className={s.stateTitle}>{title}</h1>
        <div className={s.stateText}>{children}</div>
        {actions && <div className={s.stateActions}>{actions}</div>}
      </div>
    </div>
  );
}

export const shellStyles = s;
