const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

console.log("[Leadgpt] api API_BASE_URL:", API_BASE_URL);

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data?.error?.message || data?.message || "Request failed";
    const error = new Error(message);
    error.status = response.status;
    error.code = data?.error?.code;
    throw error;
  }

  return data;
}

export const authApi = {
  signup: (name, email, password) =>
    apiRequest("/api/v1/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  login: (email, password) =>
    apiRequest("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () =>
    apiRequest("/api/v1/auth/logout", {
      method: "POST",
    }),
  me: () => apiRequest("/api/v1/auth/me"),
};

export const mailboxApi = {
  list: () => apiRequest("/api/v1/mailboxes"),
  connectGoogle: () =>
    apiRequest("/api/v1/mailboxes/nylas/connect?provider=google"),
  disconnect: (mailboxId) =>
    apiRequest(`/api/v1/mailboxes/${encodeURIComponent(mailboxId)}`, {
      method: "DELETE",
    }),
  verifyConnection: (mailboxId) =>
    apiRequest(
      `/api/v1/mailboxes/${encodeURIComponent(mailboxId)}/connection-status`
    ),
};
