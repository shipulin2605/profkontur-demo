const COLORS = {
  pending: 'bg-amber-100 text-amber-800',
  reviewing: 'bg-sky-100 text-sky-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
  withdrawn: 'bg-slate-100 text-slate-600',
  approved: 'bg-emerald-100 text-emerald-800',
  review: 'bg-amber-100 text-amber-800',
  flagged: 'bg-rose-100 text-rose-800',
  archived: 'bg-slate-100 text-slate-600',
  active: 'bg-emerald-100 text-emerald-800',
  pending_user: 'bg-amber-100 text-amber-800',
  suspended: 'bg-rose-100 text-rose-800',
};
const LABELS = {
  pending: 'Новый',
  reviewing: 'Просматривается',
  accepted: 'Принят',
  rejected: 'Отклонен',
  withdrawn: 'Отозван',
  approved: 'Одобрен',
  review: 'На проверке',
  flagged: 'Требует модерации',
  archived: 'Скрыт',
  active: 'Активен',
  pending_user: 'Ожидает',
  suspended: 'Приостановлен',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${COLORS[status] || 'bg-gray-100 text-gray-600'}`}>
      {LABELS[status] || status}
    </span>
  );
}
