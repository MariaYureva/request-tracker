import { useState, useEffect, useCallback, useRef } from 'react';
import type { Filters, PaginatedTickets } from './types';
import { fetchTickets } from './api/client';
import TicketTable from './components/TicketTable';
import TicketForm from './components/TicketForm';
import FiltersBar from './components/Filters';
import Pagination from './components/Pagination';
import AdminLogin from './components/AdminLogin';

const DEFAULT_FILTERS: Filters = {
  search: '',
  status: '',
  priority: '',
  sort_by: 'created_at',
  sort_order: 'desc',
};

const PAGE_SIZE = 20;

export default function App() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedTickets | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [adminCreds, setAdminCreds] = useState<{ username: string; password: string } | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search input
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(filters.search);
      setPage(1);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [filters.search]);

  const activeFilters: Filters = { ...filters, search: debouncedSearch };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchTickets(activeFilters, page, PAGE_SIZE);
      setData(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, filters.status, filters.priority, filters.sort_by, filters.sort_order, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFiltersChange = (f: Filters) => {
    setFilters(f);
    // Reset page on filter change (except search — handled by debounce)
    if (f.status !== filters.status || f.priority !== filters.priority ||
        f.sort_by !== filters.sort_by || f.sort_order !== filters.sort_order) {
      setPage(1);
    }
  };

  const handleLogin = (username: string, password: string) => setAdminCreds({ username, password });
  const handleLogout = () => setAdminCreds(null);

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7fa', padding: '0 0 60px' }}>
      {/* Header */}
      <header
        style={{
          background: '#4f46e5',
          color: '#fff',
          padding: '0 32px',
          height: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(79,70,229,0.3)',
        }}
      >
        <h1 style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.5px' }}>Request Tracker</h1>
        <AdminLogin isAdmin={!!adminCreds} onLogin={handleLogin} onLogout={handleLogout} />
      </header>

      <main style={{ maxWidth: 1100, margin: '32px auto', padding: '0 24px' }}>
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            gap: 12,
            marginBottom: 20,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <input
            type="search"
            placeholder="Search tickets…"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 14,
              width: 240,
              outline: 'none',
              background: '#fff',
            }}
          />
          <FiltersBar filters={filters} onChange={handleFiltersChange} />
          <div style={{ marginLeft: 'auto' }}>
            <button
              onClick={() => setShowForm(true)}
              style={{
                padding: '9px 20px',
                borderRadius: 8,
                border: 'none',
                background: '#4f46e5',
                color: '#fff',
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(79,70,229,0.35)',
              }}
            >
              + New Ticket
            </button>
          </div>
        </div>

        {/* Content */}
        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fca5a5',
              color: '#dc2626',
              borderRadius: 8,
              padding: '12px 16px',
              marginBottom: 16,
              fontSize: 14,
            }}
          >
            {error}
          </div>
        )}

        {loading && !data && (
          <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8', fontSize: 15 }}>
            Loading…
          </div>
        )}

        {data && (
          <>
            <div style={{ position: 'relative' }}>
              {loading && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(255,255,255,0.6)',
                    zIndex: 5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 10,
                  }}
                >
                  <span style={{ color: '#64748b', fontSize: 14 }}>Refreshing…</span>
                </div>
              )}
              <TicketTable
                tickets={data.items}
                isAdmin={!!adminCreds}
                adminCreds={adminCreds}
                onRefresh={load}
              />
            </div>

            <div style={{ marginTop: 20 }}>
              <Pagination
                page={data.page}
                pages={data.pages}
                total={data.total}
                pageSize={data.page_size}
                onPage={setPage}
              />
            </div>
          </>
        )}
      </main>

      {showForm && (
        <TicketForm
          onCreated={() => {
            setShowForm(false);
            load();
          }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
