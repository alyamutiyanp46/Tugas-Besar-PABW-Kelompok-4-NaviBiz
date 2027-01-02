import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function Input({
  label,
  required = false,
  error,
  hint,
  leftIcon,
  rightAction,
  prefix,
  type = 'text',
  multiline = false,
  rows = 3,
  disabled = false,
  id,
  className = '',
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={`nb-field ${className}`.trim()}>
      {label && (
        <label htmlFor={fieldId} className="nb-label">
          {label}
          {required && <span className="nb-label__req">*</span>}
        </label>
      )}
      <div
        className={[
          'nb-input-wrap',
          multiline ? 'nb-input-wrap--textarea' : '',
          error ? 'is-error' : '',
          disabled ? 'is-disabled' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {prefix && <span className="nb-input-prefix">{prefix}</span>}
        {leftIcon && <span className="nb-input-icon" aria-hidden="true">{leftIcon}</span>}
        {multiline ? (
          <textarea
            id={fieldId}
            rows={rows}
            disabled={disabled}
            className="nb-textarea"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${fieldId}-err` : hint ? `${fieldId}-hint` : undefined}
            {...props}
          />
        ) : (
          <input
            id={fieldId}
            type={resolvedType}
            disabled={disabled}
            className="nb-input"
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? `${fieldId}-err` : hint ? `${fieldId}-hint` : undefined}
            {...props}
          />
        )}
        {isPassword && (
          <button
            type="button"
            className="nb-input-action"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
        {!isPassword && rightAction}
      </div>
      {error && (
        <p id={`${fieldId}-err`} className="nb-field__error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${fieldId}-hint`} className="nb-field__hint">
          {hint}
        </p>
      )}
    </div>
  );
}
