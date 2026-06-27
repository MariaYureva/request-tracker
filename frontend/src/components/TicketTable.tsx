import type { Ticket, Status } from '../types';
import StatusBadge from './StatusBadge';
import { updateTicketStatus, deleteTicket } from '../api/client';
import { useState } from 'react';

interface Props {
  tickets: Ticket[];
  isAdmin: boolean;
  adminCreds: { username: string; password: string } | null;
  onRefresh: () => void;
}

const PRIORITY_LABEL: Record<string, string> = {
  high: '🔴 High',
  normal: '🟡 Normal',
  low: '🟢 Low',
};

export default function TicketTable({ tickets, isAdmin, adminCreds, onRefresh }: Props) {
  const [actionError, setActionError] = useState<Record<number, string>>({});
  const [loadingId, setLoadingId] = useState<number | null>(null);

  const setError = (id: number, msg: string) =>
    setActionError((prev) => ({ ...prev, [id]: msg }));

  const clearError = (id: number) =>
    setActionError((prev) => { const n = { ...prev }; delete n[id]; return n; });

  const handleStatusChange = async (ticket: Ticket, status: Status) => {
    clearError(ticket.id);
    setLoadingId(ticket.id);
    try {
      await updateTicketStatus(ticket.id, status);
      onRefresh();
    } catch (err: unknown) {
      setError(ticket.id, err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (ticket: Ticket) => {
    if (!adminCreds) return;
    if (!window.confirm(`Delete ticket #${ticket.id}: "${ticket.title}"?`)) return;
    clearError(ticket.id);
    setLoadingId(ticket.id);
    try {
      await deleteTicket(ticket.id, adminCreds);
      onRefresh();
    } catch (err: unknown) {
      setError(ticket.id, err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingId(null);
    }
  };

  if (tickets.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: '#94a3b8',
          fontSize: 16,
          background: '#fff',
          borderRadius: 10,
          border: '1px solid #e2e8f0',
        }}
      >
        No tickets found.
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          background: '#fff',
          borderRadius: 10,
          overflow: 'hidden',
          border: '1px solid #e2e8f0',
          fontSize: 14,
        }}
      >
        <thead>
          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
            {['#', 'Title', 'Status', 'Priority', 'Created', 'Actions'].map((h) => (
              <th
                key={h}
                style={{
                  padding: '12px 14px',
                  textAlign: 'left',
                  fontWeight: 600,
                  color: '#475569',
                  fontSize: 13,
                  whiteSpace: 'nowrap',
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket, idx) => {
            const isLoading = loadingId === ticket.id;
            const err = actionError[ticket.id];
            const isDone = ticket.status === 'done';
            return (
              <>
                <tr
                  key={ticket.id}
                  style={{
                    borderBottom: err ? 'none' : '1px solid #f1f5f9',
                    background: idx % 2 === 0 ? '#fff' : '#fafafa',
                    opacity: isLoading ? 0.6 : 1,
                  }}
                >
                  <td style={cell}>{ticket.id}</td>
                  <td style={{ ...cell, maxWidth: 300, overflow: 'hidden' }}>
                    <div style={{ fontWeight: 500, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={ticket.title}>{ticket.title}</div>
                    {ticket.description && (
                      <div
                        style={{
                          color: '#64748b',
                          fontSize: 12,
                          marginTop: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: 280,
                        }}
                      >
                        {ticket.description}
                      </div>
                    )}
                  </td>
                  <td style={cell}>
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td style={cell}>{PRIORITY_LABEL[ticket.priority]}</td>
                  <td style={{ ...cell, color: '#64748b', whiteSpace: 'nowrap' }}>
                    {new Date(ticket.created_at).toLocaleDateString()}{' '}
                    {new Date(ticket.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ ...cell, whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {!isDone ? (
                        <select
                          disabled={isLoading}
                          value={ticket.status}
                          onChange={(e) => handleStatusChange(ticket, e.target.value as Status)}
                          style={{
                            padding: '4px 8px',
                            borderRadius: 6,
                            border: '1px solid #cbd5e1',
                            fontSize: 13,
                            cursor: 'pointer',
                            background: '#f8fafc',
                          }}
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      ) : (
                        <span style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>Closed</span>
                      )}
                      {isAdmin && !isDone && (
                        <button
                          disabled={isLoading}
                          onClick={() => handleDelete(ticket)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 6,
                            border: '1px solid #fca5a5',
                            background: '#fef2f2',
                            color: '#b91c1c',
                            fontSize: 13,
                            cursor: 'pointer',
                            fontWeight: 500,
                          }}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                {err && (
                  <tr
                    key={`err-${ticket.id}`}
                    style={{ background: idx % 2 === 0 ? '#fff' : '#fafafa', borderBottom: '1px solid #f1f5f9' }}
                  >
                    <td colSpan={6} style={{ padding: '4px 14px 10px', color: '#dc2626', fontSize: 12 }}>
                      Error: {err}
                    </td>
                  </tr>
                )}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const cell: React.CSSProperties = {
  padding: '12px 14px',
  verticalAlign: 'middle',
};
