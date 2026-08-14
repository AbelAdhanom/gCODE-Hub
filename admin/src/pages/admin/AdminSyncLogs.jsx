import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, AlertCircle, CheckCircle2, Clock, Activity } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';

/**
 * GCH-148: Sync Status Dashboard
 * GCH-152: View Sync Error/Status Log
 */
export default function AdminSyncLogs() {
  const { syncLogs: mockLogs, lastSync, triggerSync, isSyncing } = useApp();
  const [logs, setLogs] = useState(mockLogs || []);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [useApiData, setUseApiData] = useState(false);

  useEffect(() => {
    // Try to fetch from API, fallback to mock data
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('admin_auth_token');
      
      if (!token) {
        // Use mock data if no token
        setLogs(mockLogs || []);
        setLoading(false);
        return;
      }

      // Fetch sync status
      const statusRes = await fetch('/api/v1/admin/lms/sync/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (statusRes.ok) {
        const statusData = await statusRes.json();
        setStatus(statusData.data);
        setUseApiData(true);
      }

      // Fetch sync logs
      const logsRes = await fetch(
        `/api/v1/admin/lms/sync/logs?limit=50&status=${filter === 'all' ? '' : filter}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setLogs(logsData.data || []);
      } else {
        setLogs(mockLogs || []);
      }

      // Fetch statistics
      const statsRes = await fetch('/api/v1/admin/lms/sync/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.data);
      }
    } catch (error) {
      console.warn('API not available, using mock data:', error);
      setLogs(mockLogs || []);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    if (useApiData) {
      try {
        const token = localStorage.getItem('admin_auth_token');
        const response = await fetch('/api/v1/admin/lms/sync/trigger', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        
        if (data.success) {
          alert('✅ Sync triggered successfully! Check logs for progress.');
          fetchData();
        } else {
          alert(`❌ Sync failed: ${data.message}`);
        }
      } catch (error) {
        alert(`❌ Error: ${error.message}`);
      }
    } else {
      // Use mock trigger
      await triggerSync();
    }
  };

  const formatTime = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleString();
  };

  const formatDuration = (duration) => {
    if (!duration) return '—';
    return typeof duration === 'string' ? duration : `${duration}s`;
  };

  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.status === filter);

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'LOGS', className: 'badge-orange' }}
          title="Sync Logs & Status Dashboard"
          subtitle={useApiData ? "LMS synchronization history from backend" : "LMS synchronization history (mock data)"}
        >
          <button 
            className="btn btn-primary btn-sm"
            onClick={handleSync}
            disabled={isSyncing}
          >
            <RefreshCw size={14} style={{ animation: isSyncing ? 'spin 0.8s linear infinite' : 'none' }} />
            {isSyncing ? 'Syncing…' : 'Sync Now'}
          </button>
          <Link to="/" className="btn btn-ghost btn-sm">← Dashboard</Link>
        </PageHeader>

        {/* Sync Status Alert */}
        {status?.isSyncing || isSyncing ? (
          <div className="alert alert-info mb-24">
            <RefreshCw size={15} style={{ animation: 'spin 0.8s linear infinite', flexShrink: 0 }} />
            <span>Sync in progress — syncing courses from LMS…</span>
          </div>
        ) : null}

        {/* Stats Grid - Show if API data available */}
        {stats && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
            marginBottom: 32
          }}>
            <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
              <Activity size={24} color="#8b5cf6" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ffffff', marginBottom: 4 }}>
                {stats.totalSyncs}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>TOTAL SYNCS</div>
            </div>

            <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
              <CheckCircle2 size={24} color="#10b981" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#10b981', marginBottom: 4 }}>
                {stats.successfulSyncs}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>SUCCESS RATE: {stats.successRate}</div>
            </div>

            <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
              <AlertCircle size={24} color="#ef4444" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ef4444', marginBottom: 4 }}>
                {stats.failedSyncs}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>FAILED SYNCS</div>
            </div>

            <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
              <Clock size={24} color="#f59e0b" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f59e0b', marginBottom: 4 }}>
                {stats.averageDuration}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>AVG DURATION</div>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        {filteredLogs.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {['all', 'success', 'error', 'in_progress'].map(f => (
              <button
                key={f}
                className={`tab-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? '📋 All' : f === 'success' ? '✅ Success' : f === 'error' ? '❌ Error' : '⏳ In Progress'}
                <span style={{
                  marginLeft: 6, fontSize: '0.7rem', fontWeight: 700,
                  color: filter === f ? 'rgba(255,255,255,0.7)' : '#64748b',
                }}>
                  {filteredLogs.length}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Logs Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
            Loading sync logs...
          </div>
        ) : filteredLogs.length > 0 ? (
          <div className="card">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ textAlign: 'left', padding: 12, fontSize: '0.875rem', fontWeight: 600 }}>Timestamp</th>
                  <th style={{ textAlign: 'left', padding: 12, fontSize: '0.875rem', fontWeight: 600 }}>Status</th>
                  <th style={{ textAlign: 'left', padding: 12, fontSize: '0.875rem', fontWeight: 600 }}>Message</th>
                  <th style={{ textAlign: 'center', padding: 12, fontSize: '0.875rem', fontWeight: 600 }}>Processed</th>
                  <th style={{ textAlign: 'center', padding: 12, fontSize: '0.875rem', fontWeight: 600 }}>Success</th>
                  <th style={{ textAlign: 'center', padding: 12, fontSize: '0.875rem', fontWeight: 600 }}>Failed</th>
                  <th style={{ textAlign: 'right', padding: 12, fontSize: '0.875rem', fontWeight: 600 }}>Duration</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map(log => (
                  <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: 12, fontSize: '0.875rem', fontFamily: 'monospace', color: '#94a3b8' }}>
                      {formatTime(log.timestamp || log.startTime)}
                    </td>
                    <td style={{ padding: 12 }}>
                      <span className={`badge badge-${
                        log.status === 'success' ? 'green' : 
                        log.status === 'error' ? 'red' : 
                        'amber'
                      }`}>
                        {log.status === 'success' ? '✅ Success' : log.status === 'error' ? '❌ Error' : '⏳ In Progress'}
                      </span>
                    </td>
                    <td style={{ padding: 12, fontSize: '0.875rem', color: '#cbd5e1' }}>
                      {log.message || (log.errorMessage && <span style={{ color: '#ef4444' }}>⚠️ {log.errorMessage}</span>)}
                    </td>
                    <td style={{ padding: 12, textAlign: 'center', fontSize: '0.875rem' }}>
                      {log.itemsProcessed || 0}
                    </td>
                    <td style={{ padding: 12, textAlign: 'center', fontSize: '0.875rem', color: '#10b981', fontWeight: 600 }}>
                      {log.itemsSucceeded || 0}
                    </td>
                    <td style={{ padding: 12, textAlign: 'center', fontSize: '0.875rem', color: log.itemsFailed ? '#ef4444' : '#64748b' }}>
                      {log.itemsFailed || 0}
                    </td>
                    <td style={{ padding: 12, textAlign: 'right', fontSize: '0.875rem', color: '#64748b' }}>
                      {formatDuration(log.duration)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <Activity size={36} style={{ margin: '0 auto 16px', opacity: 0.25 }} />
            <p style={{ color: '#94a3b8', marginBottom: 16 }}>No sync logs found</p>
            <button className="btn btn-primary btn-sm" onClick={handleSync}>
              Trigger First Sync
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
