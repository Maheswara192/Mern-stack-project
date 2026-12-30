import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000
});

export function getErrorMessage(error) {
  return error.response?.data?.error?.message
    || (error.code === "ECONNABORTED" ? "The request timed out. Please retry." : null)
    || "Could not reach IncidentPulse. Check the API server and retry.";
}

export const incidentApi = {
  list: (params) => api.get("/incidents", { params }),
  get: (id) => api.get(`/incidents/${id}`),
  create: (payload) => api.post("/incidents", payload),
  update: (id, payload) => api.patch(`/incidents/${id}`, payload),
  delete: (id) => api.delete(`/incidents/${id}`),
  addUpdate: (id, payload) => api.post(`/incidents/${id}/updates`, payload),
  metrics: () => api.get("/incidents/metrics")
};
