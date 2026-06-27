export type Status = 'new' | 'in_progress' | 'done';
export type Priority = 'low' | 'normal' | 'high';

export interface Ticket {
  id: number;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  created_at: string;
  updated_at: string;
}

export interface PaginatedTickets {
  items: Ticket[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface TicketCreate {
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
}

export interface Filters {
  search: string;
  status: Status | '';
  priority: Priority | '';
  sort_by: 'created_at' | 'priority';
  sort_order: 'asc' | 'desc';
}
