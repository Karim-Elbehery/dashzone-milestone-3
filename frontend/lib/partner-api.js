import { apiFetch } from "@/lib/api";

export function getMe() {
  return apiFetch("/auth/me");
}

export function loginPartner(username, password) {
  return apiFetch("/auth/partner/login", {
    method: "POST",
    body: { username, password },
  });
}

export function logoutPartner() {
  return apiFetch("/auth/logout", { method: "POST" });
}

export function registerPartner(body) {
  return apiFetch("/auth/partner/register", { method: "POST", body });
}

export function getZones() {
  return apiFetch("/zones");
}

export function getMyBusiness() {
  return apiFetch("/partner/business");
}

export function registerBusiness(body) {
  return apiFetch("/partner/business", { method: "POST", body });
}

export function updateBusiness(body) {
  return apiFetch("/partner/business/update", { method: "POST", body });
}

export function getMyProducts() {
  return apiFetch("/partner/products");
}

export function createProduct(body) {
  return apiFetch("/partner/products", { method: "POST", body });
}

export function updateProduct(productId, body) {
  return apiFetch(`/partner/products/${productId}`, { method: "POST", body });
}

export function toggleProduct(productId, isAvailable) {
  return apiFetch(`/partner/products/${productId}/toggle`, {
    method: "POST",
    body: { is_available: isAvailable },
  });
}

export function setPromotion(productId, discountAmount) {
  return apiFetch(`/partner/products/${productId}/promotion`, {
    method: "POST",
    body: { discount_amount: discountAmount },
  });
}


export function getPerformance(from, to) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const query = params.toString();
  return apiFetch(`/partner/performance${query ? `?${query}` : ""}`);
}
