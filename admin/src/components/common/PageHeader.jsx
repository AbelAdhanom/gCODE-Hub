export default function PageHeader({ badge, title, subtitle, children }) {
  return (
    <div className="page-header-section" style={{ padding: '24px', display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ flex: '1 1 min-content' }}>
        {badge && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div className={`badge ${badge.className || 'badge-orange'}`}>
              {badge.icon && <span style={{ marginRight: 4 }}>{badge.icon}</span>}
              {badge.label}
            </div>
          </div>
        )}
        
        <div>
          <h1 className="page-title" style={{ margin: 0, lineHeight: 1.2 }}>{title}</h1>
          {subtitle && <p className="page-subtitle" style={{ margin: '6px 0 0' }}>{subtitle}</p>}
        </div>
      </div>

      {children && (
        <div className="page-header-actions" style={{ margin: 0, flexShrink: 0, display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {children}
        </div>
      )}
    </div>
  );
}
