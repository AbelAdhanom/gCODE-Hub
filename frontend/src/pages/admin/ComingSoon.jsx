export default function ComingSoon({ title = 'This section' }) {
  return (
    <div className="admin-coming-soon">
      <div className="admin-coming-soon__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v5l3.2 2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 className="page-title">{title} is coming soon</h1>
      <p>This part of the admin panel is still being built. Check back shortly.</p>
    </div>
  );
}
