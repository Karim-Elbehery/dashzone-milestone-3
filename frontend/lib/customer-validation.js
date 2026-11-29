import { todayISO } from "@/lib/format";

export const CARD_PATTERN = /^\d{16}$/;

function required(value) {
  return String(value ?? "").trim().length > 0;
}

function tooLong(value, limit) {
  return String(value ?? "").trim().length > limit;
}

export function digitsOnly(value) {
  return String(value ?? "").replace(/\D/g, "");
}

// 1234 5678 9012 3456 while typing; only the digits are sent.
export function groupCardNumber(value) {
  return digitsOnly(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

// A card expires at the end of its month, so "2027-05" becomes 2027-05-31.
export function monthToLastDay(month) {
  if (!/^\d{4}-\d{2}$/.test(String(month || ""))) return null;
  const [year, mon] = month.split("-").map(Number);
  const last = new Date(year, mon, 0).getDate();
  return `${month}-${String(last).padStart(2, "0")}`;
}

export function validateAddress(form) {
  const errors = {};
  if (!required(form.description))
    errors.description = "Describe the address, for example Street 9, Building 12.";
  else if (tooLong(form.description, 150))
    errors.description = "Use 150 characters or fewer.";
  if (!required(form.zone_id)) errors.zone_id = "Choose the zone this address is in.";
  return errors;
}

export function validateCard(form) {
  const errors = {};
  const number = digitsOnly(form.card_no);
  if (!number) errors.card_no = "Enter the card number.";
  else if (!CARD_PATTERN.test(number))
    errors.card_no = "A card number has exactly 16 digits.";

  if (!required(form.card_holder_name))
    errors.card_holder_name = "Enter the name on the card.";
  else if (tooLong(form.card_holder_name, 100))
    errors.card_holder_name = "Use 100 characters or fewer.";

  const expiry = monthToLastDay(form.expiry_month);
  if (!expiry) errors.expiry_month = "Choose the expiry month.";
  else if (expiry < todayISO())
    errors.expiry_month = "This card has already expired.";

  return errors;
}

export function validateQuantity(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "Enter a quantity.";
  if (!/^\d+$/.test(raw)) return "Enter a whole number.";
  const number = Number(raw);
  if (number < 1) return "The quantity must be at least 1.";
  if (number > 10) return "You can order at most 10 of one product.";
  return null;
}

export function validateFeedback(form) {
  const errors = {};
  if (!required(form.headline)) errors.headline = "Give your feedback a short headline.";
  else if (tooLong(form.headline, 100)) errors.headline = "Use 100 characters or fewer.";
  if (tooLong(form.description, 500)) errors.description = "Use 500 characters or fewer.";
  const rating = Number(form.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    errors.rating = "Choose a rating from 1 to 5 stars.";
  return errors;
}
