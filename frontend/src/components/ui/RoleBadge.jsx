import { ROLE_LABELS } from '../../constants/roles';
import { classNames } from '../../utils/helpers';

export default function RoleBadge({ role }) {
  if (!role) return null;
  return (
    <span className={classNames('role-badge', `role-badge--${role}`)}>
      {ROLE_LABELS[role] || role}
    </span>
  );
}
