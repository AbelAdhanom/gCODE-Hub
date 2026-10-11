import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function ConfirmScreen({ title, message, refNumber, links = [] }) {
  const { t } = useTranslation();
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
            {t('common.referenceNumber')}
          </p>
          <div className="ref-number">{refNumber}</div>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 10 }}>
            {t('common.keepReference')}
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
