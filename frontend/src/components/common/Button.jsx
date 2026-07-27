import { classNames } from '../../utils/helpers';

export default function Button({
  children,
  variant = 'primary', // primary | secondary | danger | ghost
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  className = '',
  ...rest
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={classNames(
        'btn',
        `btn--${variant}`,
        fullWidth && 'btn--full',
        loading && 'btn--loading',
        className
      )}
      {...rest}
    >
      {loading ? <span className="btn__spinner" aria-hidden="true" /> : null}
      <span className={loading ? 'btn__label--loading' : ''}>{children}</span>
    </button>
  );
}
