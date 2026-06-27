import type { Ticket, PaginatedTickets, TicketCreate, Filters, Status } from '../types';

const BASE_URL = 'http://localhost:8000';

function basicAuthHeader(username: string, password: string): string {
  return 'Basic ' + btoa(`${username}:${password}`);
}

function buildHeaders(adminCreds?: { username: string; password: string } | null): HeadersInit {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (adminCreds) {
    headers['Authorization'] = basicAuthHeader(adminCreds.username, adminCreds.password);
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function fetchTickets(
  filters: Filters,
  page: number,
  pageSize: number,
): Promise<PaginatedTickets> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  params.set('sort_by', filters.sort_by);
  params.set('sort_order', filters.sort_order);
  params.set('page', String(page));
  params.set('page_size', String(pageSize));

  const res = await fetch(`${BASE_URL}/api/tickets?${params.toString()}`);
  return handleResponse<PaginatedTickets>(res);
}

export async function createTicket(data: TicketCreate): Promise<Ticket> {
  const res = await fetch(`${BASE_URL}/api/tickets`, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse<Ticket>(res);
}

export async function updateTicketStatus(
  id: number,
  status: Status,
): Promise<Ticket> {
  const res = await fetch(`${BASE_URL}/api/tickets/${id}/status`, {
    method: 'PATCH',
    headers: buildHeaders(),
    body: JSON.stringify({ status }),
  });
  return handleResponse<Ticket>(res);
}

export async function deleteTicket(
  id: number,
  adminCreds: { username: string; password: string },
): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/tickets/${id}`, {
    method: 'DELETE',
    headers: buildHeaders(adminCreds),
  });
  return handleResponse<void>(res);
}

export async function verifyAdmin(username: string, password: string): Promise<boolean> {
  // Try deleting a non-existent ticket — 404 means auth passed, 401/403 means it failed
  const res = await fetch(`${BASE_URL}/api/tickets/0`, {
    method: 'DELETE',
    headers: buildHeaders({ username, password }),
  });
  if (res.status === 404) return true;
  if (res.status === 401 || res.status === 403) return false;
  return false;
}
