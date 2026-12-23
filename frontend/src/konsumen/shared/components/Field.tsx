import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { Icon } from './Icon';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: ReactNode;
  icon?: string;
  trailing?: ReactNode;
  requiredMark?: boolean;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, prefix, icon, trailing, requiredMark, containerClassName = '', className = '', id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  return (
    <div className={`field ${containerClassName}`.trim()}>
      {label && (
        <label className="field-label" htmlFor={inputId}>
          {label}
          {requiredMark && <span className="required">*</span>}
        </label>
      )}
      <div
        className={[
          'field-control',
          error ? 'field-control--error' : '',
          rest.disabled ? 'field-control--disabled' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {icon && <Icon name={icon} size={20} className="text-muted" />}
        {prefix && <span className="field-prefix">{prefix}</span>}
        <input
          ref={ref}
          id={inputId}
          className={`field-input ${className}`.trim()}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...rest}
        />
        {trailing && <span className="field-trailing">{trailing}</span>}
      </div>
      {error ? (
        <span className="field-error" id={errorId} role="alert">
          <Icon name="error" size={14} />
          {error}
        </span>
      ) : (
        hint && (
          <span className="field-hint" id={hintId}>
            {hint}
          </span>
        )
      )}
    </div>
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  requiredMark?: boolean;
  showCounter?: boolean;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, requiredMark, showCounter, maxLength, value, containerClassName = '', className = '', id, ...rest },
  ref,
) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  const errorId = `${textareaId}-error`;
  const hintId = `${textareaId}-hint`;
  const length = typeof value === 'string' ? value.length : 0;

  return (
    <div className={`field ${containerClassName}`.trim()}>
      {label && (
        <label className="field-label" htmlFor={textareaId}>
          {label}
          {requiredMark && <span className="required">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        className={`field-textarea ${error ? 'field-textarea--error' : ''} ${className}`.trim()}
        maxLength={maxLength}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        {...rest}
      />
      {showCounter && maxLength && (
        <span className="field-counter">
          {length} / {maxLength}
        </span>
      )}
      {error ? (
        <span className="field-error" id={errorId} role="alert">
          <Icon name="error" size={14} />
          {error}
        </span>
      ) : (
        hint && (
          <span className="field-hint" id={hintId}>
            {hint}
          </span>
        )
      )}
    </div>
  );
});
