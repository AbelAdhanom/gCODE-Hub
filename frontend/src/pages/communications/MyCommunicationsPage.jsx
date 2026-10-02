import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { publicApi } from '../../services/publicApi';
import { Shell, Empty, ErrorBox, Loading, Card } from '../Sprint3PublicPages';
import { formatDate } from '../../utils';

export default function MyCommunicationsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    publicApi.getMyCommunications()
      .then(v => active && setTickets(v))
      .catch(err => {
        if (!active) return;
        setError(err.message || 'Unable to load communications.');
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [user]);

  const getStatusClass = (status) => {
    switch (status) {
      case 'open': return 'badge-orange';
      case 'in_progress': return 'badge-blue';
      case 'resolved': return 'badge-green';
      case 'closed': return 'badge-slate';
      default: return 'badge-slate';
    }
  };

  return (
    <Shell kicker="My area" title="Support & Feedback" subtitle="View and manage your support tickets and communications.">
      {error && <ErrorBox message={error} />}
      {loading ? <Loading /> :
      <>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 24 }}>
          <Link to="/communication" className="s3-btn"><Plus size={16}/> New Message</Link>
        </div>
        {tickets.length ? (
          <div className="s3-grid">
            {tickets.map(t => {
              const latestMsg = t.messages?.[0]?.message || 'No messages yet.';
              return (
                <Card key={t.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#030359', fontWeight: 600 }}>
                      <MessageSquare size={16} className="text-orange-500" />
                      {t.subject}
                    </div>
                    <span className={`badge ${getStatusClass(t.status)}`} style={{ fontSize: '0.75rem', padding: '2px 8px' }}>
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 16, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {latestMsg}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{formatDate(t.createdAt)}</span>
                    <Link to={`/my-communications/${t.id}`} className="s3-btn ghost text-sm">View Thread →</Link>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Empty>You haven't sent any messages yet. <Link to="/communication">Send a message</Link>.</Empty>
        )}
      </>}
    </Shell>
  );
}
