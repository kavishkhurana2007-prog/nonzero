
const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

export const api = {
  health: () => request("/api/health"),

  getMembers: () => request("/api/members"),

  apply: (application) =>
    request("/api/applications", {
      method: "POST",
      body: JSON.stringify(application),
    }),

  login: (credentials) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  logout: () =>
    request("/api/auth/logout", {
      method: "POST",
    }),

  me: () => request("/api/auth/me"),

  getApplications: () => request("/api/admin/applications"),

  updateApplicationStatus: (id, status) =>
    request(`/api/admin/applications/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  acceptApplication: (id) =>
    request(`/api/admin/applications/${id}/accept`, {
      method: "POST",
    }),

  getAdminMembers: () => request("/api/admin/members"),

  createMember: (member) =>
    request("/api/admin/members", {
      method: "POST",
      body: JSON.stringify(member),
    }),

  updateMember: (id, updates) =>
    request(`/api/admin/members/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
    trackEvent: (eventType, page) =>
    request("/api/analytics/event", {
      method: "POST",
      body: JSON.stringify({ eventType, page }),
    }),

  getAnalytics: (days = 7) =>
    request(`/api/analytics/summary?days=${days}`),
};
