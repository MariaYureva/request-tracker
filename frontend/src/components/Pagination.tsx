interface Props {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onPage: (p: number) => void;
}

const btn = (disabled: boolean): React.CSSProperties => ({
  padding: '6px 14px',
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  background: disabled ? '#f1f5f9' : '#fff',
  color: disabled ? '#94a3b8' : '#1a1a2e',
  cursor: disabled ? 'default' : 'pointer',
  fontSize: 14,
});

export default function Pagination({ page, pages, total, pageSize, onPage }: Props) {
  if (pages <= 1 && total === 0) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
      <span style={{ color: '#64748b' }}>
        {total === 0 ? '0 results' : `${start}–${end} of ${total}`}
      </span>
      <button
        style={btn(page <= 1)}
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        ← Prev
      </button>
      <span>
        Page {page} / {pages || 1}
      </span>
      <button
        style={btn(page >= pages)}
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
      >
        Next →
      </button>
    </div>
  );
}
