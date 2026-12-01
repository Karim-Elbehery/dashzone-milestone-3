"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminGuard";
import Icon from "@/components/partner/Icon";
import CountUp from "@/components/ui/CountUp";
import { adminApi } from "@/lib/admin-api";
import { daysAgoISO, formatEGP, formatNumber, todayISO } from "@/lib/format";
import ui from "@/app/ui.module.css";
import own from "@/app/admin/admin.module.css";

const s = { ...ui };
for (const [name, value] of Object.entries(own)) s[name] = ui[name] ? `${ui[name]} ${value}` : value;

const sections = {
  dashboard: ["Platform overview", "Today's operations and orders whose payments do not add up"],
  businesses: ["Businesses", "Review applications and manage each business from approval to suspension"],
  governance: ["People and vouchers", "Admins, customers, blacklists and vouchers"],
  zones: ["Zones", "Delivery fees and service performance by zone"],
  insights: ["Insights", "Revenue, rider rankings and business ratings"],
};
const number = (value) => (value == null ? "—" : formatNumber(value));
const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
const label = (key) => key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const empty = (value) => (value == null || value === "" ? "—" : String(value));
const asRows = (value) => (Array.isArray(value) ? value : []);
const MONEY = /(revenue|(amount|fee|price|earnings|balance|(^|_)total)$)/i;
const TONE = {
  Active: "badgeActive",
  Delivered: "badgeActive",
  Approved: "badgeActive",
  Pending: "badgePending",
  Assigned: "badgePending",
  Suspended: "badgeSuspended",
  Rejected: "badgeRejected",
  Cancelled: "badgeRejected",
  Blacklisted: "badgeRejected",
};

function Cell({ column, value }) {
  if (typeof value === "boolean") {
    return <span className={`${s.badge} ${value ? s.badgeActive : ""}`}>{value ? "Yes" : "No"}</span>;
  }
  if (/(^|_)status$/.test(column) && value) {
    return <span className={`${s.badge} ${s[TONE[value]] || ""}`}>{value}</span>;
  }
  if (typeof value === "number" && MONEY.test(column)) return formatEGP(value);
  if (typeof value === "number") return formatNumber(value);
  if (typeof value === "string" && /(hour|time)$/.test(column) && /^\d{2}:\d{2}:\d{2}/.test(value)) return value.slice(0, 5);
  return empty(value);
}

function Table({ rows, columns, actions, emptyText = "Nothing to show" }) {
  const data = asRows(rows);
  if (!data.length) return <p className={s.tableEmpty}>{emptyText}</p>;
  const cols = columns || Object.keys(data[0]).filter((k) => !/password|card_no/i.test(k));
  const numeric = (c) => typeof data[0][c] === "number";
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c} scope="col" className={numeric(c) ? s.num : undefined}>
                {label(c)}
              </th>
            ))}
            {actions && (
              <th scope="col">
                <span className="dz-sr">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id || row.business_id || row.customer_id || row.zone_id || row.rider_id || row.admin_id || i}>
              {cols.map((c) => (
                <td key={c} className={typeof row[c] === "number" ? s.num : undefined}>
                  <Cell column={c} value={row[c]} />
                </td>
              ))}
              {actions && (
                <td>
                  <div className={s.actions}>{actions(row)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Panel({ title, children, note }) {
  return (
    <section className={s.adminPanel}>
      <div className={s.adminPanelHead}>
        <h2 className={s.sectionTitle}>{title}</h2>
        {note && <span className={s.panelNote}>{note}</span>}
      </div>
      {children}
    </section>
  );
}

function Field({ label: caption, name, value, onChange, type = "text", required = false, min, step, maxLength, children }) {
  return (
    <label className={s.field}>
      <span className={s.label}>{caption}</span>
      {children ? (
        <select className={s.select} name={name} value={value ?? ""} onChange={onChange} required={required}>
          {children}
        </select>
      ) : (
        <input
          className={s.input}
          name={name}
          type={type}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          min={min}
          step={step}
          maxLength={maxLength}
        />
      )}
    </label>
  );
}

function Alert({ notice, clear }) {
  if (!notice) return null;
  return (
    <div
      role={notice.ok ? "status" : "alert"}
      className={`${s.banner} ${notice.ok ? s.bannerSuccess : s.bannerError}`}
    >
      <span className={s.bannerIcon}>
        <Icon name={notice.ok ? "checkCircle" : "alert"} size={18} />
      </span>
      <div className={s.bannerText}>{notice.message}</div>
      <button type="button" className={s.bannerClose} aria-label="Dismiss message" onClick={clear}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

function Action({ text, onClick, busy, danger = false }) {
  return (
    <button
      type="button"
      disabled={busy}
      className={`${s.btn} ${s.btnSmall} ${danger ? s.btnDanger : s.btnSecondary}`}
      onClick={onClick}
    >
      {text}
    </button>
  );
}

function Stat({ title, value, detail }) {
  return (
    <div className={s.statCard}>
      <span className={s.statLabel}>{title}</span>
      <span className={s.statValue}>{value ?? "—"}</span>
      {detail && <span className={s.statFoot}>{detail}</span>}
    </div>
  );
}

function Submit({ children, busy }) {
  return (
    <button type="submit" className={`${s.btn} ${s.btnPrimary}`} disabled={busy}>
      {children}
    </button>
  );
}

function DateFilters({ range, setRange, onApply, showDate = false }) {
  return (
    <form
      className={s.inlineForm}
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
    >
      {showDate ? (
        <Field
          label="Report day"
          name="date"
          type="date"
          value={range.date}
          onChange={(e) => setRange((v) => ({ ...v, date: e.target.value }))}
        />
      ) : (
        <>
          <Field label="From" name="from" type="date" value={range.from} onChange={(e) => setRange((v) => ({ ...v, from: e.target.value }))} />
          <Field label="To" name="to" type="date" value={range.to} onChange={(e) => setRange((v) => ({ ...v, to: e.target.value }))} />
        </>
      )}
      <button type="submit" className={`${s.btn} ${s.btnSecondary}`}>
        Update report
      </button>
    </form>
  );
}

const initialPeriod = () => ({ from: daysAgoISO(30), to: todayISO(), date: todayISO() });

export default function AdminWorkspace({ section }) {
  const { me, superAdmin, refreshSide } = useAdmin();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [filters, setFilters] = useState({ status: "", type: "" });
  const [period, setPeriod] = useState(initialPeriod);
  const [chosenZone, setChosenZone] = useState("");
  const [form, setForm] = useState({});
  const [refresh, setRefresh] = useState(0);

  const query = useRef({ filters, period, chosenZone });
  useEffect(() => {
    query.current = { filters, period, chosenZone };
  });

  useEffect(() => {
    let cancelled = false;
    const { filters: f, period: p, chosenZone: zone } = query.current;
    let calls;
    switch (section) {
      case "dashboard":
        calls = { dashboard: adminApi.dashboard(), profile: adminApi.profile(), pending: adminApi.pending(), zones: adminApi.zones() };
        break;
      case "businesses":
        calls = { pending: adminApi.pending(), businesses: adminApi.businesses(f), suspended: adminApi.suspended() };
        break;
      case "governance":
        calls = {
          admins: adminApi.admins(),
          customers: adminApi.customers(),
          blacklisted: adminApi.blacklisted(),
          vouchers: adminApi.vouchers(),
          zones: adminApi.zones(),
        };
        break;
      case "zones":
        calls = { zones: adminApi.zones(), compare: adminApi.compare({ zone_id: zone, from: p.from, to: p.to }) };
        break;
      case "insights":
        calls = { revenue: adminApi.revenue(p.date), riders: adminApi.riders({ from: p.from, to: p.to }), market: adminApi.market() };
        break;
      default:
        calls = {};
    }
    const keys = Object.keys(calls);
    Promise.all(Object.values(calls)).then((results) => {
      if (cancelled) return;
      const next = {};
      const failures = [];
      results.forEach((result, i) => {
        if (result.ok) next[keys[i]] = result.data;
        else failures.push(result.message || `Could not load ${keys[i]}`);
      });
      setData(next);
      setLoading(false);
      if (failures.length) setNotice({ ok: false, message: failures.join(" ") });
    });
    return () => {
      cancelled = true;
    };
  }, [section, refresh]); // filters/date updates call reload explicitly

  const reload = () => {
    setLoading(true);
    setRefresh((n) => n + 1);
  };
  const patch = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };
  const current = (name, fallback = "") => form[name] ?? fallback;

  async function action(fn, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setNotice(null);
    const result = await fn();
    setBusy(false);
    setNotice({ ok: result.ok, message: result.message || (result.ok ? "Saved" : "Could not save") });
    if (result.ok) {
      setForm({});
      reload();
      refreshSide?.();
    }
  }
  function submit(event, fn) {
    event.preventDefault();
    action(fn);
  }

  const [title, description] = sections[section] || sections.dashboard;
  const health = data.dashboard?.health;
  const mismatched = asRows(data.dashboard?.mismatched_orders);
  const profile = Array.isArray(data.profile) ? data.profile[0] : data.profile;

  return (
    <>
      <header className={s.pageHeader}>
        <div className={s.pageTitleGroup}>
          <h1 className={s.pageTitle}>{title}</h1>
          <p className={s.pageLead}>{description}</p>
        </div>
        <div className={s.pageActions}>
          <button type="button" className={`${s.btn} ${s.btnSecondary}`} onClick={reload} disabled={loading}>
            <Icon name="refresh" size={16} />
            Refresh
          </button>
        </div>
      </header>

      <Alert notice={notice} clear={() => setNotice(null)} />

      {loading && (
        <div className={s.skeletonWrap} role="status" aria-label="Loading">
          <div className={s.skeletonGrid}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`${s.skeleton} ${s.skeletonCard}`} />
            ))}
          </div>
          <span className={`${s.skeleton} ${s.skeletonPanel}`} />
        </div>
      )}

      {!loading && section === "dashboard" && (
        <>
          {profile && (
            <section className={s.profileCard} aria-label="Your admin account">
              <span className={s.profileAvatar} aria-hidden="true">
                {initials(profile.admin_name)}
              </span>
              <div className={s.profileText}>
                <p className={s.profileName}>{profile.admin_name}</p>
                <p className={s.profileRole}>
                  {profile.role === "Super Admin" ? "Manages every zone and all admin tools" : "Manages the businesses and riders of one zone"}
                </p>
              </div>
              <dl className={s.profileFacts}>
                <div>
                  <dt>Role</dt>
                  <dd>{profile.role}</dd>
                </div>
                <div>
                  <dt>Zone</dt>
                  <dd>{profile.zone_name || "All zones"}</dd>
                </div>
              </dl>
            </section>
          )}
          <div className={s.statGridFive}>
            <Stat title="Active businesses" value={<CountUp value={health?.active_businesses} />} />
            <Stat title="Available riders" value={<CountUp value={health?.available_riders} />} />
            <Stat title="Orders today" value={<CountUp value={health?.orders_today} />} />
            <Stat
              title="Average delivery"
              value={health?.avg_delivery_time_today != null ? <><CountUp value={health.avg_delivery_time_today} /> min</> : "—"}
              detail="Today"
            />
            <Stat title="Low ratings today" value={<CountUp value={health?.low_ratings_today} />} detail="Two stars or fewer" />
          </div>
          <Panel title="Order reconciliation" note="Read-only">
            {mismatched.length > 0 && (
              <p className={s.attention}>
                <Icon name="alert" size={16} />
                {mismatched.length === 1 ? "1 order has" : `${mismatched.length} orders have`} a payment that does not match the order total
              </p>
            )}
            <Table
              rows={data.dashboard?.mismatched_orders}
              columns={["order_id", "expected_total", "order_total", "payment_amount"]}
              emptyText="Every order matches its payment"
            />
          </Panel>
          <div className={s.panelGrid}>
            <section className={s.panel} aria-labelledby="queue-heading">
              <div className={s.panelHead}>
                <div>
                  <h2 className={s.sectionTitle} id="queue-heading">
                    Awaiting approval
                  </h2>
                  <p className={s.sectionText}>
                    {asRows(data.pending).length === 1 ? "1 application" : `${asRows(data.pending).length} applications`} to decide
                  </p>
                </div>
                <Link href="/admin/businesses" className={s.textLink}>
                  Review <Icon name="arrow" size={14} />
                </Link>
              </div>
              {asRows(data.pending).length === 0 ? (
                <p className={s.panelEmpty}>No businesses are waiting for approval</p>
              ) : (
                <ul className={s.rowList}>
                  {asRows(data.pending).slice(0, 5).map((row) => (
                    <li className={s.row} key={row.business_id}>
                      <span className={s.dot} aria-hidden="true" />
                      <span className={s.rowMain}>
                        <span className={s.rowTitle}>{row.business_name}</span>
                        <span className={s.rowSub}>
                          {[row.business_type, row.zone_name, row.partner_name].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <span className={`${s.badge} ${s.badgePending}`}>Pending</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className={s.panel} aria-labelledby="zones-heading">
              <div className={s.panelHead}>
                <div>
                  <h2 className={s.sectionTitle} id="zones-heading">
                    Zones
                  </h2>
                  <p className={s.sectionText}>The delivery fee set for each zone</p>
                </div>
                <Link href="/admin/zones" className={s.textLink}>
                  Compare <Icon name="arrow" size={14} />
                </Link>
              </div>
              {asRows(data.zones).length === 0 ? (
                <p className={s.panelEmpty}>No zones yet</p>
              ) : (
                <ul className={s.rowList}>
                  {asRows(data.zones).map((zone) => (
                    <li
                      className={`${s.row} ${profile?.zone_id === zone.zone_id ? s.rowMine : ""}`}
                      key={zone.zone_id}
                    >
                      <Icon name="pin" size={16} className={s.rowIcon} />
                      <span className={s.rowMain}>
                        <span className={s.rowTitle}>{zone.zone_name}</span>
                        {profile?.zone_id === zone.zone_id && <span className={s.rowSub}>Your zone</span>}
                      </span>
                      <span className={s.rowValue}>{formatEGP(zone.delivery_fee)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {!loading && section === "businesses" && (
        <>
          <Panel title="Awaiting approval" note={`${asRows(data.pending).length} applications`}>
            <Table
              rows={data.pending}
              actions={(r) => (
                <>
                  <Action busy={busy} text="Approve" onClick={() => action(() => adminApi.approve(r.business_id), `Approve ${r.business_name || r.name}?`)} />
                  <Action busy={busy} danger text="Reject" onClick={() => action(() => adminApi.reject(r.business_id), `Reject ${r.business_name || r.name}?`)} />
                </>
              )}
              emptyText="No businesses are waiting for approval"
            />
          </Panel>
          <Panel title="Business directory">
            <form
              className={s.inlineForm}
              onSubmit={(e) => {
                e.preventDefault();
                reload();
              }}
            >
              <Field label="Status" name="status" value={filters.status} onChange={(e) => setFilters((v) => ({ ...v, status: e.target.value }))}>
                <option value="">All statuses</option>
                {["Pending", "Active", "Suspended", "Rejected"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </Field>
              <Field label="Type" name="type" value={filters.type} onChange={(e) => setFilters((v) => ({ ...v, type: e.target.value }))}>
                <option value="">All types</option>
                <option>Restaurant</option>
                <option>Pharmacy</option>
              </Field>
              <button type="submit" className={`${s.btn} ${s.btnSecondary}`}>
                Apply filters
              </button>
            </form>
            <Table
              rows={data.businesses}
              actions={
                superAdmin
                  ? (r) =>
                      r.status === "Active" ? (
                        <Action
                          busy={busy}
                          danger
                          text="Suspend"
                          onClick={() => {
                            const reason = window.prompt(`Why suspend ${r.business_name || r.name}?`);
                            if (reason?.trim())
                              action(
                                () => adminApi.suspend(r.business_id, reason.trim()),
                                "Suspending stops this business from trading and may cancel outstanding suborders. Continue?",
                              );
                          }}
                        />
                      ) : r.status === "Suspended" ? (
                        <Action busy={busy} text="Reinstate" onClick={() => action(() => adminApi.reinstate(r.business_id), "Reinstate this business?")} />
                      ) : null
                  : undefined
              }
            />
          </Panel>
          <Panel title="Suspended businesses">
            <Table rows={data.suspended} emptyText="No suspended businesses" />
          </Panel>
        </>
      )}

      {!loading && section === "governance" && (
        <>
          {superAdmin && (
            <Panel title="Create an admin">
              <form
                className={s.adminForm}
                onSubmit={(e) =>
                  submit(e, () => {
                    if (!/^\d{11}$/.test(current("phone"))) return Promise.resolve({ ok: false, message: "Phone must have exactly 11 digits." });
                    if (!current("email").includes("@")) return Promise.resolve({ ok: false, message: "Enter a valid email." });
                    if (current("role", "Zone Admin") === "Zone Admin" && !current("zone_id")) return Promise.resolve({ ok: false, message: "Choose a zone." });
                    return adminApi.createAdmin({
                      first_name: current("first_name").trim(),
                      middle_name: current("middle_name") || null,
                      last_name: current("last_name").trim(),
                      username: current("username").trim(),
                      password: current("password"),
                      email: current("email").trim(),
                      phone: current("phone"),
                      dob: current("dob") || null,
                      role: current("role", "Zone Admin"),
                      zone_id: current("role", "Zone Admin") === "Super Admin" ? null : Number(current("zone_id")),
                    });
                  })
                }
              >
                {["first_name", "last_name", "username", "email", "phone", "password"].map((k) => (
                  <Field
                    key={k}
                    name={k}
                    label={label(k)}
                    type={k === "password" ? "password" : k === "email" ? "email" : "text"}
                    value={current(k)}
                    onChange={patch}
                    required
                  />
                ))}
                <Field label="Middle name (optional)" name="middle_name" value={current("middle_name")} onChange={patch} />
                <Field label="Date of birth (optional)" name="dob" type="date" value={current("dob")} onChange={patch} />
                <Field label="Role" name="role" value={current("role", "Zone Admin")} onChange={patch}>
                  <option>Zone Admin</option>
                  <option>Super Admin</option>
                </Field>
                {current("role", "Zone Admin") === "Zone Admin" && (
                  <Field label="Zone" name="zone_id" value={current("zone_id")} onChange={patch} required>
                    <option value="">Select zone</option>
                    {asRows(data.zones).map((z) => (
                      <option key={z.zone_id} value={z.zone_id}>
                        {z.zone_name}
                      </option>
                    ))}
                  </Field>
                )}
                <div className={s.formEnd}>
                  <Submit busy={busy}>Create admin</Submit>
                </div>
              </form>
            </Panel>
          )}
          <Panel title="Administrators">
            <Table
              rows={data.admins}
              actions={
                superAdmin
                  ? (r) =>
                      r.role === "Zone Admin" ? (
                        <select
                          className={`${s.select} ${s.selectSmall}`}
                          aria-label={`Move zone for ${r.username || r.admin_id}`}
                          defaultValue=""
                          disabled={busy}
                          onChange={(e) => {
                            if (e.target.value)
                              action(() => adminApi.assignZone(r.admin_id, e.target.value), `Move ${r.username || r.admin_id} to the selected zone?`);
                          }}
                        >
                          <option value="">Move to zone…</option>
                          {asRows(data.zones).map((z) => (
                            <option key={z.zone_id} value={z.zone_id}>
                              {z.zone_name}
                            </option>
                          ))}
                        </select>
                      ) : null
                  : undefined
              }
            />
          </Panel>
          <Panel title="Customers">
            <Table
              rows={data.customers}
              actions={(r) => (
                <Action
                  busy={busy}
                  danger
                  text="Blacklist"
                  onClick={() => {
                    const reason = window.prompt(`Reason to blacklist ${r.customer_name || r.name || r.username || r.customer_id}:`);
                    if (reason?.trim())
                      action(
                        () => adminApi.blacklist(r.customer_id, reason.trim()),
                        "Blacklisting can cancel eligible orders and remove unused vouchers. Continue?",
                      );
                  }}
                />
              )}
            />
          </Panel>
          <Panel title="Active blacklists">
            <Table
              rows={data.blacklisted}
              actions={(r) =>
                r.can_lift === true || r.can_lift === 1 || Number(r.admin_id) === Number(me.user_id) ? (
                  <Action busy={busy} text="Lift blacklist" onClick={() => action(() => adminApi.lift(r.customer_id), "Restore access to this customer?")} />
                ) : (
                  <span className={s.muted}>Set by another admin</span>
                )
              }
              emptyText="No blacklisted customers"
            />
          </Panel>
          <Panel title="Issue a voucher">
            <form
              className={s.adminForm}
              onSubmit={(e) =>
                submit(e, () => {
                  const amount = Number(current("amount"));
                  if (!(amount > 0) || (current("is_percentage", "0") === "1" && amount > 100))
                    return Promise.resolve({ ok: false, message: "Enter a valid positive discount (percentage at most 100)." });
                  if (current("expiry_date") < todayISO()) return Promise.resolve({ ok: false, message: "Expiry date cannot be in the past." });
                  return adminApi.issueVoucher({
                    customer_id: Number(current("customer_id")),
                    promo_code: current("promo_code").trim(),
                    is_percentage: current("is_percentage", "0") === "1",
                    amount,
                    expiry_date: current("expiry_date"),
                  });
                })
              }
            >
              <Field label="Customer" name="customer_id" value={current("customer_id")} onChange={patch} required>
                <option value="">Select customer</option>
                {asRows(data.customers).map((c) => (
                  <option value={c.customer_id} key={c.customer_id}>
                    {c.customer_name || c.name || c.username || `Customer ${c.customer_id}`}
                  </option>
                ))}
              </Field>
              <Field label="Promo code" name="promo_code" value={current("promo_code")} onChange={patch} required maxLength={30} />
              <Field label="Discount type" name="is_percentage" value={current("is_percentage", "0")} onChange={patch}>
                <option value="0">Fixed amount (EGP)</option>
                <option value="1">Percentage (%)</option>
              </Field>
              <Field label="Amount" name="amount" type="number" min="0.01" step="0.01" value={current("amount")} onChange={patch} required />
              <Field label="Expires" name="expiry_date" type="date" min={todayISO()} value={current("expiry_date")} onChange={patch} required />
              <div className={s.formEnd}>
                <Submit busy={busy}>Issue voucher</Submit>
              </div>
            </form>
          </Panel>
          <Panel title="Active vouchers">
            <Table rows={data.vouchers} />
          </Panel>
        </>
      )}

      {!loading && section === "zones" && (
        <>
          {superAdmin && (
            <Panel title="Create a zone">
              <form
                className={s.inlineForm}
                onSubmit={(e) =>
                  submit(e, () => adminApi.createZone({ zone_name: current("zone_name").trim(), delivery_fee: Number(current("delivery_fee")) }))
                }
              >
                <Field label="Zone name" name="zone_name" value={current("zone_name")} onChange={patch} required />
                <Field label="Delivery fee (EGP)" name="delivery_fee" type="number" min="0" value={current("delivery_fee")} onChange={patch} required />
                <Submit busy={busy}>Create zone</Submit>
              </form>
            </Panel>
          )}
          <Panel title="Delivery zones">
            <Table
              rows={data.zones}
              actions={
                superAdmin
                  ? (r) => (
                      <Action
                        busy={busy}
                        text="Change fee"
                        onClick={() => {
                          const fee = window.prompt(`New delivery fee for ${r.zone_name} (EGP):`, String(r.delivery_fee));
                          if (fee !== null && fee.trim() !== "") {
                            if (!Number.isFinite(Number(fee)) || Number(fee) < 0) setNotice({ ok: false, message: "Fee must be 0 or greater." });
                            else action(() => adminApi.zoneFee(r.zone_id, Number(fee)), "Save new delivery fee?");
                          }
                        }}
                      />
                    )
                  : undefined
              }
            />
          </Panel>
          <Panel title="Zone comparison">
            <form
              className={s.inlineForm}
              onSubmit={(e) => {
                e.preventDefault();
                if (period.from > period.to) {
                  setNotice({ ok: false, message: "From date must not be after To date." });
                  return;
                }
                reload();
              }}
            >
              <Field label="Zone" name="chosenZone" value={chosenZone} onChange={(e) => setChosenZone(e.target.value)}>
                <option value="">All zones</option>
                {asRows(data.zones).map((z) => (
                  <option value={z.zone_id} key={z.zone_id}>
                    {z.zone_name}
                  </option>
                ))}
              </Field>
              <Field label="From" name="from" value={period.from} onChange={(e) => setPeriod((v) => ({ ...v, from: e.target.value }))} type="date" />
              <Field label="To" name="to" value={period.to} onChange={(e) => setPeriod((v) => ({ ...v, to: e.target.value }))} type="date" />
              <button type="submit" className={`${s.btn} ${s.btnSecondary}`}>
                Compare
              </button>
            </form>
            <h3 className={s.subTitle}>Businesses per zone</h3>
            <Table rows={data.compare?.businesses_per_zone} />
            <h3 className={s.subTitle}>Delivery performance</h3>
            <Table rows={data.compare?.delivery_performance} />
            {data.compare?.zone_report && (
              <>
                <h3 className={s.subTitle}>
                  Selected zone, {period.from} to {period.to}
                </h3>
                <Table rows={[data.compare.zone_report]} />
              </>
            )}
          </Panel>
        </>
      )}

      {!loading && section === "insights" && (
        <>
          <Panel title="Daily revenue">
            <DateFilters range={period} setRange={setPeriod} showDate onApply={reload} />
            <Table rows={data.revenue} emptyText="No revenue recorded for this day" />
          </Panel>
          <Panel title="Rider performance">
            <DateFilters
              range={period}
              setRange={setPeriod}
              onApply={() => {
                if (period.from > period.to) setNotice({ ok: false, message: "From must be before To." });
                else reload();
              }}
            />
            <h3 className={s.subTitle}>Top riders</h3>
            <Table rows={data.riders?.top_riders} />
            <h3 className={s.subTitle}>All riders</h3>
            <Table rows={data.riders?.rider_performance} />
          </Panel>
          <Panel title="Top-selling products">
            <Table rows={data.market?.top_selling_products} />
          </Panel>
          <Panel title="Business ratings">
            <Table rows={data.market?.business_ratings} />
          </Panel>
        </>
      )}
    </>
  );
}
