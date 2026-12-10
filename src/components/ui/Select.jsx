import { useId } from 'react';

export default function Select({
  label,
  options = [],
  hint,
  error,
  id,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const controlClass = ['field__control', error ? 'field__control--error' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="field">
      {label && (
        <label htmlFor={selectId} className="field__label">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={controlClass}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="field__error">{error}</span>}
      {!error && hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
