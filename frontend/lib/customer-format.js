import { formatDate, formatEGP } from "@/lib/format";

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

function parse(value) {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value) {
  const date = parse(value);
  return date ? dateTimeFormat.format(date) : "—";
}

export function formatTime(value) {
  const date = parse(value);
  return date ? timeFormat.format(date) : "—";
}

// "in 25 min", "about now", "12 min late"
export function relativeArrival(value, now = new Date()) {
  const date = parse(value);
  if (!date) return null;
  const minutes = Math.round((date.getTime() - now.getTime()) / 60000);
  if (minutes > 1) return `in about ${minutes} min`;
  if (minutes >= -1) return "any minute now";
  if (minutes >= -120) return `${-minutes} min later than expected`;
  return "much later than expected";
}

export function cardLabel(card) {
  if (!card) return "";
  return `•••• ${card.last_four_digits} · ${card.card_holder_name}`;
}

export function voucherValue(voucher) {
  if (!voucher) return "";
  return voucher.is_percentage
    ? `${Number(voucher.amount)}% off`
    : `${formatEGP(voucher.amount)} off`;
}

export function voucherLabel(voucher) {
  if (!voucher) return "";
  return `${voucher.promo_code} — ${voucherValue(voucher)}, until ${formatDate(
    voucher.expiry_date,
  )}`;
}

export const SUBORDER_STEPS = ["Placed", "Assigned", "Picked Up", "Delivered"];

export const ON_THE_WAY = ["Placed", "Assigned", "Picked Up"];

export function orderTone(status) {
  switch (status) {
    case "Delivered":
      return "active";
    case "Cancelled":
      return "rejected";
    case "Placed":
    case "In Progress":
    case "Assigned":
    case "Picked Up":
      return "pending";
    default:
      return "neutral";
  }
}

export function stepIndex(status) {
  return SUBORDER_STEPS.indexOf(status);
}

// An order can be cancelled while nothing in it was picked up or delivered.
export function canCancel(order) {
  if (!order || order.status === "Cancelled" || order.status === "Delivered") return false;
  return !(order.suborders || []).some(
    (sub) => sub.status === "Picked Up" || sub.status === "Delivered",
  );
}

export function refundAmount(order) {
  return Math.max(
    0,
    Number(order?.total_amount || 0) - Number(order?.refunded_amount || 0),
  );
}
