import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Send, ArrowLeft, MessageCircle, User } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { communicationsApi } from '../../services/communicationsApi';
import { formatDate } from '../../utils';

export default function AdminCommunicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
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
      const data = await communicationsApi.getById(id);
      setTicket(data);
    } catch (err) {
      alert('Failed to load communication thread');
      navigate('/communications');
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    try {
      setReplying(true);
      await communicationsApi.reply(id, replyMessage);
      setReplyMessage('');
      loadTicket(); // reload to get the new message
    } catch (err) {
      alert('Failed to send reply: ' + err.message);
    } finally {
      setReplying(false);
    }
  };

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    try {
      await communicationsApi.updateStatus(id, newStatus);
      setTicket({ ...ticket, status: newStatus });
    } catch (err) {
      alert('Failed to update status');
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>Loading thread...</div>;
  if (!ticket) return null;

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container" style={{ maxWidth: 900 }}>
        <PageHeader
          badge={{ label: 'SUPPORT', className: 'badge-blue', icon: <MessageCircle size={14} /> }}
          title={ticket.subject}
          subtitle={`Reported by ${ticket.user?.fullName || ticket.user?.profile?.firstName + ' ' + ticket.user?.profile?.lastName || 'Anonymous'}`}
        >
          <Link to="/communications" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Back to List
          </Link>
        </PageHeader>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
          
          <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '600px' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', borderTopLeftRadius: 12, borderTopRightRadius: 12 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a' }}>Conversation Thread</h3>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
              {ticket.messages?.map((msg, idx) => {
                const isAdmin = msg.sender?.roleId === 1 || msg.sender?.roleId === 2;
                return (
                  <div key={msg.id || idx} style={{ display: 'flex', gap: 12, flexDirection: isAdmin ? 'row-reverse' : 'row' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: isAdmin ? '#e0e7ff' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isAdmin ? '#4f46e5' : '#64748b', flexShrink: 0 }}>
                      <User size={18} />
                    </div>
                    <div style={{ maxWidth: '75%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexDirection: isAdmin ? 'row-reverse' : 'row' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569' }}>
                          {isAdmin ? 'Admin' : (msg.sender?.fullName || 'User')}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          {formatDate(msg.createdAt)}
                        </span>
                      </div>
                      <div style={{ 
                        background: isAdmin ? '#4f46e5' : '#f8fafc', 
                        color: isAdmin ? '#fff' : '#334155',
                        padding: '12px 16px', 
                        borderRadius: 12,
                        borderTopLeftRadius: isAdmin ? 12 : 4,
                        borderTopRightRadius: isAdmin ? 4 : 12,
                        border: isAdmin ? 'none' : '1px solid #e2e8f0',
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
                  className="input" 
                  style={{ flex: 1 }}
                  placeholder="Type your reply here..." 
                  value={replyMessage}
                  onChange={e => setReplyMessage(e.target.value)}
                  disabled={ticket.status === 'closed'}
                />
                <button type="submit" className="btn btn-primary" disabled={replying || ticket.status === 'closed' || !replyMessage.trim()}>
                  {replying ? 'Sending...' : <><Send size={16} /> Send</>}
                </button>
              </form>
              {ticket.status === 'closed' && (
                <p style={{ margin: '12px 0 0', fontSize: '0.85rem', color: '#ef4444', textAlign: 'center' }}>This ticket is closed. You cannot reply.</p>
              )}
            </div>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1rem', color: '#0f172a' }}>Ticket Details</h3>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: 4, fontWeight: 500 }}>Status</label>
              <select className="input" value={ticket.status} onChange={handleStatusChange} style={{ padding: '8px 12px' }}>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: 4, fontWeight: 500 }}>Category</label>
              <div style={{ color: '#334155', fontWeight: 500 }}>{ticket.category || 'General'}</div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: 4, fontWeight: 500 }}>User Email</label>
              <div style={{ color: '#334155' }}>{ticket.user?.email || 'Anonymous'}</div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginBottom: 4, fontWeight: 500 }}>Created At</label>
              <div style={{ color: '#334155' }}>{formatDate(ticket.createdAt)}</div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
