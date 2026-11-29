import { isFutureDate } from "@/lib/format";

export const PHONE_PATTERN = /^\d{11}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function required(value) {
  return String(value ?? "").trim().length > 0;
}

function maxLength(value, limit) {
  return String(value ?? "").trim().length <= limit;
}

export function validatePartnerRegistration(form) {
  const errors = {};

  if (!required(form.first_name)) errors.first_name = "Enter your first name.";
  else if (!maxLength(form.first_name, 30))
    errors.first_name = "Use 30 characters or fewer.";

  if (required(form.middle_name) && !maxLength(form.middle_name, 30))
    errors.middle_name = "Use 30 characters or fewer.";

  if (!required(form.last_name)) errors.last_name = "Enter your last name.";
  else if (!maxLength(form.last_name, 30))
    errors.last_name = "Use 30 characters or fewer.";

  if (!required(form.username)) errors.username = "Choose a username.";
  else if (!maxLength(form.username, 30))
    errors.username = "Use 30 characters or fewer.";

  if (!form.password) errors.password = "Choose a password.";
  else if (String(form.password).length > 30)
    errors.password = "Use 30 characters or fewer.";

  if (!required(form.email)) errors.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(String(form.email).trim()))
    errors.email = "Enter a valid email address, like name@example.com.";
  else if (!maxLength(form.email, 100))
    errors.email = "Use 100 characters or fewer.";

  if (!required(form.phone)) errors.phone = "Enter your phone number.";
  else if (!PHONE_PATTERN.test(String(form.phone).trim()))
    errors.phone = "Enter an 11-digit phone number, for example 01012345678.";

  if (form.dob && isFutureDate(form.dob))
    errors.dob = "The date of birth cannot be in the future.";

  return errors;
}

export function validateBusinessRegistration(form) {
  const errors = {};

  if (!required(form.name)) errors.name = "Enter your business name.";
  else if (!maxLength(form.name, 100))
    errors.name = "Use 100 characters or fewer.";

  if (required(form.description) && !maxLength(form.description, 255))
    errors.description = "Use 255 characters or fewer.";

  if (required(form.website) && !maxLength(form.website, 255))
    errors.website = "Use 255 characters or fewer.";

  if (!required(form.zone_id)) errors.zone_id = "Choose the zone you deliver in.";

  if (!TIME_PATTERN.test(String(form.opening_hour || "")))
    errors.opening_hour = "Choose an opening hour.";

  if (!TIME_PATTERN.test(String(form.closing_hour || "")))
    errors.closing_hour = "Choose a closing hour.";

  const delivery = String(form.expected_delivery_time ?? "").trim();
  if (!delivery) {
    errors.expected_delivery_time = "Enter the delivery time in minutes.";
  } else if (!/^\d+$/.test(delivery) || Number(delivery) <= 0) {
    errors.expected_delivery_time =
      "Enter a whole number of minutes greater than zero.";
  }

  if (required(form.phone) && !PHONE_PATTERN.test(String(form.phone).trim()))
    errors.phone = "Enter an 11-digit phone number, for example 01012345678.";

  if (!form.business_type) {
    errors.business_type = "Choose Restaurant or Pharmacy.";
  } else if (form.business_type === "Restaurant") {
    if (!required(form.cuisine_type))
      errors.cuisine_type = "Enter the cuisine type, for example Egyptian.";
    if (!required(form.food_category))
      errors.food_category = "Enter the food category, for example Fast Food.";
  } else if (form.business_type === "Pharmacy") {
    if (!required(form.pharmacy_type))
      errors.pharmacy_type = "Enter the pharmacy type, for example Retail.";
  }

  return errors;
}

export function validateBusinessUpdate(form) {
  const errors = {};

  if (!TIME_PATTERN.test(String(form.opening_hour || "")))
    errors.opening_hour = "Choose an opening hour.";

  if (!TIME_PATTERN.test(String(form.closing_hour || "")))
    errors.closing_hour = "Choose a closing hour.";

  if (required(form.website) && !maxLength(form.website, 255))
    errors.website = "Use 255 characters or fewer.";

  if (required(form.phone) && !PHONE_PATTERN.test(String(form.phone).trim()))
    errors.phone = "Enter an 11-digit phone number, for example 01012345678.";

  return errors;
}

export function validateProduct(form, currentDiscount = 0) {
  const errors = {};

  if (!required(form.name)) errors.name = "Enter the product name.";
  else if (!maxLength(form.name, 100))
    errors.name = "Use 100 characters or fewer.";

  if (required(form.description) && !maxLength(form.description, 255))
    errors.description = "Use 255 characters or fewer.";

  if (!required(form.category)) errors.category = "Enter a category.";
  else if (!maxLength(form.category, 50))
    errors.category = "Use 50 characters or fewer.";

  const price = String(form.price ?? "").trim();
  if (!price) {
    errors.price = "Enter a price.";
  } else if (!MONEY_PATTERN.test(price) || Number(price) <= 0) {
    errors.price = "Enter a price greater than zero, with at most two decimals.";
  } else if (Number(currentDiscount) > 0 && Number(price) < 2 * Number(currentDiscount)) {
    errors.price = `The current discount is EGP ${Number(currentDiscount).toFixed(
      2,
    )}, so the price must be at least EGP ${(2 * Number(currentDiscount)).toFixed(
      2,
    )}. Remove or lower the discount first.`;
  }

  return errors;
}

export function validatePromotion(amount, price) {
  const raw = String(amount ?? "").trim();
  const maximum = Number(price) / 2;

  if (!raw) return "Enter a discount amount, or 0 to remove it.";
  if (!MONEY_PATTERN.test(raw))
    return "Enter an amount with at most two decimals.";
  if (Number(raw) > maximum)
    return `The discount cannot be more than half of the price (EGP ${maximum.toFixed(
      2,
    )}).`;
  return null;
}

export function validateDateRange(from, to) {
  if (!from) return "Choose a start date.";
  if (!to) return "Choose an end date.";
  if (from > to) return "The start date must be on or before the end date.";
  return null;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
