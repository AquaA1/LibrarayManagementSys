import { useId } from 'react';

export default function Input({
  label,
  hint,
  error,
  id,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const controlClass = ['field__control', error ? 'field__control--error' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="field">
      {label && (
        <label htmlFor={inputId} className="field__label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={controlClass}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <span className="field__error">{error}</span>}
      {!error && hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
