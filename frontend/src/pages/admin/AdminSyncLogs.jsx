import { Link } from 'react-router-dom';
import { CheckCircle, AlertTriangle, XCircle, RefreshCw, ArrowLeft, Clock, Activity } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../utils';

const statusIcon = { success: CheckCircle, warning: AlertTriangle, error: XCircle };
const statusBadge = { success: 'badge-green', warning: 'badge-amber', error: 'badge-red' };
const statusColor = { success: '#6ee7b7', warning: '#fcd34d', error: '#fca5a5' };

export default function AdminSyncLogs() {
  const { syncLogs, triggerSync, isSyncing, lastSync } = useApp();

  const successCount = syncLogs.filter(l => l.status === 'success').length;
  const errorCount   = syncLogs.filter(l => l.status === 'error').length;
  const warnCount    = syncLogs.filter(l => l.status === 'warning').length;
  const avgDuration  = (syncLogs.reduce((s, l) => s + parseFloat(l.duration), 0) / syncLogs.length).toFixed(1);

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">

        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <Link to="/admin" className="btn btn-ghost btn-sm"><ArrowLeft size={15} /> Dashboard</Link>
          <Link to="/admin/courses" className="btn btn-ghost btn-sm">Course List</Link>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="badge badge-sky mb-16">Admin</div>
            <h1 className="page-title">Sync Error & Status Log</h1>
            <p className="page-subtitle">Full history of LMS synchronisation attempts, outcomes, and timing.</p>
          </div>
          <button className="btn btn-primary" onClick={triggerSync} disabled={isSyncing} style={{ alignSelf: 'flex-start' }}>
            <RefreshCw size={15} style={{ animation: isSyncing ? 'spin 0.8s linear infinite' : 'none' }} />
            {isSyncing ? 'Syncing…' : 'Sync Now'}
          </button>
        </div>

        {isSyncing && (
          <div className="alert alert-info mb-24">
            <RefreshCw size={15} style={{ animation: 'spin 0.8s linear infinite', flexShrink: 0 }} />
            <span>Sync in progress — fetching latest course data from LMS…</span>
          </div>
        )}

        {/* Summary stat cards */}
        <div className="grid-4 mb-32">
          {[
            { label: 'Total Runs',  value: syncLogs.length, color: '#a78bfa', sub: 'all time' },
            { label: 'Successful',  value: successCount,    color: '#6ee7b7', sub: `${Math.round(successCount / syncLogs.length * 100)}% success rate` },
            { label: 'Warnings',    value: warnCount,       color: '#fcd34d', sub: 'partial syncs' },
            { label: 'Errors',      value: errorCount,      color: '#fca5a5', sub: 'failed syncs' },
          ].map(({ label, value, color, sub }) => (
            <div key={label} className="card" style={{ padding: '22px' }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#64748b', marginBottom: 10 }}>{label}</p>
              <p style={{ fontSize: '2rem', fontWeight: 700, color, lineHeight: 1, marginBottom: 6 }}>{value}</p>
              <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{sub}</p>
            </div>
          ))}
        </div>

        {/* Full log table */}
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={16} color="#8b5cf6" />
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>Full Sync History</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#64748b' }}>
              <Clock size={12} />
              Avg duration: <strong style={{ color: '#94a3b8' }}>{avgDuration}s</strong>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Timestamp</th>
                  <th>Status</th>
                  <th>Message</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {syncLogs.map((log, idx) => {
                  const Icon = statusIcon[log.status];
                  const dur = parseFloat(log.duration);
                  const isSlowOrError = dur > 5 || log.status === 'error';
                  return (
                    <tr key={log.id}>
                      <td style={{ color: '#475569', fontSize: '0.78rem', fontFamily: 'monospace' }}>
                        {String(syncLogs.length - idx).padStart(3, '0')}
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#94a3b8' }}>
                        {formatDateTime(log.timestamp)}
                      </td>
                      <td>
                        <span className={`badge ${statusBadge[log.status]}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Icon size={11} /> {log.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.875rem', color: statusColor[log.status] || '#cbd5e1' }}>
                        {log.message}
                      </td>
                      <td>
                        <span style={{
                          fontFamily: 'monospace', fontSize: '0.82rem',
                          color: dur > 10 ? '#fca5a5' : dur > 5 ? '#fcd34d' : '#6ee7b7',
                          fontWeight: isSlowOrError ? 600 : 400,
                        }}>
                          {log.duration}
                          {dur > 5 && <span style={{ marginLeft: 6, fontSize: '0.7rem', opacity: 0.7 }}>⚠ slow</span>}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info box */}
        <div className="card mt-24" style={{ padding: '22px', border: '1px solid rgba(124,58,237,0.15)' }}>
          <h4 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 10, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={14} color="#8b5cf6" /> About Automatic Sync
          </h4>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.8 }}>
            The LMS sync runs automatically every <strong style={{ color: '#e2e8f0' }}>24 hours at 08:00 EAT</strong> (East Africa Time, UTC+3).
            You can trigger a manual sync at any time using the <strong style={{ color: '#e2e8f0' }}>"Sync Now"</strong> button above.
            If a sync fails, the previous course data remains in place — no data is lost.
            Durations over 5 seconds are flagged as slow. Errors should be investigated with your LMS administrator.
          </p>
        </div>

      </div>
    </div>
  );
}
