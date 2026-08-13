import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, CheckCircle, AlertTriangle, XCircle, Clock, BookOpen, ArrowRight, Database, Activity, Briefcase, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../utils';
import { apiService } from '../../services/api';

const statusIcon = { success: CheckCircle, warning: AlertTriangle, error: XCircle };
const statusStyle = { success: 'badge-green', warning: 'badge-amber', error: 'badge-red' };

export default function AdminDashboard() {
  const { syncLogs, lastSync, isSyncing, triggerSync } = useApp();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await apiService.get('/admin/stats');
      setStats(res);
    } catch (err) {
      console.error('Failed to load stats', err);
    } finally {
      setLoading(false);
    }
  };

  const lastLog = syncLogs[0];
  const syncOk = lastLog?.status === 'success';

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">

        <div className="page-header">
          <div className="badge badge-teal mb-16">Admin Portal</div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Monitor system activity and manage content.</p>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid-4 stagger mb-32">
          {[
            { label: 'Total Courses', value: stats?.courses?.total || 0, color: '#8b5cf6', sub: 'in database' },
            { label: 'Active Vacancies', value: stats?.vacancies?.published || 0, color: '#10b981', sub: 'currently accepting apps' },
            { label: 'Total Applicants', value: stats?.applicants?.total || 0, color: '#0ea5e9', sub: 'across all jobs' },
            { label: 'Total Users', value: stats?.users?.total || 0, color: '#f59e0b', sub: 'registered accounts' },
          ].map(({ label, value, color, sub }) => (
            <div key={label} className="card" style={{ padding: '24px' }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#64748b', marginBottom: 10 }}>{label}</p>
              <p style={{ fontSize: '2.2rem', fontWeight: 700, color, lineHeight: 1, marginBottom: 6 }}>
                {loading ? '...' : value}
              </p>
              <p style={{ fontSize: '0.78rem', color: '#64748b' }}>{sub}</p>
            </div>
          ))}
        </div>

        {/* ── Sync control panel ── */}
        <div className="card mb-24" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <Database size={18} color="#8b5cf6" />
                <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', fontSize: '1rem' }}>LMS Synchronisation</h3>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: 6 }}>
                Last synced: <strong style={{ color: '#030359' }}>{formatDateTime(lastSync)}</strong>
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Status:</span>
                <span className={`badge ${syncOk ? 'badge-green' : 'badge-amber'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  {syncOk ? <CheckCircle size={11} /> : <AlertTriangle size={11} />}
                  {lastLog?.status || 'unknown'}
                </span>
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={triggerSync}
              disabled={isSyncing}
              style={{ minWidth: 160, justifyContent: 'center' }}
            >
              <RefreshCw size={15} style={{ animation: isSyncing ? 'spin 0.8s linear infinite' : 'none' }} />
              {isSyncing ? 'Syncing…' : 'Refresh Now'}
            </button>
          </div>
        </div>

        {/* ── Quick nav ── */}
        <div className="grid-2 mb-32">
          <Link to="/admin/courses" style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <BookOpen size={22} color="#8b5cf6" />
              </div>
              <div style={{ flex: 1 }}>
                <p className="admin-topic" style={{ fontWeight: 700, marginBottom: 3 }}>Manage Courses</p>
                <p style={{ fontSize: '0.82rem', color: '#64748b' }}>Search, edit enrichments, view all LMS courses</p>
              </div>
              <ArrowRight size={16} color="#8b5cf6" />
            </div>
          </Link>
          <Link to="/admin/logs" style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(14,165,233,0.12)', border: '1px solid rgba(14,165,233,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Activity size={22} color="#0ea5e9" />
              </div>
              <div style={{ flex: 1 }}>
                <p className="admin-topic" style={{ fontWeight: 700, marginBottom: 3 }}>Sync Logs</p>
                <p style={{ fontSize: '0.82rem', color: '#64748b' }}>View history, errors, and sync durations</p>
              </div>
              <ArrowRight size={16} color="#0ea5e9" />
            </div>
          </Link>
        </div>

        {/* ── Recruitment Management ── */}
        <div className="grid-2 mb-32">
          <Link to="/admin/vacancies" style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Briefcase size={22} color="#22c55e" />
              </div>
              <div style={{ flex: 1 }}>
                <p className="admin-topic" style={{ fontWeight: 700, marginBottom: 3 }}>Manage Vacancies</p>
                <p style={{ fontSize: '0.82rem', color: '#64748b' }}>Create, publish, and manage job openings</p>
              </div>
              <ArrowRight size={16} color="#22c55e" />
            </div>
          </Link>
          <Link to="/admin/tenders" style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FileText size={22} color="#f97316" />
              </div>
              <div style={{ flex: 1 }}>
                <p className="admin-topic" style={{ fontWeight: 700, marginBottom: 3 }}>Manage Tenders</p>
                <p style={{ fontSize: '0.82rem', color: '#64748b' }}>Create, publish, and manage tender opportunities</p>
              </div>
              <ArrowRight size={16} color="#f97316" />
            </div>
          </Link>
        </div>

      </div>
    </div>
  );
}
