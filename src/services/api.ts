const API_BASE = (import.meta as any).env?.VITE_API_URL || "http://localhost:4000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error || res.statusText);
  }
  return res.json();
}

export const api = {
  getUsers: () => request<any[]>(`/api/users`),
  getUserById: (id: string) => request<any>(`/api/users/${id}`),
  getUserByEmail: (email: string) => request<any>(`/api/users/email/${encodeURIComponent(email)}`),
  updateUser: (id: string, body: any) => request<any>(`/api/users/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  createUser: (body: any) => request<any>(`/api/users`, { method: "POST", body: JSON.stringify(body) }),

  getProjects: () => request<any[]>(`/api/projects`),
  getProjectById: (id: string) => request<any>(`/api/projects/${id}`),
  createProject: (body: any) => request<any>(`/api/projects`, { method: "POST", body: JSON.stringify(body) }),

  getEvents: () => request<any[]>(`/api/events`),
  getEventById: (id: string) => request<any>(`/api/events/${id}`),
  createEvent: (body: any) => request<any>(`/api/events`, { method: "POST", body: JSON.stringify(body) }),

  getTasks: () => request<any[]>(`/api/tasks`),
  getTaskById: (id: string) => request<any>(`/api/tasks/${id}`),
  createTask: (body: any) => request<any>(`/api/tasks`, { method: "POST", body: JSON.stringify(body) }),
  acceptTask: (id: string, body: { helperId: string; helperName: string }) =>
    request<any>(`/api/tasks/${id}/accept`, { method: "PATCH", body: JSON.stringify(body) }),
  getLeaderboard: () => request<any[]>(`/api/tasks/stats/leaderboard`),

  createConnection: (body: { fromUserId: string; toUserId: string }) =>
    request<any>(`/api/connections`, { method: "POST", body: JSON.stringify(body) }),
  getConnectionsForUser: (userId: string) => request<any[]>(`/api/connections/user/${userId}`),

  getFeedbackForUser: (userId: string) => request<any[]>(`/api/feedback/user/${userId}`),
  getFeedbackSummary: (userId: string) => request<any>(`/api/feedback/user/${userId}/summary`),
  submitFeedback: (body: { fromUserId: string; toUserId: string; eventId: string; rating: number; skillRatings: Record<string, number>; comment: string }) =>
    request<any>(`/api/feedback`, { method: "POST", body: JSON.stringify(body) }),
};
