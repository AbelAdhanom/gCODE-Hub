import RoleBadge from './RoleBadge';
import { ROLE_PERMISSIONS } from '../../constants/roles';
import { formatDate } from '../../utils/helpers';

function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <span className="info-row__label">{label}</span>
      <span className="info-row__value">{value || '—'}</span>
    </div>
  );
}

export default function ProfileInfo({ user }) {
  if (!user) return null;
  const permissions = ROLE_PERMISSIONS[user.role] || [];

  return (
    <div className="profile-info">
      <InfoRow label="Full name" value={user.name} />
      <InfoRow label="Email" value={user.email} />
      <InfoRow label="Phone" value={user.phone} />
      <InfoRow label="Department" value={user.department} />
      <InfoRow label="Location" value={user.location} />
      <InfoRow label="Member since" value={formatDate(user.createdAt)} />

      <div className="info-row">
        <span className="info-row__label">Role</span>
        <span className="info-row__value">
          <RoleBadge role={user.role} />
        </span>
      </div>

      <div className="profile-info__permissions">
        <span className="info-row__label">Permissions (read-only)</span>
        <ul className="permissions-list">
          {permissions.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
