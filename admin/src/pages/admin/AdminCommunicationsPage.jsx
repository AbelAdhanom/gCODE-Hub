import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle, Search, Eye } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { communicationsApi } from '../../services/communicationsApi';
import { formatDate } from '../../utils';

export default function AdminCommunicationsPage() {
  const { t } = useTranslation();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await communicationsApi.getAll();
      setTickets(Array.isArray(data) ? data : data?.data ?? []);
    } catch (err) {
      console.error('Failed to load communications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const filtered = useMemo(() => {
    return tickets.filter(t => {
      const q = search.toLowerCase();
      return !search || 
        t.subject?.toLowerCase().includes(q) || 
        t.user?.email?.toLowerCase().includes(q) || 
        t.user?.fullName?.toLowerCase().includes(q);
    });
  }, [tickets, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedTickets = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open': return <span className="badge badge-orange">Open</span>;
      case 'in_progress': return <span className="badge badge-blue">In Progress</span>;
      case 'resolved': return <span className="badge badge-green">Resolved</span>;
      case 'closed': return <span className="badge badge-slate">Closed</span>;
      default: return <span className="badge badge-slate">{status}</span>;
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'SUPPORT', className: 'badge-blue', icon: <MessageCircle size={14} /> }}
          title={t('admin.communication.title', 'Communications & Feedback')}
          subtitle={t('admin.communication.subtitle', 'Manage user feedback, support tickets, and direct messages')}
        />

        <div style={{ marginBottom: 20 }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by subject, email, or name..." style={{ maxWidth: 400 }} />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Loading communications...</div>
        ) : filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="admin-course-table" style={{ width: '100%' }}>
              <thead className="admin-course-table-head">
                <tr>
                  <th>{t('admin.communication.subject', 'Subject')}</th>
                  <th>{t('admin.auditLog.user', 'User')}</th>
                  <th>{t('admin.faq.category', 'Category')}</th>
                  <th>{t('admin.dashboard.status', 'Status')}</th>
                  <th>{t('admin.communication.date', 'Submitted')}</th>
                  <th style={{ textAlign: 'right' }}>{t('admin.dashboard.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTickets.map(ticket => (
                  <tr key={ticket.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#030359' }}>{ticket.subject}</div>
                    </td>
                    <td>
                      <div style={{ color: '#0f172a', fontWeight: 500 }}>{ticket.user?.fullName || ticket.user?.profile?.firstName + ' ' + ticket.user?.profile?.lastName || 'Anonymous'}</div>
                      <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{ticket.user?.email || 'N/A'}</div>
                    </td>
                    <td style={{ color: '#64748b' }}>{ticket.category || 'General'}</td>
                    <td>{getStatusBadge(ticket.status)}</td>
                    <td style={{ color: '#64748b', fontSize: '0.85rem' }}>{formatDate(ticket.createdAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <Link to={`/communications/${ticket.id}`} className="btn btn-ghost btn-sm" title="View & Reply">
                          <Eye size={14} /> View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: '#94a3b8' }}>No communications found.</p>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 32 }}>
            <button className="btn btn-secondary btn-sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Previous</button>
            <span style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>Page {currentPage} of {totalPages}</span>
            <button className="btn btn-secondary btn-sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
