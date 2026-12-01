"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminGuard";
import Icon from "@/components/partner/Icon";
import { adminApi } from "@/lib/admin-api";
import { daysAgoISO, formatEGP, formatNumber, todayISO } from "@/lib/format";
import s from "@/app/admin/admin.module.css";

const sections = {
  dashboard: ["Platform overview", "Monitor today's operations and investigate mismatched orders."],
  businesses: ["Business moderation", "Review applications and manage the business lifecycle."],
  governance: ["People & governance", "Manage admins, customers, blacklists and vouchers."],
  zones: ["Zones & coverage", "Set delivery fees and compare service performance across zones."],
  insights: ["Platform insights", "Revenue, rider rankings and customer sentiment."],
};
const money = (value) => value == null ? "—" : formatEGP(value);
const number = (value) => value == null ? "—" : formatNumber(value);
const label = (key) => key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
const empty = (value) => value == null || value === "" ? "—" : String(value);
const asRows = (value) => Array.isArray(value) ? value : [];
const TONE = { Active: "ok", Delivered: "ok", Approved: "ok", Pending: "warn", Assigned: "warn", "Picked Up": "info", Preparing: "info", Suspended: "danger", Rejected: "danger", Cancelled: "danger", Blacklisted: "danger" };

function Table({ rows, columns, actions, emptyText = "Nothing to show." }) {
  const data = asRows(rows);
  if (!data.length) return <div className={s.empty}><Icon name="layers" size={18} /><span>{emptyText}</span></div>;
  const cols = columns || Object.keys(data[0]).filter(k => !/password|card_no/i.test(k));
  return <div className={s.tableScroll}><table className={s.table}><thead><tr>{cols.map(c => <th key={c} className={typeof data[0][c] === "number" ? s.num : undefined}>{label(c)}</th>)}{actions && <th>Actions</th>}</tr></thead><tbody>{data.map((row, i) => <tr key={row.id || row.business_id || row.customer_id || row.zone_id || row.rider_id || row.admin_id || i}>{cols.map(c => <td key={c} className={typeof row[c] === "number" ? s.num : undefined}>{typeof row[c] === "boolean" ? <span className={s.pill} data-tone={row[c] ? "ok" : "muted"}>{row[c] ? "Yes" : "No"}</span> : /(^|_)status$/.test(c) && row[c] ? <span className={s.pill} data-tone={TONE[row[c]] || "muted"}>{row[c]}</span> : empty(row[c])}</td>)}{actions && <td className={s.actions}>{actions(row)}</td>}</tr>)}</tbody></table></div>;
}
function Panel({ title, children, note }) { return <section className={s.panel}><div className={s.panelHead}><h2>{title}</h2>{note && <span className={s.muted}>{note}</span>}</div>{children}</section>; }
function Field({ label: caption, name, value, onChange, type = "text", required = false, min, maxLength, children }) {
  return <label className={s.field}>{caption}{children ? <select name={name} value={value ?? ""} onChange={onChange} required={required}>{children}</select> : <input name={name} type={type} value={value ?? ""} onChange={onChange} required={required} min={min} maxLength={maxLength} />}</label>;
}
function Alert({ notice, clear }) { return notice ? <div role={notice.ok ? "status" : "alert"} className={`${s.notice} ${notice.ok ? s.noticeOk : s.noticeError}`}><Icon name={notice.ok ? "checkCircle" : "alert"} size={18} /><span>{notice.message}</span><button type="button" aria-label="Dismiss message" onClick={clear}><Icon name="close" size={16} /></button></div> : null; }
function Action({ text, onClick, busy, danger = false }) { return <button type="button" disabled={busy} className={danger ? s.dangerButton : s.outline} onClick={onClick}>{text}</button>; }
function Stat({ title, value, detail, icon = "pulse" }) { return <div className={s.stat}><i aria-hidden="true"><Icon name={icon} size={17} /></i><span>{title}</span><strong>{value ?? "—"}</strong>{detail && <small>{detail}</small>}</div>; }
function DateFilters({ range, setRange, onApply, showDate = false }) {
  return <form className={s.inlineForm} onSubmit={e => { e.preventDefault(); onApply(); }}>
    {showDate ? <Field label="Report day" name="date" type="date" value={range.date} onChange={e => setRange(v => ({ ...v, date: e.target.value }))} /> : <><Field label="From" name="from" type="date" value={range.from} onChange={e => setRange(v => ({ ...v, from: e.target.value }))}/><Field label="To" name="to" type="date" value={range.to} onChange={e => setRange(v => ({ ...v, to: e.target.value }))}/></>}
    <button type="submit" className={s.primary}>Update report</button>
  </form>;
}
const initialPeriod = () => ({ from: daysAgoISO(30), to: todayISO(), date: todayISO() });

export default function AdminWorkspace({ section }) {
  const { me, superAdmin } = useAdmin();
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
  useEffect(() => { query.current = { filters, period, chosenZone }; });

  useEffect(() => {
    let cancelled = false;
    const { filters: f, period: p, chosenZone: zone } = query.current;
    let calls;
    switch(section) {
      case "dashboard": calls = { dashboard: adminApi.dashboard(), profile: adminApi.profile() }; break;
      case "businesses": calls = { pending: adminApi.pending(), businesses: adminApi.businesses(f), suspended: adminApi.suspended() }; break;
      case "governance": calls = { admins: adminApi.admins(), customers: adminApi.customers(), blacklisted: adminApi.blacklisted(), vouchers: adminApi.vouchers(), zones: adminApi.zones() }; break;
      case "zones": calls = { zones: adminApi.zones(), compare: adminApi.compare({ zone_id: zone, from: p.from, to: p.to }) }; break;
      case "insights": calls = { revenue: adminApi.revenue(p.date), riders: adminApi.riders({ from: p.from, to: p.to }), market: adminApi.market() }; break;
      default: calls = {};
    }
    const keys = Object.keys(calls);
    Promise.all(Object.values(calls)).then(results => {
      if (cancelled) return;
      const next = {}; const failures = [];
      results.forEach((result, i) => { if(result.ok) next[keys[i]] = result.data; else failures.push(result.message || `Could not load ${keys[i]}`); });
      setData(next); setLoading(false);
      if (failures.length) setNotice({ ok: false, message: failures.join(" ") });
    });
    return () => { cancelled = true; };
  }, [section, refresh]); // filters/date updates call reload explicitly
  const reload = () => { setLoading(true); setRefresh(n => n + 1); };
  const patch = (event) => {
    const { name, value, type, checked } = event.target;
    setForm(current => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };
  const current = (name, fallback = "") => form[name] ?? fallback;
  async function action(fn, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true); setNotice(null);
    const result = await fn(); setBusy(false);
    setNotice({ ok: result.ok, message: result.message || (result.ok ? "Saved." : "Could not save.") });
    if (result.ok) { setForm({}); reload(); }
  }
  function submit(event, fn) { event.preventDefault(); action(fn); }
  const [title, description] = sections[section] || sections.dashboard;
  return <>
    <div className={s.heading}><div><p className={s.eyebrow}>Admin workspace · {me.profile?.role || "Admin"}</p><h1>{title}</h1><p className={s.muted}>{description}</p></div><button type="button" className={s.outline} onClick={reload} disabled={loading}><Icon name="refresh" size={16} />Refresh</button></div>
    <Alert notice={notice} clear={() => setNotice(null)} />
    {loading && <div className={s.loading} role="status" aria-label="Loading live data"><span /><span /><span /><span /><span className={s.loadingWide} /></div>}

    {!loading && section === "dashboard" && <>
      <div className={s.stats}>
        <Stat icon="store" title="Active businesses" value={number(data.dashboard?.health?.active_businesses)} />
        <Stat icon="bike" title="Available riders" value={number(data.dashboard?.health?.available_riders)} />
        <Stat icon="bag" title="Orders today" value={number(data.dashboard?.health?.orders_today)} />
        <Stat icon="clock" title="Avg. delivery minutes" value={data.dashboard?.health?.avg_delivery_time_today ?? "—"}/>
        <Stat icon="star" title="Low ratings today" value={number(data.dashboard?.health?.low_ratings_today)} />
      </div>
      <Panel title="Order reconciliation" note="Important · read-only">
        {asRows(data.dashboard?.mismatched_orders).length > 0 && <p className={s.warning}><Icon name="alert" size={17} />Attention required: some orders have missing payments or inconsistent totals.</p>}
        <Table rows={data.dashboard?.mismatched_orders} columns={["order_id", "expected_total", "order_total", "payment_amount"]} emptyText="No mismatched orders were reported." />
      </Panel>
      <Panel title="Your account"><div className={s.account}><span className={s.accountAvatar} aria-hidden="true">{(me.name || "A").split(" ").map(w => w[0]).slice(0, 2).join("")}</span><div><p><strong>{me.name}</strong> · {me.profile?.role || "Admin"}</p><p className={s.muted}>{me.profile?.zone_name || "Platform-wide administration"}</p></div></div></Panel>
      <div className={s.quickLinks}>{[{ href: "/admin/businesses", title: "Moderate businesses", text: "Approve, suspend or reinstate", icon: "store" }, { href: "/admin/governance", title: "Manage people", text: "Admins, customers and vouchers", icon: "users" }, { href: "/admin/zones", title: "Compare zones", text: "Fees and delivery speed", icon: "map" }, { href: "/admin/insights", title: "Read insights", text: "Revenue, riders and ratings", icon: "trend" }].map(x => <Link key={x.href} href={x.href} className={s.linkCard}><i aria-hidden="true"><Icon name={x.icon} size={18} /></i><b>{x.title}</b><small>{x.text}</small><span aria-hidden="true"><Icon name="arrow" size={16} /></span></Link>)}</div>
    </>}

    {!loading && section === "businesses" && <>
      <Panel title="Awaiting approval" note={`${asRows(data.pending).length} applications`}>
        <Table rows={data.pending} actions={r => <><Action busy={busy} text="Approve" onClick={() => action(() => adminApi.approve(r.business_id), `Approve ${r.business_name || r.name}?`)} /><Action busy={busy} danger text="Reject" onClick={() => action(() => adminApi.reject(r.business_id), `Reject ${r.business_name || r.name}?`)} /></>} emptyText="No businesses currently awaiting approval." />
      </Panel>
      <Panel title="Business directory">
        <form className={s.inlineForm} onSubmit={e => { e.preventDefault(); reload(); }}><Field label="Status" name="status" value={filters.status} onChange={e => setFilters(v => ({ ...v, status: e.target.value }))}><option value="">All statuses</option>{["Pending", "Active", "Suspended", "Rejected"].map(v => <option key={v}>{v}</option>)}</Field><Field label="Type" name="type" value={filters.type} onChange={e => setFilters(v => ({ ...v, type: e.target.value }))}><option value="">All types</option><option>Restaurant</option><option>Pharmacy</option></Field><button className={s.primary}>Apply filters</button></form>
        <Table rows={data.businesses} actions={superAdmin ? r => r.status === "Active" ? <Action busy={busy} danger text="Suspend" onClick={() => { const reason = window.prompt(`Why suspend ${r.business_name || r.name}?`); if(reason?.trim()) action(() => adminApi.suspend(r.business_id, reason.trim()), "Suspending stops this business from trading and may cancel outstanding suborders. Continue?"); }}/> : r.status === "Suspended" ? <Action busy={busy} text="Reinstate" onClick={() => action(() => adminApi.reinstate(r.business_id), "Reinstate this business?")}/> : null : undefined} />
      </Panel>
      <Panel title="Suspended businesses"><Table rows={data.suspended} emptyText="No suspended businesses." /></Panel>
    </>}

    {!loading && section === "governance" && <>
      {superAdmin && <Panel title="Create a new admin"><form className={s.formGrid} onSubmit={e => submit(e, () => {
        if(!/^\d{11}$/.test(current("phone"))) return Promise.resolve({ok:false,message:"Phone must have exactly 11 digits."});
        if(!current("email").includes("@")) return Promise.resolve({ok:false,message:"Enter a valid email."});
        if(current("role", "Zone Admin") === "Zone Admin" && !current("zone_id")) return Promise.resolve({ok:false,message:"Choose a zone."});
        return adminApi.createAdmin({ first_name: current("first_name").trim(), middle_name: current("middle_name") || null, last_name: current("last_name").trim(), username: current("username").trim(), password: current("password"), email: current("email").trim(), phone: current("phone"), dob: current("dob") || null, role: current("role", "Zone Admin"), zone_id: current("role", "Zone Admin") === "Super Admin" ? null : Number(current("zone_id")) });
      })}>
        {["first_name","last_name","username","email","phone","password"].map(k => <Field key={k} name={k} label={label(k)} type={k === "password" ? "password" : k === "email" ? "email" : "text"} value={current(k)} onChange={patch} required />)}
        <Field label="Middle name (optional)" name="middle_name" value={current("middle_name")} onChange={patch}/><Field label="Date of birth (optional)" name="dob" type="date" value={current("dob")} onChange={patch}/>
        <Field label="Role" name="role" value={current("role", "Zone Admin")} onChange={patch}><option>Zone Admin</option><option>Super Admin</option></Field>
        {current("role", "Zone Admin") === "Zone Admin" && <Field label="Zone" name="zone_id" value={current("zone_id")} onChange={patch} required><option value="">Select zone</option>{asRows(data.zones).map(z => <option key={z.zone_id} value={z.zone_id}>{z.zone_name}</option>)}</Field>}
        <button className={s.primary} disabled={busy}>Create admin</button>
      </form></Panel>}
      <Panel title="Administrators"><Table rows={data.admins} actions={superAdmin ? r => r.role === "Zone Admin" ? <select aria-label={`Move zone for ${r.username || r.admin_id}`} defaultValue="" disabled={busy} onChange={e => { if(e.target.value) action(() => adminApi.assignZone(r.admin_id, e.target.value), `Move ${r.username || r.admin_id} to the selected zone?`); }}><option value="">Move to zone…</option>{asRows(data.zones).map(z => <option key={z.zone_id} value={z.zone_id}>{z.zone_name}</option>)}</select> : null : undefined}/></Panel>
      <Panel title="Customers"><Table rows={data.customers} actions={r => <Action busy={busy} danger text="Blacklist" onClick={() => { const reason = window.prompt(`Reason to blacklist ${r.customer_name || r.name || r.username || r.customer_id}:`); if(reason?.trim()) action(() => adminApi.blacklist(r.customer_id, reason.trim()), "Blacklisting can cancel eligible orders and remove unused vouchers. Continue?"); }} />}/></Panel>
      <Panel title="Active blacklists"><Table rows={data.blacklisted} actions={r => (r.can_lift === true || r.can_lift === 1 || Number(r.admin_id) === Number(me.user_id)) ? <Action busy={busy} text="Lift blacklist" onClick={() => action(() => adminApi.lift(r.customer_id), "Restore access to this customer?")}/> : <span className={s.muted}>Set by another admin</span>} emptyText="No blacklisted customers." /></Panel>
      <Panel title="Issue voucher"><form className={s.formGrid} onSubmit={e => submit(e, () => {
        const amount = Number(current("amount")); if(!(amount > 0) || (current("is_percentage", "0") === "1" && amount > 100)) return Promise.resolve({ok:false,message:"Enter a valid positive discount (percentage at most 100)."});
        if(current("expiry_date") < todayISO()) return Promise.resolve({ok:false,message:"Expiry date cannot be in the past."});
        return adminApi.issueVoucher({ customer_id: Number(current("customer_id")), promo_code: current("promo_code").trim(), is_percentage: current("is_percentage", "0") === "1", amount, expiry_date: current("expiry_date") });
      })}><Field label="Customer" name="customer_id" value={current("customer_id")} onChange={patch} required><option value="">Select customer</option>{asRows(data.customers).map(c => <option value={c.customer_id} key={c.customer_id}>{c.customer_name || c.name || c.username || `Customer ${c.customer_id}`}</option>)}</Field>
      <Field label="Promo code" name="promo_code" value={current("promo_code")} onChange={patch} required maxLength={30}/>
      <Field label="Discount type" name="is_percentage" value={current("is_percentage", "0")} onChange={patch}><option value="0">Fixed amount (EGP)</option><option value="1">Percentage (%)</option></Field>
      <Field label="Amount" name="amount" type="number" min="0.01" value={current("amount")} onChange={patch} required/>
      <Field label="Expires" name="expiry_date" type="date" min={todayISO()} value={current("expiry_date")} onChange={patch} required/><button disabled={busy} className={s.primary}>Issue voucher</button></form></Panel>
      <Panel title="Active vouchers"><Table rows={data.vouchers} /></Panel>
    </>}

    {!loading && section === "zones" && <>
      {superAdmin && <Panel title="Create zone"><form className={s.inlineForm} onSubmit={e => submit(e, () => adminApi.createZone({ zone_name: current("zone_name").trim(), delivery_fee: Number(current("delivery_fee")) }))}><Field label="Zone name" name="zone_name" value={current("zone_name")} onChange={patch} required/><Field label="Delivery fee (EGP)" name="delivery_fee" type="number" min="0" value={current("delivery_fee")} onChange={patch} required/><button disabled={busy} className={s.primary}>Create zone</button></form></Panel>}
      <Panel title="Delivery zones"><Table rows={data.zones} actions={superAdmin ? r => <Action busy={busy} text="Change fee" onClick={() => { const fee = window.prompt(`New delivery fee for ${r.zone_name} (EGP):`, String(r.delivery_fee)); if(fee !== null && fee.trim() !== "") { if(!Number.isFinite(Number(fee)) || Number(fee) < 0) setNotice({ok:false,message:"Fee must be 0 or greater."}); else action(() => adminApi.zoneFee(r.zone_id, Number(fee)), "Save new delivery fee?"); } }}/>: undefined}/></Panel>
      <Panel title="Zone comparison"><form className={s.inlineForm} onSubmit={e => {e.preventDefault(); if(period.from > period.to) {setNotice({ok:false,message:"From date must not be after To date."});return;} reload();}}><Field label="Zone" name="chosenZone" value={chosenZone} onChange={e => setChosenZone(e.target.value)}><option value="">All zones</option>{asRows(data.zones).map(z => <option value={z.zone_id} key={z.zone_id}>{z.zone_name}</option>)}</Field><Field label="From" name="from" value={period.from} onChange={e => setPeriod(v => ({...v, from:e.target.value}))} type="date"/><Field label="To" name="to" value={period.to} onChange={e => setPeriod(v => ({...v, to:e.target.value}))} type="date"/><button className={s.primary}>Compare</button></form>
        <h3>Businesses per zone</h3><Table rows={data.compare?.businesses_per_zone}/><h3>Delivery performance</h3><Table rows={data.compare?.delivery_performance}/>
        {data.compare?.zone_report && <><h3>Selected zone · {period.from} to {period.to}</h3><Table rows={[data.compare.zone_report]}/></>}
      </Panel>
    </>}

    {!loading && section === "insights" && <>
      <Panel title="Daily revenue"><DateFilters range={period} setRange={setPeriod} showDate onApply={reload}/><Table rows={data.revenue} emptyText="No revenue recorded for this day." /></Panel>
      <Panel title="Rider performance"><DateFilters range={period} setRange={setPeriod} onApply={() => { if(period.from > period.to) setNotice({ok:false,message:"From must be before To."}); else reload(); }}/><h3>Top riders</h3><Table rows={data.riders?.top_riders}/><h3>All rider performance</h3><Table rows={data.riders?.rider_performance}/></Panel>
      <Panel title="Market · top selling products"><Table rows={data.market?.top_selling_products}/></Panel>
      <Panel title="Market · business ratings"><Table rows={data.market?.business_ratings}/></Panel>
    </>}
  </>;
}
