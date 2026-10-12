import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Send, ArrowLeft, MessageCircle, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { publicApi } from '../../services/publicApi';
import { Shell, ErrorBox, Loading, Card } from '../Sprint3PublicPages';
import { formatDate } from '../../utils';

export default function CommunicationThreadPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [replying, setReplying] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadTicket();
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket?.messages]);

  const loadTicket = async () => {
    try {
      setLoading(true);
      const data = await publicApi.getCommunicationById(id);
      setTicket(data);
    } catch (err) {
      setError(err.message || t('support.threadLoadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    try {
      setReplying(true);
      await publicApi.replyToCommunication(id, replyMessage);
      setReplyMessage('');
      loadTicket(); // reload to get the new message
    } catch (err) {
      alert(`${t('support.replyFailed')}: ${err.message}`);
    } finally {
      setReplying(false);
    }
  };

  if (loading && !ticket) return <Shell kicker={t('support.kicker')} title={t('support.conversation')}><Loading /></Shell>;
  if (error) return <Shell kicker={t('support.kicker')} title={t('support.error')}><ErrorBox message={error} /><Link to="/my-communications" className="s3-btn secondary mt-4">{t('support.backToMessages')}</Link></Shell>;
  if (!ticket) return null;

  return (
    <Shell kicker={ticket.category || t('support.kicker')} title={ticket.subject} subtitle={`${t('support.statusLabel')}: ${t(`support.status.${ticket.status}`, { defaultValue: ticket.status.replace('_', ' ') })}`}>
      <Link to="/my-communications" className="s3-btn ghost mb-6" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', paddingLeft: 0 }}>
        <ArrowLeft size={16} /> {t('support.backToMessages')}
      </Link>

      <div className="s3-detail">
        <Card style={{ padding: 0, display: 'flex', flexDirection: 'column', height: '60vh', minHeight: 400 }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {ticket.messages?.map((msg, idx) => {
              const isMe = msg.senderId === user?.id;
              return (
                <div key={msg.id || idx} style={{ display: 'flex', gap: 12, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: isMe ? '#e0e7ff' : '#f8e8e3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isMe ? '#4f46e5' : '#ea580c', flexShrink: 0 }}>
                    <User size={18} />
                  </div>
                  <div style={{ maxWidth: '80%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569' }}>
                        {isMe ? t('support.me') : t('support.gcodeSupport')}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {formatDate(msg.createdAt)}
                      </span>
                    </div>
                    <div style={{ 
                      background: isMe ? '#030359' : '#f8fafc', 
                      color: isMe ? '#fff' : '#334155',
                      padding: '12px 16px', 
                      borderRadius: 12,
                      borderTopLeftRadius: isMe ? 12 : 4,
                      borderTopRightRadius: isMe ? 4 : 12,
                      border: isMe ? 'none' : '1px solid #e2e8f0',
                      lineHeight: 1.5,
                      fontSize: '0.95rem',
                      whiteSpace: 'pre-wrap'
                    }}>
                      {msg.message}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <div style={{ padding: 20, borderTop: '1px solid #e2e8f0', background: '#fff', borderBottomLeftRadius: 12, borderBottomRightRadius: 12 }}>
            <form onSubmit={handleReply} style={{ display: 'flex', gap: 12 }}>
              <input 
                className="s3-input" 
                style={{ flex: 1, margin: 0 }}
                placeholder={t('support.replyPlaceholder')}
                value={replyMessage}
                onChange={e => setReplyMessage(e.target.value)}
                disabled={ticket.status === 'closed'}
              />
              <button type="submit" className="s3-btn" disabled={replying || ticket.status === 'closed' || !replyMessage.trim()} style={{ margin: 0 }}>
                {replying ? t('support.sending') : <><Send size={16} /> {t('support.send')}</>}
              </button>
            </form>
            {ticket.status === 'closed' && (
              <p style={{ margin: '12px 0 0', fontSize: '0.85rem', color: '#ef4444', textAlign: 'center' }}>{t('support.closed')}</p>
            )}
          </div>
        </Card>
      </div>
    </Shell>
  );
}
