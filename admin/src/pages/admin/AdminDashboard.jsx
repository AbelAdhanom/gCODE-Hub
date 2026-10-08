import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, CheckCircle, AlertTriangle, BookOpen, ArrowRight, Database, Activity, Briefcase, FileText, Package, MessageSquare, CalendarDays, Newspaper, Users, TrendingUp, Clock, Bell } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/common/PageHeader';
import { formatDateTime } from '../../utils';
import { apiService } from '../../services/api';
import { productsApi } from '../../services/productsApi';
import { servicesApi } from '../../services/servicesApi';
import { ContentDistributionChart, ContentTypeBarChart, ActivityTrendChart, EngagementLineChart } from '../../components/admin/DashboardCharts';
import '../../components/admin/DashboardCharts.css';
import { useTranslation } from 'react-i18next';

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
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

      // Initialize with real data we have, rest will be 0 until APIs are implemented
      setStats({
        courses: { total: 0 },
        vacancies: { published: 0 },
        applicants: { total: 0 },
        users: { total: 0 },
        products: { total: productsCount },
        services: { total: servicesCount },
        events: { total: 0 },
        news: { total: 0 },
        consultations: { total: 0 },
      });

      // Set empty recent activity until real API is implemented
      setRecentActivity([]);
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
    { label: t('admin.dashboard.stats.totalProducts'), value: stats?.products?.total || 0, color: '#8b5cf6', sub: t('admin.dashboard.stats.inCatalog'), icon: Package },
    { label: t('admin.dashboard.stats.totalServices'), value: stats?.services?.total || 0, color: '#10b981', sub: t('admin.dashboard.stats.available'), icon: BookOpen },
    { label: t('admin.dashboard.stats.activeVacancies'), value: stats?.vacancies?.published || 0, color: '#22c55e', sub: t('admin.dashboard.stats.acceptingApps'), icon: Briefcase },
    { label: t('admin.dashboard.stats.totalEvents'), value: stats?.events?.total || 0, color: '#f59e0b', sub: t('admin.dashboard.stats.scheduled'), icon: CalendarDays },
    { label: t('admin.dashboard.stats.newsArticles'), value: stats?.news?.total || 0, color: '#0ea5e9', sub: t('admin.dashboard.stats.published'), icon: Newspaper },
    { label: t('admin.dashboard.stats.consultations'), value: stats?.consultations?.total || 0, color: '#6366f1', sub: t('admin.dashboard.stats.requests'), icon: MessageSquare },
    { label: t('admin.dashboard.stats.totalUsers'), value: stats?.users?.total || 0, color: '#ec4899', sub: t('admin.dashboard.stats.registeredAccounts'), icon: Users },
    { label: t('admin.dashboard.stats.totalApplicants'), value: stats?.applicants?.total || 0, color: '#14b8a6', sub: t('admin.dashboard.stats.acrossAllJobs'), icon: TrendingUp },
  ];

  return (
    <div style={{ paddingTop: 24 }}>
      <div className="page-container">
        <div style={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 138, 0, 0.05) 100%)',
          border: '1px solid rgba(255, 138, 0, 0.2)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: 40,
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <span style={{
                display: 'inline-block',
                padding: '6px 14px',
                background: 'rgba(255, 138, 0, 0.12)',
                border: '1px solid rgba(255, 138, 0, 0.3)',
                color: '#ff8a00',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                borderRadius: '100px',
                marginBottom: 12
              }}>
                {t('admin.dashboard.welcomeBackBadge')}
              </span>
              <h1 style={{
                fontSize: 'clamp(1.8rem, 5vw, 2.8rem)',
                fontWeight: 800,
                color: '#030359',
                margin: '0 0 8px',
                lineHeight: 1.2,
                letterSpacing: '-0.02em'
              }}>
                {t('admin.dashboard.welcome', { name: user?.name || 'Administrator' })}
              </h1>
              <p style={{
                fontSize: '1rem',
                color: '#94a3b8',
                margin: 0,
                maxWidth: 500,
                lineHeight: 1.5
              }}>
                {t('admin.dashboard.overview')}
              </p>
            </div>
            <button
              className="btn btn-primary"
              onClick={fetchDashboardData}
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                whiteSpace: 'nowrap',
                boxShadow: '0 8px 16px rgba(242, 124, 34, 0.2)'
              }}
            >
              <RefreshCw 
                size={16} 
                style={{ 
                  animation: loading ? 'spin 0.8s linear infinite' : 'none',
                  transition: 'transform 0.3s ease'
                }} 
              />
              {loading ? t('admin.dashboard.refreshing') : t('admin.dashboard.refreshData')}
            </button>
          </div>

          {/* Status Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
            marginTop: 24,
            paddingTop: 24,
            borderTop: '1px solid rgba(255, 138, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <CheckCircle size={20} color="#10b981" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: '#030359' }}>{t('admin.dashboard.systemStatus.title')}</p>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>{t('admin.dashboard.systemStatus.online')}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: 'rgba(139, 92, 246, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <TrendingUp size={20} color="#8b5cf6" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: '#030359' }}>{t('admin.dashboard.totalContent.title')}</p>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#8b5cf6', fontWeight: 600 }}>{t('admin.dashboard.totalContent.items', { count: stats?.products?.total + stats?.services?.total || 0 })}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: 'rgba(14, 165, 233, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Clock size={20} color="#0ea5e9" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: '#030359' }}>{t('admin.dashboard.lastUpdated.title')}</p>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#0ea5e9', fontWeight: 600 }}>{t('admin.dashboard.lastUpdated.now')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <div className="card mb-24" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#030359', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#ff8a00' }}></span>
            {t('admin.dashboard.quickActions')}
          </h3>
          <div className="grid-4">
            {quickActions.map((action) => (
              <Link 
                key={action.to} 
                to={action.to} 
                style={{ textDecoration: 'none' }}
              >
                <div className="card" style={{ 
                  padding: '20px', 
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  border: '1px solid rgba(255,255,255,0.08)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 12px 24px rgba(255, 138, 0, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(3, 3, 89, 0.08)';
                }}
                >
                  <div style={{ 
                    width: 48, 
                    height: 48, 
                    borderRadius: 12, 
                    background: `${action.color}20`, 
                    border: `1px solid ${action.color}40`,
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    margin: '0 auto 12px'
                  }}>
                    <action.icon size={20} color={action.color} />
                  </div>
                  <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#030359', marginBottom: 4 }}>
                    {action.label}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    {t('admin.dashboard.createNew')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid-4 stagger mb-32">
          {statCards.map(({ label, value, color, sub, icon: Icon }) => (
            <div 
              key={label} 
              className="card" 
              style={{ 
                padding: '24px',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.boxShadow = '0 16px 32px rgba(255, 138, 0, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(3, 3, 89, 0.08)';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ 
                  width: 36, 
                  height: 36, 
                  borderRadius: 8, 
                  background: `${color}15`, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}>
                  <Icon size={18} color={color} />
                </div>
                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: color }}>
                  {loading ? '...' : value}
                </span>
              </div>
              <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#030359', marginBottom: 6 }}>{label}</p>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{sub}</p>
            </div>
          ))}
        </div>

        {/* ── Analytics Charts ── */}
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#030359', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#ff8a00' }}></span>
          {t('admin.dashboard.analyticsInsights')}
        </h3>
        <div className="charts-grid">
          <ContentDistributionChart />
          <ContentTypeBarChart />
        </div>
        <div className="charts-grid">
          <ActivityTrendChart />
          <EngagementLineChart />
        </div>

        {/* ── Recent Activity ── */}
        <div className="card mb-24" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#030359', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} color="#8b5cf6" />
              {t('admin.dashboard.recentActivity')}
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{t('admin.dashboard.last7Days')}</span>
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
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#030359', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#ff8a00' }}></span>
          {t('admin.dashboard.managementSections.title')}
        </h3>
        <div className="grid-3 mb-32">
          {[
            { label: t('admin.dashboard.managementSections.products'), desc: t('admin.dashboard.managementSections.productsDesc'), to: '/products', icon: Package, color: '#8b5cf6' },
            { label: t('admin.dashboard.managementSections.services'), desc: t('admin.dashboard.managementSections.servicesDesc'), to: '/services', icon: BookOpen, color: '#10b981' },
            { label: t('admin.dashboard.managementSections.consultancy'), desc: t('admin.dashboard.managementSections.consultancyDesc'), to: '/services/consultancy/requests', icon: MessageSquare, color: '#6366f1' },
            { label: t('admin.dashboard.managementSections.vacancies'), desc: t('admin.dashboard.managementSections.vacanciesDesc'), to: '/vacancies', icon: Briefcase, color: '#22c55e' },
            { label: t('admin.dashboard.managementSections.events'), desc: t('admin.dashboard.managementSections.eventsDesc'), to: '/events', icon: CalendarDays, color: '#f59e0b' },
            { label: t('admin.dashboard.managementSections.news'), desc: t('admin.dashboard.managementSections.newsDesc'), to: '/news', icon: Newspaper, color: '#0ea5e9' },
          ].map(({ label, desc, to, icon: Icon, color }) => (
            <Link key={to} to={to} style={{ textDecoration: 'none' }}>
              <div 
                className="card" 
                style={{ 
                  padding: '24px', 
                  display: 'flex', 
                  flexDirection: 'column',
                  gap: 12,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  border: '1px solid rgba(255,255,255,0.08)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = '0 16px 32px rgba(255, 138, 0, 0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(3, 3, 89, 0.08)';
                }}
              >
                <div style={{ 
                  width: 44, 
                  height: 44, 
                  borderRadius: 12, 
                  background: `${color}15`, 
                  border: `1px solid ${color}30`,
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center'
                }}>
                  <Icon size={20} color={color} />
                </div>
                <div>
                  <p style={{ fontSize: '0.95rem', fontWeight: 600, color: '#030359', marginBottom: 4 }}>{label}</p>
                  <p style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.4 }}>{desc}</p>
                </div>
                <ArrowRight size={18} color={color} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
              </div>
            </Link>
          ))}
        </div>

        {/* ── System Status ── */}
        <div className="grid-2">
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Database size={18} color="#8b5cf6" />
              <h3 style={{ fontWeight: 700, color: '#030359', fontSize: '0.95rem' }}>{t('admin.dashboard.systemState.title')}</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{t('admin.dashboard.systemState.backendServer')}</span>
                <span className="badge badge-green">{t('admin.dashboard.systemState.online')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{t('admin.dashboard.systemState.database')}</span>
                <span className="badge badge-green">{t('admin.dashboard.systemState.connected')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{t('admin.dashboard.systemState.apiEndpoints')}</span>
                <span className="badge badge-green">{t('admin.dashboard.systemState.active')}</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Activity size={18} color="#0ea5e9" />
              <h3 style={{ fontWeight: 700, color: '#030359', fontSize: '0.95rem' }}>{t('admin.dashboard.systemState.lmsSync')}</h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 12 }}>
              {t('admin.dashboard.systemState.lastSynced')} <strong style={{ color: '#030359' }}>{formatDateTime(lastSync)}</strong>
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{t('admin.dashboard.systemState.status')}</span>
              <span className={`badge ${syncOk ? 'badge-green' : 'badge-amber'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                {syncOk ? <CheckCircle size={11} /> : <AlertTriangle size={11} />}
                {lastLog?.status || t('admin.dashboard.systemState.unknown')}
              </span>
            </div>
            <button
              className="btn btn-primary"
              onClick={triggerSync}
              disabled={isSyncing}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <RefreshCw size={15} style={{ animation: isSyncing ? 'spin 0.8s linear infinite' : 'none' }} />
              {isSyncing ? t('admin.dashboard.systemState.syncing') : t('admin.dashboard.systemState.syncNow')}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
