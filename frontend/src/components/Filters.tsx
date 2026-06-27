import type { Filters } from '../types';

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
}

const selectStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  background: '#fff',
  fontSize: 14,
  cursor: 'pointer',
};

export default function FiltersBar({ filters, onChange }: Props) {
  const set = (key: keyof Filters, value: string) =>
    onChange({ ...filters, [key]: value });

  const toggleSortOrder = () =>
    set('sort_order', filters.sort_order === 'asc' ? 'desc' : 'asc');

  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      <select
        style={selectStyle}
        value={filters.status}
        onChange={(e) => set('status', e.target.value)}
      >
        <option value="">All statuses</option>
        <option value="new">New</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>

      <select
        style={selectStyle}
        value={filters.priority}
        onChange={(e) => set('priority', e.target.value)}
      >
        <option value="">All priorities</option>
        <option value="high">High</option>
        <option value="normal">Normal</option>
        <option value="low">Low</option>
      </select>

      <select
        style={selectStyle}
        value={filters.sort_by}
        onChange={(e) => set('sort_by', e.target.value)}
      >
        <option value="created_at">Sort: Date</option>
        <option value="priority">Sort: Priority</option>
      </select>

      <button
        onClick={toggleSortOrder}
        style={{
          ...selectStyle,
          background: '#f1f5f9',
          userSelect: 'none',
        }}
      >
        {filters.sort_order === 'desc' ? '↓ Desc' : '↑ Asc'}
      </button>
    </div>
  );
}
