import { classNames } from '../../utils/helpers';

export default function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  hint,
  required = false,
  autoComplete,
  disabled = false,
  rightElement = null,
}) {
  return (
    <div className="field">
      {label ? (
        <label htmlFor={id} className="field__label">
          {label}
          {required ? <span className="field__required"> *</span> : null}
        </label>
      ) : null}
      <div className="field__control">
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={classNames('field__input', error && 'field__input--error')}
        />
        {rightElement}
      </div>
      {error ? (
        <p id={`${id}-error`} className="field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
