import { BookOpen } from 'lucide-react';

export default function EmptyState({
  icon: Icon = BookOpen,
  title = 'Nothing here yet',
  description,
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon" aria-hidden="true">
        <Icon size={20} />
      </div>
      <h3>{title}</h3>
      {description && <p className="empty-state__desc">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}
