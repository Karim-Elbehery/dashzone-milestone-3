const moneyFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormat = new Intl.NumberFormat("en-US");

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatEGP(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "EGP 0.00";
  return `EGP ${moneyFormat.format(number)}`;
}

export function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0";
  return numberFormat.format(number);
}

export function formatRating(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return number.toFixed(1);
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormat.format(date);
}

export function formatPeriod(from, to) {
  if (!from || !to) return "the selected period";
  return `${formatDate(from)} – ${formatDate(to)}`;
}

export function toInputTime(value) {
  if (!value) return "";
  const parts = String(value).split(":");
  if (parts.length < 2) return "";
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
}

export function formatHours(opening, closing) {
  const open = toInputTime(opening);
  const close = toInputTime(closing);
  if (!open || !close) return "—";
  if (open === "00:00" && close === "00:00") return "Open 24 hours";
  const nextDay = close < open;
  return `${open} – ${close}${nextDay ? " (next day)" : ""}`;
}

export function safeWebsiteUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

export function websiteLabel(value) {
  return String(value || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");
}

export function statusTone(status) {
  switch (status) {
    case "Active":
      return "active";
    case "Pending":
      return "pending";
    case "Suspended":
      return "suspended";
    case "Rejected":
      return "rejected";
    default:
      return "neutral";
  }
}

export function statusLabel(status) {
  if (!status) return "Unknown";
  return status;
}

export function pluralize(count, singular, plural) {
  return Number(count) === 1 ? singular : plural;
}

export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function daysAgoISO(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toISODate(date);
}

export function isFutureDate(value) {
  if (!value) return false;
  return String(value).slice(0, 10) > todayISO();
}
