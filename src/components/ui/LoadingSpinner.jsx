import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', centered = false }) {
  return (
    <div
      className={['loading-state', centered ? 'loading-state--centered' : '']
        .filter(Boolean)
        .join(' ')}
      role="status"
      aria-live="polite"
    >
      <Loader2 size={18} className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
