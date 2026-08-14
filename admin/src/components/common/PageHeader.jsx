export default function PageHeader({ badge, title, subtitle, children }) {
  return (
    <div className="page-header-section">
      {badge && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div className={`badge ${badge.className || 'badge-orange'}`}>
            {badge.icon && <span style={{ marginRight: 4 }}>{badge.icon}</span>}
            {badge.label}
          </div>
        </div>
      )}
      
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>

      {children && (
        <div className="page-header-actions">
          {children}
        </div>
      )}
    </div>
  );
}
