import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, CheckCircle, AlertTriangle, BookOpen, ArrowRight, Database, Activity, Briefcase, FileText, Package, MessageSquare, CalendarDays, Newspaper, Users, TrendingUp, Clock, Bell } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import { formatDateTime } from '../../utils';
import { apiService } from '../../services/api';
import { productsApi } from '../../services/productsApi';
import { servicesApi } from '../../services/servicesApi';

export default function AdminDashboard() {
  const { syncLogs = [], lastSync, isSyncing, triggerSync } = useApp() || {};
  const [stats, setStats] = useState({
    courses: { total: 0 },
    vacancies: { published: 0 },
    applicants: { total: 0 },
    users: { total: 0 },
    products: { total: 0 },
    services: { total: 0 },
    events: { total: 0 },
    news: { total: 0 },
    consultations: { total: 0 },
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch real data from APIs
      const [productsData, servicesData] = await Promise.allSettled([
        productsApi.getAll({ limit: 100 }),
        servicesApi.getAll({ limit: 100 }),
      ]);

      const productsCount = productsData.status === 'fulfilled' ? 
        (Array.isArray(productsData.value) ? productsData.value.length : productsData.value?.data?.length || 0) : 0;
      const servicesCount = servicesData.status === 'fulfilled' ? 
        (Array.isArray(servicesData.value) ? servicesData.value.length : servicesData.value?.data?.length || 0) : 0;

      // Use mock data for now for other stats
      setStats({
        courses: { total: 12 },
        vacancies: { published: 5 },
        applicants: { total: 45 },
        users: { total: 156 },
        products: { total: productsCount },
        services: { total: servicesCount },
        events: { total: 8 },
        news: { total: 15 },
        consultations: { total: 23 },
      });

      // Mock recent activity
      setRecentActivity([
        { type: 'product', message: 'New product added: Professional Laptop', time: '2 hours ago', icon: Package },
        { type: 'service', message: 'New training service: Web Development Bootcamp', time: '5 hours ago', icon: BookOpen },
        { type: 'consultation', message: 'New consultation request received', time: '1 day ago', icon: MessageSquare },
        { type: 'event', message: 'Upcoming event: Tech Summit 2024', time: '2 days ago', icon: CalendarDays },
        { type: 'news', message: 'New article published: AI Trends in 2024', time: '3 days ago', icon: Newspaper },
      ]);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
      setStats({
        courses: { total: 0 },
        vacancies: { published: 0 },
        applicants: { total: 0 },
        users: { total: 0 },
        products: { total: 0 },
        services: { total: 0 },
        events: { total: 0 },
        news: { total: 0 },
        consultations: { total: 0 },
      });
    } finally {
      setLoading(false);
    }
  };

  const lastLog = syncLogs && syncLogs.length > 0 ? syncLogs[0] : null;
  const syncOk = lastLog?.status === 'success';

  const quickActions = [
    { label: 'Add Product', to: '/products/create', icon: Package, color: '#8b5cf6' },
    { label: 'Add Service', to: '/services/create', icon: BookOpen, color: '#10b981' },
    { label: 'Create Event', to: '/events/create', icon: CalendarDays, color: '#f59e0b' },
    { label: 'Publish News', to: '/news/create', icon: Newspaper, color: '#0ea5e9' },
  ];

  const statCards = [
    { label: 'Total Products', value: stats?.products?.total || 0, color: '#8b5cf6', sub: 'in catalog', icon: Package },
    { label: 'Total Services', value: stats?.services?.total || 0, color: '#10b981', sub: 'available', icon: BookOpen },
    { label: 'Active Vacancies', value: stats?.vacancies?.published || 0, color: '#22c55e', sub: 'currently accepting apps', icon: Briefcase },
    { label: 'Total Events', value: stats?.events?.total || 0, color: '#f59e0b', sub: 'scheduled', icon: CalendarDays },
    { label: 'News Articles', value: stats?.news?.total || 0, color: '#0ea5e9', sub: 'published', icon: Newspaper },
    { label: 'Consultations', value: stats?.consultations?.total || 0, color: '#6366f1', sub: 'requests', icon: MessageSquare },
    { label: 'Total Users', value: stats?.users?.total || 0, color: '#ec4899', sub: 'registered accounts', icon: Users },
    { label: 'Total Applicants', value: stats?.applicants?.total || 0, color: '#14b8a6', sub: 'across all jobs', icon: TrendingUp },
  ];

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'ADMIN PORTAL', className: 'badge-orange' }}
          title="Admin Dashboard"
          subtitle="Monitor system activity and manage content."
        >
          <button
            className="btn btn-secondary btn-sm"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <RefreshCw size={14} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
            Refresh
          </button>
        </PageHeader>

        {/* ── Quick Actions ── */}
        <div className="card mb-24" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#030359', marginBottom: 16 }}>Quick Actions</h3>
          <div className="grid-4">
            {quickActions.map((action) => (
              <Link 
                key={action.to} 
                to={action.to} 
                style={{ textDecoration: 'none' }}
              >
                <div className="card" style={{ 
                  padding: '16px', 
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  border: '1px solid rgba(255,255,255,0.08)'
                }}>
                  <div style={{ 
                    width: 40, 
                    height: 40, 
                    borderRadius: 10, 
                    background: `${action.color}20`, 
                    border: `1px solid ${action.color}40`,
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    margin: '0 auto 12px'
                  }}>
                    <action.icon size={18} color={action.color} />
                  </div>
                  <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#030359', marginBottom: 4 }}>
                    {action.label}
                  </p>
                  <p style={{ fontSize: '0.72rem', color: '#64748b' }}>
                    Create new
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid-4 stagger mb-32">
          {statCards.map(({ label, value, color, sub, icon: Icon }) => (
            <div key={label} className="card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <Icon size={18} color={color} />
                <span style={{ fontSize: '0.7rem', fontWeight: 600, color: color, padding: '4px 8px', borderRadius: 6, background: `${color}20` }}>
                  {loading ? '...' : value}
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#030359', marginBottom: 4 }}>{label}</p>
              <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{sub}</p>
            </div>
          ))}
        </div>

        {/* ── Recent Activity ── */}
        <div className="card mb-24" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#030359', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} color="#8b5cf6" />
              Recent Activity
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Last 7 days</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {recentActivity.map((activity, index) => (
              <div key={index} style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 12, 
                padding: '12px', 
                borderRadius: 8, 
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)'
              }}>
                <div style={{ 
                  width: 36, 
                  height: 36, 
                  borderRadius: 8, 
                  background: 'rgba(139,92,246,0.1)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}>
                  <activity.icon size={16} color="#8b5cf6" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.85rem', fontWeight: 500, color: '#030359', marginBottom: 2 }}>
                    {activity.message}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} />
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Management Sections ── */}
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#030359', marginBottom: 16 }}>Management Sections</h3>
        <div className="grid-3 mb-32">
          {[
            { label: 'Products Management', desc: 'Manage products and physical items', to: '/products', icon: Package, color: '#8b5cf6' },
            { label: 'Service Management', desc: 'Manage consultancy and training services', to: '/services', icon: BookOpen, color: '#10b981' },
            { label: 'Consultation Requests', desc: 'Manage user consultation inquiries', to: '/services/consultancy/requests', icon: MessageSquare, color: '#6366f1' },
            { label: 'Vacancies Management', desc: 'Create and manage job openings', to: '/vacancies', icon: Briefcase, color: '#22c55e' },
            { label: 'Events Management', desc: 'Schedule and manage events', to: '/events', icon: CalendarDays, color: '#f59e0b' },
            { label: 'News Management', desc: 'Publish and manage news articles', to: '/news', icon: Newspaper, color: '#0ea5e9' },
          ].map(({ label, desc, to, icon: Icon, color }) => (
            <Link key={to} to={to} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ 
                padding: '20px', 
                display: 'flex', 
                flexDirection: 'column',
                gap: 12,
                cursor: 'pointer',
                transition: 'all 0.2s',
                border: '1px solid rgba(255,255,255,0.08)'
              }}>
                <div style={{ 
                  width: 40, 
                  height: 40, 
                  borderRadius: 10, 
                  background: `${color}20`, 
                  border: `1px solid ${color}40`,
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center'
                }}>
                  <Icon size={18} color={color} />
                </div>
                <div>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#030359', marginBottom: 4 }}>{label}</p>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.4 }}>{desc}</p>
                </div>
                <ArrowRight size={16} color={color} style={{ alignSelf: 'flex-start' }} />
              </div>
            </Link>
          ))}
        </div>

        {/* ── System Status ── */}
        <div className="grid-2">
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Database size={18} color="#8b5cf6" />
              <h3 style={{ fontWeight: 700, color: '#030359', fontSize: '0.95rem' }}>System Status</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Backend Server</span>
                <span className="badge badge-green">Online</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Database</span>
                <span className="badge badge-green">Connected</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>API Endpoints</span>
                <span className="badge badge-green">Active</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Activity size={18} color="#0ea5e9" />
              <h3 style={{ fontWeight: 700, color: '#030359', fontSize: '0.95rem' }}>LMS Synchronisation</h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 12 }}>
              Last synced: <strong style={{ color: '#030359' }}>{formatDateTime(lastSync)}</strong>
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Status:</span>
              <span className={`badge ${syncOk ? 'badge-green' : 'badge-amber'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                {syncOk ? <CheckCircle size={11} /> : <AlertTriangle size={11} />}
                {lastLog?.status || 'unknown'}
              </span>
            </div>
            <button
              className="btn btn-primary"
              onClick={triggerSync}
              disabled={isSyncing}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <RefreshCw size={15} style={{ animation: isSyncing ? 'spin 0.8s linear infinite' : 'none' }} />
              {isSyncing ? 'Syncing…' : 'Sync Now'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
