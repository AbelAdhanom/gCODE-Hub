import { classNames } from '../../utils/helpers';

export default function Card({ children, className = '', padded = true }) {
  return (
    <div className={classNames('card', padded && 'card--padded', className)}>
      {children}
    </div>
  );
}
