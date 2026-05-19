const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...options
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const api = {
  register: (payload) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  login: (payload) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  createComplaint: (payload) =>
    request("/api/complaints", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  getComplaints: () => request("/api/complaints"),
  trackComplaint: (trackingId) => request(`/api/complaints/track/${trackingId}`),
  classifyComplaint: (payload) =>
    request("/api/ai/classify", {
      method: "POST",
      body: JSON.stringify(payload)
    })
};
