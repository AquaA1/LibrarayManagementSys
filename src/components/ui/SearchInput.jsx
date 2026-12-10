import { useId } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchInput({
  label,
  value = '',
  onChange,
  onClear,
  placeholder = 'Search...',
  id,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="field">
      {label && (
        <label htmlFor={inputId} className="field__label">
          {label}
        </label>
      )}
      <div className="search-input">
        <Search size={16} className="search-input__icon" aria-hidden="true" />
        <input
          id={inputId}
          type="search"
          className={['field__control', className].filter(Boolean).join(' ')}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          {...props}
        />
        {value && onClear && (
          <button
            type="button"
            className="search-input__clear"
            onClick={onClear}
            aria-label="Clear search"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
