import { EMAIL_PATTERN, PHONE_PATTERN } from "@/lib/validation";
import { isFutureDate } from "@/lib/format";

function required(value) {
  return String(value ?? "").trim().length > 0;
}

function maxLength(value, limit) {
  return String(value ?? "").trim().length <= limit;
}

export function validateRiderRegistration(form) {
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

  if (!required(form.vehicle_type))
    errors.vehicle_type = "Enter your vehicle type.";
  else if (!maxLength(form.vehicle_type, 30))
    errors.vehicle_type = "Use 30 characters or fewer.";

  if (!required(form.plate_no)) errors.plate_no = "Enter your plate number.";
  else if (!maxLength(form.plate_no, 15))
    errors.plate_no = "Use 15 characters or fewer.";

  if (!required(form.license_no))
    errors.license_no = "Enter your licence number.";
  else if (!maxLength(form.license_no, 20))
    errors.license_no = "Use 20 characters or fewer.";

  if (!required(form.zone_id)) errors.zone_id = "Choose your working zone.";

  return errors;
}
