import { useState } from 'react';
import type { TicketCreate, Status, Priority } from '../types';
import { createTicket } from '../api/client';

interface Props {
  onCreated: () => void;
  onClose: () => void;
}

export default function TicketForm({ onCreated, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Status>('new');
  const [priority, setPriority] = useState<Priority>('normal');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data: TicketCreate = {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
      };
      await createTicket(data);
      onCreated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          padding: 32,
          width: 480,
          maxWidth: '95vw',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        }}
      >
        <h2 style={{ marginBottom: 24, fontSize: 20 }}>New Ticket</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Title *">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short title (3–120 chars)"
              maxLength={120}
              style={inputStyle}
              autoFocus
              required
            />
          </Field>

          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional details (max 1000 chars)"
              maxLength={1000}
              rows={4}
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </Field>

          <div style={{ display: 'flex', gap: 16 }}>
            <Field label="Status" flex={1}>
              <select value={status} onChange={(e) => setStatus(e.target.value as Status)} style={inputStyle}>
                <option value="new">New</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </Field>

            <Field label="Priority" flex={1}>
              <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} style={inputStyle}>
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
            </Field>
          </div>

          {error && <p style={{ color: '#dc2626', fontSize: 13 }}>{error}</p>}

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="submit" disabled={loading} style={primaryBtn}>
              {loading ? 'Creating…' : 'Create Ticket'}
            </button>
            <button type="button" onClick={onClose} style={secondaryBtn}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children, flex }: { label: string; children: React.ReactNode; flex?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: '#475569' }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '8px 10px',
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  fontSize: 14,
  outline: 'none',
  width: '100%',
};

const primaryBtn: React.CSSProperties = {
  flex: 1,
  padding: '10px 0',
  borderRadius: 6,
  border: 'none',
  background: '#4f46e5',
  color: '#fff',
  fontWeight: 600,
  fontSize: 14,
  cursor: 'pointer',
};

const secondaryBtn: React.CSSProperties = {
  flex: 1,
  padding: '10px 0',
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  color: '#334155',
  fontWeight: 500,
  fontSize: 14,
  cursor: 'pointer',
};
