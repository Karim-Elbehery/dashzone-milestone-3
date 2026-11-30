import { apiFetch } from "@/lib/api";

const get = (path) => apiFetch(path);
const post = (path, body) => apiFetch(path, { method: "POST", ...(body === undefined ? {} : { body }) });
const query = (path, params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") q.set(key, value);
  });
  return get(`${path}${q.size ? `?${q}` : ""}`);
};

export const adminApi = {
  me: () => get("/auth/me"),
  login: (username, password) => post("/auth/admin/login", { username, password }),
  logout: () => post("/auth/logout"),
  profile: () => get("/admin/me"),
  dashboard: () => get("/admin/dashboard"),
  pending: () => get("/admin/pending-businesses"),
  businesses: (filters) => query("/admin/businesses", filters),
  suspended: () => get("/admin/suspended-businesses"),
  approve: (id) => post(`/admin/businesses/${id}/approve`),
  reject: (id) => post(`/admin/businesses/${id}/reject`),
  suspend: (id, reason) => post(`/admin/businesses/${id}/suspend`, { reason }),
  reinstate: (id) => post(`/admin/businesses/${id}/reinstate`),
  admins: () => get("/admin/admins"),
  createAdmin: (body) => post("/admin/admins", body),
  assignZone: (id, zone_id) => post(`/admin/admins/${id}/assign-zone`, { zone_id: Number(zone_id) }),
  customers: () => get("/admin/customers"),
  blacklisted: () => get("/admin/blacklisted"),
  blacklist: (id, reason) => post(`/admin/customers/${id}/blacklist`, { reason }),
  lift: (id) => post(`/admin/customers/${id}/lift-blacklist`),
  vouchers: () => get("/admin/vouchers"),
  issueVoucher: (body) => post("/admin/vouchers", body),
  zones: () => get("/zones"),
  createZone: (body) => post("/admin/zones", body),
  zoneFee: (id, new_fee) => post(`/admin/zones/${id}/fee`, { new_fee: Number(new_fee) }),
  compare: (params) => query("/admin/zones/compare", params),
  revenue: (date) => query("/admin/revenue", { date }),
  riders: (params) => query("/admin/riders/top", params),
  market: () => get("/admin/market"),
};
