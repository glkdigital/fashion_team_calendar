import type {
  CompanyEvent,
  DashboardStats,
  Department,
  Employee,
  Collection,
} from "@/types";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Ошибка сервера" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function fetchEvents(
  params?: Record<string, string>
): Promise<CompanyEvent[]> {
  const searchParams = new URLSearchParams(params);
  const response = await fetch(`/api/events?${searchParams}`);
  return handleResponse<CompanyEvent[]>(response);
}

export async function createEvent(data: unknown): Promise<CompanyEvent> {
  const response = await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<CompanyEvent>(response);
}

export async function updateEvent(
  id: string,
  data: unknown
): Promise<CompanyEvent> {
  const response = await fetch(`/api/events/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse<CompanyEvent>(response);
}

export async function deleteEvent(
  id: string
): Promise<{ success: boolean }> {
  const response = await fetch(`/api/events/${id}`, { method: "DELETE" });
  return handleResponse<{ success: boolean }>(response);
}

export async function fetchEmployees(): Promise<Employee[]> {
  const response = await fetch("/api/employees");
  return handleResponse<Employee[]>(response);
}

export async function fetchDepartments(): Promise<Department[]> {
  const response = await fetch("/api/departments");
  return handleResponse<Department[]>(response);
}

export async function fetchCollections(): Promise<Collection[]> {
  const response = await fetch("/api/collections");
  return handleResponse<Collection[]>(response);
}

export async function fetchStats(): Promise<DashboardStats> {
  const response = await fetch("/api/stats");
  return handleResponse<DashboardStats>(response);
}
