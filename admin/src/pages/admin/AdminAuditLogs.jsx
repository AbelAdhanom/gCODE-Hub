import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldAlert, RefreshCw, Activity, Search } from 'lucide-react';
import { apiService } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';

export default function AdminAuditLogs() {
  const { t } = useTranslation();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await apiService.get('/v1/admin/audit-logs?limit=100');
      setLogs(res.data?.data || res.data || []);
      setError('');
    } catch (err) {
      console.error('Failed to load audit logs', err);
      setError('Failed to load audit logs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.action === filter);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).format(new Date(dateString));
  };

  const getActionBadge = (action) => {
    const colors = {
      create: 'badge-blue',
      update: 'badge-orange',
      delete: 'badge-red',
      login: 'badge-green',
      logout: 'badge-gray',
      export: 'badge-purple'
    };
    return <span className={`badge ${colors[action] || 'badge-gray'}`}>{action}</span>;
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'SECURITY', className: 'badge-red' }}
          title={t('admin.auditLog.title', 'Audit Logs')}
          subtitle={t('admin.auditLog.subtitle', 'System activity and security events')}
        >
          <button 
            className="btn btn-primary btn-sm"
            onClick={loadLogs}
            disabled={loading}
          >
            <RefreshCw size={14} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
            {loading ? t('admin.auditLog.refreshing', 'Refreshing...') : t('admin.auditLog.refresh', 'Refresh')}
          </button>
          <Link to="/" className="btn btn-ghost btn-sm">← {t('admin.sidebar.dashboard', 'Dashboard')}</Link>
        </PageHeader>

        {error && (
          <div className="alert alert-error mb-24">
            <ShieldAlert size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {['all', 'create', 'update', 'delete', 'login', 'logout'].map(f => (
            <button
              key={f}
              className={`tab-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
              style={{ textTransform: 'capitalize' }}
            >
              {f}
            </button>
          ))}
        </div>

        {loading && logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
            Loading audit logs...
          </div>
        ) : (
          <div className="card">
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('admin.auditLog.date', 'Date & Time')}</th>
                    <th>{t('admin.auditLog.user', 'User')}</th>
                    <th>{t('admin.auditLog.action', 'Action')}</th>
                    <th>{t('admin.auditLog.entity', 'Entity')}</th>
                    <th>{t('admin.auditLog.ipAddress', 'IP Address')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.length > 0 ? (
                    filteredLogs.map(log => (
                      <tr key={log.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                            {formatDate(log.createdAt)}
                          </span>
                        </td>
                        <td>
                          {log.user ? (
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 500, color: '#f8fafc' }}>{log.user.fullName}</span>
                              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{log.user.email}</span>
                            </div>
                          ) : (
                            <span style={{ color: '#64748b', fontStyle: 'italic' }}>System</span>
                          )}
                        </td>
                        <td>{getActionBadge(log.action)}</td>
                        <td>
                          <span style={{ fontWeight: 500, color: '#f8fafc' }}>{log.entity}</span>
                          {log.entityId && (
                            <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>
                              ID: {log.entityId.substring(0, 8)}...
                            </div>
                          )}
                        </td>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#94a3b8' }}>
                            {log.ipAddress || 'Unknown'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        {t('admin.auditLog.noLogs', 'No audit logs found for the selected filter.')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
