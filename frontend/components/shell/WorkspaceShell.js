"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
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

// A nav entry with `group` starts a new labelled group; every other entry is a link.
function groupNav(nav) {
  const groups = [{ label: null, items: [] }];
  for (const item of nav) {
    if (item.group) groups.push({ label: item.group, items: [] });
    else groups[groups.length - 1].items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}

function NavLinks({ nav, pathname, onNavigate }) {
  const trackRef = useRef(null);
  const pillRef = useRef(null);

  // One pill marks the current page and glides to the next one when the page changes.
  useLayoutEffect(() => {
    const track = trackRef.current;
    const pill = pillRef.current;
    if (!track || !pill) return undefined;
    const active = track.querySelector('[aria-current="page"]');
    if (!active) {
      pill.style.opacity = "0";
      return undefined;
    }
    const top = active.getBoundingClientRect().top - track.getBoundingClientRect().top;
    pill.style.height = `${active.offsetHeight}px`;
    pill.style.transform = `translateY(${top}px)`;
    pill.style.opacity = "1";
    const frame = requestAnimationFrame(() => {
      pill.dataset.ready = "";
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <div className={s.navTrack} ref={trackRef}>
      <span className={s.navPill} ref={pillRef} aria-hidden="true" />
      {groupNav(nav).map((group) => (
    <div className={s.navGroup} key={group.label || "main"}>
      {group.label && <p className={s.navGroupLabel}>{group.label}</p>}
      <ul className={s.navList}>
        {group.items.map((item) => {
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
    </div>
      ))}
    </div>
  );
}

// A small card under the brand with the one fact that frames the workspace, like the
// rider's shift or the partner's business status.
export function SideCard({ label, title, status, tone = "neutral", facts = [], href }) {
  const body = (
    <>
      <span className={s.sideCardHead}>
        <span className={s.sideCardLabel}>{label}</span>
        {status && (
          <span className={s.sideStatus} data-tone={tone}>
            {status}
          </span>
        )}
      </span>
      <span className={s.sideCardTitle}>{title}</span>
      {facts.length > 0 && (
        <span className={s.sideFacts}>
          {facts.map(([name, value]) => (
            <span className={s.sideFact} key={name}>
              <span>{name}</span>
              <span className={s.sideFactValue}>{value}</span>
            </span>
          ))}
        </span>
      )}
    </>
  );
  return href ? (
    <Link href={href} className={`${s.sideCard} ${s.sideCardLink}`}>
      {body}
    </Link>
  ) : (
    <div className={s.sideCard}>{body}</div>
  );
}

// The live ticket at the foot of the sidebar: what is in progress right now, with a
// perforated tear above the link to the full list.
export function SidePass({ title, count, items = [], empty, href, linkText }) {
  return (
    <section className={s.pass} aria-label={title}>
      <div className={s.passHead}>
        <span className={s.passTitle}>{title}</span>
        <span className={s.passCount}>{String(count ?? items.length).padStart(2, "0")}</span>
      </div>
      {items.length === 0 ? (
        <p className={s.passEmpty}>{empty}</p>
      ) : (
        <ul className={s.passList}>
          {items.slice(0, 3).map((item) => (
            <li className={s.passItem} key={item.id}>
              <span className={s.passDot} data-tone={item.tone || "neutral"} data-live={item.live ? "" : undefined} aria-hidden="true" />
              <span className={s.passText}>
                <span className={s.passItemTitle}>
                  {item.no != null && <span className={s.passNo}>#{item.no}</span>}
                  {item.title}
                </span>
                {item.sub && <span className={s.passItemSub}>{item.sub}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {href && (
        <>
          <span className={s.passTear} aria-hidden="true" />
          <Link href={href} className={s.passLink}>
            {linkText}
            <Icon name="arrow" size={14} />
          </Link>
        </>
      )}
    </section>
  );
}

// The masthead clock: the date, and the time with a colon that ticks with the seconds.
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  const date = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return (
    <p className={s.mastDate}>
      <span>{date}</span>
      <span className={s.mastTime}>
        <time dateTime={now.toISOString()}>
          {hours}
          <span className={s.tick}>:</span>
          {minutes}
        </time>
      </span>
    </p>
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
  pass,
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
  const current = nav.find((item) => item.href && isActive(pathname, item));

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

        {pass && <div className={s.sidePass}>{pass}</div>}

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
          {pass && <div className={s.sidePass}>{pass}</div>}
          <div className={s.sheetFoot}>
            <Account name={displayName} meta={meta} onLogout={onLogout} />
          </div>
        </div>
      )}

      <main className={s.content} id={mainId}>
        <div className={s.masthead}>
          <p className={s.crumbs}>
            <Link href={homeHref} className={s.crumbLink}>
              {area}
            </Link>
            {current && current.href !== homeHref && (
              <>
                <Icon name="chevronRight" size={14} className={s.crumbSep} />
                <span className={s.crumbNow}>{current.label}</span>
              </>
            )}
          </p>
          <Clock />
        </div>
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
