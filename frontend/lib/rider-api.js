import { apiFetch } from "@/lib/api";

export function getMe() {
  return apiFetch("/auth/me");
}

export function loginRider(username, password) {
  return apiFetch("/auth/rider/login", {
    method: "POST",
    body: { username, password },
  });
}

export function logoutRider() {
  return apiFetch("/auth/logout", { method: "POST" });
}

export function registerRider(body) {
  return apiFetch("/auth/rider/register", { method: "POST", body });
}

export function getZones() {
  return apiFetch("/zones");
}

export function getRiderProfile() {
  return apiFetch("/rider/me");
}

export function setRiderAvailability(isAvailable) {
  return apiFetch("/rider/availability", {
    method: "POST",
    body: { is_available: isAvailable },
  });
}

export function getActiveDeliveries() {
  return apiFetch("/rider/deliveries");
}

export function markPickedUp(deliveryId) {
  return apiFetch(`/rider/deliveries/${deliveryId}/pickup`, { method: "POST" });
}

export function markDelivered(deliveryId) {
  return apiFetch(`/rider/deliveries/${deliveryId}/deliver`, { method: "POST" });
}

export function getRiderEarnings(from, to) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const query = params.toString();
  return apiFetch(`/rider/earnings${query ? `?${query}` : ""}`);
}

export function getRiderRating() {
  return apiFetch("/rider/rating");
}

export function getRiderHistory(from, to) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const query = params.toString();
  return apiFetch(`/rider/history${query ? `?${query}` : ""}`);
}
