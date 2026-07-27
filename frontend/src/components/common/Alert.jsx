import { classNames } from '../../utils/helpers';

export default function Alert({ type = 'info', children, onClose }) {
  if (!children) return null;
  return (
    <div className={classNames('alert', `alert--${type}`)} role="status">
      <span className="alert__message">{children}</span>
      {onClose ? (
        <button
          type="button"
          className="alert__close"
          onClick={onClose}
          aria-label="Dismiss"
        >
          &times;
        </button>
      ) : null}
    </div>
  );
}
