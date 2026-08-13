import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ConfirmScreen({ title, message, refNumber, links = [] }) {
  return (
    <div className="card confirm-screen animate-fade-up">
      <div className="confirm-icon">
        <CheckCircle size={40} />
      </div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: 'var(--purple-300)', marginBottom: 12 }}>
        {title}
      </h2>
      <p style={{ color: '#94a3b8', marginBottom: 20, lineHeight: 1.7 }}>{message}</p>
      {refNumber && (
        <div>
          <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Your reference number
          </p>
          <div className="ref-number">{refNumber}</div>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 10 }}>
            Keep this for your records. We'll be in touch soon.
          </p>
        </div>
      )}
      {links.length > 0 && (
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 32, flexWrap: 'wrap' }}>
          {links.map(({ label, to, primary }) => (
            <Link key={to} to={to} className={`btn ${primary ? 'btn-primary' : 'btn-secondary'}`}>
              {label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
