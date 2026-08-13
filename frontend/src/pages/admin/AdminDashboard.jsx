import { Link } from 'react-router-dom';
import { RefreshCw, CheckCircle, AlertTriangle, XCircle, Clock, BookOpen, ArrowRight, Database, Activity } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../utils';

const statusIcon = { success: CheckCircle, warning: AlertTriangle, error: XCircle };
const statusStyle = { success: 'badge-green', warning: 'badge-amber', error: 'badge-red' };

export default function AdminDashboard() {
  const { courses, syncLogs, lastSync, isSyncing, triggerSync } = useApp();

  const totalEnrolled = courses.reduce((s, c) => s + c.enrolled, 0);
  const fullCourses = courses.filter(c => c.status === 'full').length;
  const activeCourses = courses.filter(c => c.status === 'active').length;
  const lastLog = syncLogs[0];
  const syncOk = lastLog?.status === 'success';

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">

        <div className="page-header">
          <div className="badge badge-teal mb-16">Admin Portal</div>
          <h1 className="page-title">LMS Sync Dashboard</h1>
          <p className="page-subtitle">Monitor LMS synchronisation, manage course enrichments, and review sync logs.</p>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid-4 stagger mb-32">
          {[
            { label: 'Total Courses', value: courses.length, color: '#8b5cf6', sub: 'pulled from LMS' },
            { label: 'Active Courses', value: activeCourses, color: '#10b981', sub: 'currently running' },
            { label: 'Total Enrolled', value: totalEnrolled, color: '#0ea5e9', sub: 'across all courses' },
            { label: 'Full Courses', value: fullCourses, color: '#f59e0b', sub: 'at capacity' },
          ].map(({ label, value, color, sub }) => (
            <div key={label} className="card" style={{ padding: '24px' }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#64748b', marginBottom: 10 }}>{label}</p>
              <p style={{ fontSize: '2.2rem', fontWeight: 700, color, lineHeight: 1, marginBottom: 6 }}>{value}</p>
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

          {isSyncing && (
            <div className="alert alert-info mt-16">
              <RefreshCw size={15} style={{ flexShrink: 0, animation: 'spin 0.8s linear infinite' }} />
              <span>Fetching latest course data from LMS — this usually takes 1–3 seconds…</span>
            </div>
          )}

          {!isSyncing && lastLog && (
            <div style={{
              marginTop: 16, padding: '10px 14px',
              background: syncOk ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)',
              border: `1px solid ${syncOk ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
              borderRadius: 8, fontSize: '0.82rem',
              color: syncOk ? '#6ee7b7' : '#fcd34d',
            }}>
              Last run: {lastLog.message} — completed in {lastLog.duration}
            </div>
          )}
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
                <p style={{ fontSize: '0.82rem', color: '#64748b' }}>Search, edit enrichments, view all {courses.length} LMS courses</p>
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
                <p style={{ fontSize: '0.82rem', color: '#64748b' }}>View history, errors, and sync durations ({syncLogs.length} entries)</p>
              </div>
              <ArrowRight size={16} color="#0ea5e9" />
            </div>
          </Link>
        </div>

        {/* ── Recent sync activity table ── */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={16} color="#8b5cf6" />
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>Recent Sync Activity</h3>
            </div>
            <Link to="/admin/logs" className="btn btn-ghost btn-sm">View all <ArrowRight size={13} /></Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{
                    color: '#ffffff',
                    background: '#030359',
                    fontWeight: 800,
                    borderBottom: '2px solid #f27c22',
                    padding: '14px 16px',
                    fontSize: '0.78rem',
                    letterSpacing: '0.05em',
                  }}>Timestamp</th>
                  <th style={{
                    color: '#ffffff',
                    background: '#030359',
                    fontWeight: 800,
                    borderBottom: '2px solid #f27c22',
                    padding: '14px 16px',
                    fontSize: '0.78rem',
                    letterSpacing: '0.05em',
                  }}>Status</th>
                  <th style={{
                    color: '#ffffff',
                    background: '#030359',
                    fontWeight: 800,
                    borderBottom: '2px solid #f27c22',
                    padding: '14px 16px',
                    fontSize: '0.78rem',
                    letterSpacing: '0.05em',
                  }}>Message</th>
                  <th style={{
                    color: '#ffffff',
                    background: '#030359',
                    fontWeight: 800,
                    borderBottom: '2px solid #f27c22',
                    padding: '14px 16px',
                    fontSize: '0.78rem',
                    letterSpacing: '0.05em',
                  }}>Duration</th>
                </tr>
              </thead>
              <tbody>
                {syncLogs.slice(0, 5).map(log => {
                  const Icon = statusIcon[log.status];
                  return (
                    <tr key={log.id}>
                      <td style={{
                        fontFamily: 'monospace',
                        fontSize: '0.9rem',
                        color: '#1e293b',
                        background: '#ffffff',
                        fontWeight: 600,
                      }}>{formatDateTime(log.timestamp)}</td>
                      <td style={{ background: '#ffffff' }}>
                        <span className={`badge ${statusStyle[log.status]}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Icon size={11} /> {log.status}
                        </span>
                      </td>
                      <td style={{
                        fontSize: '0.92rem',
                        color: log.status === 'error' ? '#b91c1c' : '#1e293b',
                        background: '#ffffff',
                        fontWeight: 600,
                      }}>{log.message}</td>
                      <td style={{
                        fontFamily: 'monospace',
                        fontSize: '0.9rem',
                        color: parseFloat(log.duration) > 5 ? '#b45309' : '#1e293b',
                        background: '#ffffff',
                        fontWeight: 700,
                      }}>{log.duration}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
