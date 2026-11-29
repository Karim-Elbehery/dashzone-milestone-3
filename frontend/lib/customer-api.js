import { apiFetch } from "@/lib/api";

// Every call returns the backend envelope {ok, code, message, data, status}.
// The signed-in customer comes from the session cookie; no customer ID is
// ever sent from the browser.

// ------------------------------------------------------------ account

export function getMe() {
  return apiFetch("/auth/me");
}

export function loginCustomer(username, password) {
  return apiFetch("/auth/customer/login", {
    method: "POST",
    body: { username, password },
  });
}

export function registerCustomer(body) {
  return apiFetch("/auth/customer/register", { method: "POST", body });
}

export function logoutCustomer() {
  return apiFetch("/auth/logout", { method: "POST" });
}

export function getProfile() {
  return apiFetch("/customer/me");
}

export function getZones() {
  return apiFetch("/zones");
}

// ------------------------------------------------------------ addresses

export function getAddresses() {
  return apiFetch("/customer/addresses");
}

export function addAddress(description, zoneId) {
  return apiFetch("/customer/addresses", {
    method: "POST",
    body: { description, zone_id: zoneId },
  });
}

export function updateAddress(addressId, description, zoneId) {
  return apiFetch(`/customer/addresses/${addressId}`, {
    method: "POST",
    body: { action: "Update", description, zone_id: zoneId },
  });
}

export function deleteAddress(addressId) {
  return apiFetch(`/customer/addresses/${addressId}`, {
    method: "POST",
    body: { action: "Delete" },
  });
}

export function activateAddress(addressId) {
  return apiFetch(`/customer/addresses/${addressId}/activate`, {
    method: "POST",
  });
}

// ------------------------------------------------------------ cards

export function getCards() {
  return apiFetch("/customer/cards");
}

export function addCard(body) {
  return apiFetch("/customer/cards", { method: "POST", body });
}

// ------------------------------------------------------------ cart + checkout

export function getCart() {
  return apiFetch("/customer/cart");
}

export function createCart() {
  return apiFetch("/customer/cart", { method: "POST" });
}

export function addToCart(productId, quantity, notes) {
  return apiFetch("/customer/cart/items", {
    method: "POST",
    body: { product_id: productId, quantity, notes: notes || null },
  });
}

export function removeFromCart(productId) {
  return apiFetch(`/customer/cart/items/${productId}/remove`, {
    method: "POST",
  });
}

export function getVouchers() {
  return apiFetch("/customer/vouchers");
}

export function previewCheckout(voucherId) {
  return apiFetch("/customer/checkout/preview", {
    method: "POST",
    body: { voucher_id: voucherId ?? null },
  });
}

export function checkout({ voucherId, paymentMethod, cardId }) {
  return apiFetch("/customer/checkout", {
    method: "POST",
    body: {
      voucher_id: voucherId ?? null,
      payment_method: paymentMethod,
      card_id: paymentMethod === "Card" ? cardId : null,
    },
  });
}

// ------------------------------------------------------------ browsing

export function searchBusinesses(keyword) {
  const params = new URLSearchParams({ keyword });
  return apiFetch(`/customer/businesses/search?${params}`);
}

export function getCategories() {
  return apiFetch("/customer/categories");
}

export function businessesByCategory(category, addressId) {
  const params = new URLSearchParams({
    category,
    address_id: String(addressId),
  });
  return apiFetch(`/customer/businesses/category?${params}`);
}

export function getBusiness(businessId) {
  return apiFetch(`/customer/businesses/${businessId}`);
}

// ------------------------------------------------------------ favorites

export function toggleFavorite(itemId, itemType) {
  return apiFetch("/customer/favorites/toggle", {
    method: "POST",
    body: { item_id: itemId, item_type: itemType },
  });
}

export function getFavoriteProducts() {
  return apiFetch("/customer/favorites");
}

export function getFavoriteBusinesses() {
  return apiFetch("/customer/favorites/businesses");
}

export function getRecommended() {
  return apiFetch("/customer/recommended");
}

// ------------------------------------------------------------ orders

export function getOrders() {
  return apiFetch("/customer/orders");
}

export function cancelOrder(orderId) {
  return apiFetch(`/customer/orders/${orderId}/cancel`, { method: "POST" });
}

export function reorder(orderId, addressId) {
  return apiFetch(`/customer/orders/${orderId}/reorder`, {
    method: "POST",
    body: { address_id: addressId },
  });
}

export function submitFeedback(suborderId, body) {
  return apiFetch(`/customer/orders/suborders/${suborderId}/feedback`, {
    method: "POST",
    body,
  });
}

export function rateRider(suborderId, rating) {
  return apiFetch(`/customer/orders/suborders/${suborderId}/rate-rider`, {
    method: "POST",
    body: { rider_rating: rating },
  });
}
