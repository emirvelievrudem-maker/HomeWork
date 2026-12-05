import { STATUS_LABELS } from '../format';

export function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      <span />
      {STATUS_LABELS[status] || status}
    </span>
  );
}
