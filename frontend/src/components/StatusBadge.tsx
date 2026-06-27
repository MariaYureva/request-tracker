import type { Status } from '../types';

const CONFIG: Record<Status, { label: string; bg: string; color: string }> = {
  new: { label: 'New', bg: '#dbeafe', color: '#1d4ed8' },
  in_progress: { label: 'In Progress', bg: '#fef9c3', color: '#92400e' },
  done: { label: 'Done', bg: '#dcfce7', color: '#15803d' },
};

export default function StatusBadge({ status }: { status: Status }) {
  const { label, bg, color } = CONFIG[status];
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: 12,
        fontSize: 12,
        fontWeight: 600,
        background: bg,
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}
