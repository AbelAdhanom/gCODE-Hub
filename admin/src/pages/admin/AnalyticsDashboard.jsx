import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  Calendar, 
  Download, 
  TrendingUp, 
  AlertCircle, 
  RefreshCw, 
  Briefcase, 
  ShoppingBag, 
  Layers, 
  FileText, 
  GraduationCap, 
  BookOpen, 
  Newspaper,
  Handshake, 
  CalendarDays, 
  Filter, 
  Sparkles,
  Printer
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { useAnalytics } from '../../hooks/useAnalytics';
import { analyticsApi } from '../../services/analyticsApi';
import { AnalyticsDisplay } from '../../components/analytics';
import { getPresetDateRange, formatDateRange } from '../../utils/analyticsHelpers';
import '../../styles/analytics.css';

const RESOURCE_TYPES = [
  { id: 'Product', label: 'Products', icon: ShoppingBag, color: '#ff8a00' },
  { id: 'Service', label: 'Services', icon: Layers, color: '#10b981' },
  { id: 'Tender', label: 'Tenders', icon: FileText, color: '#8b5cf6' },
  { id: 'Vacancy', label: 'Vacancies', icon: Briefcase, color: '#3b82f6' },
  { id: 'Internship', label: 'Internships', icon: GraduationCap, color: '#ec4899' },
  { id: 'Course', label: 'Courses', icon: BookOpen, color: '#6366f1' },
  { id: 'News', label: 'News', icon: Newspaper, color: '#f59e0b' },
  { id: 'Event', label: 'Events', icon: CalendarDays, color: '#14b8a6' },
  { id: 'Partnership', label: 'Partnerships', icon: Handshake, color: '#10b981' },
];

const getPresetOptions = (t) => [
  { value: 'last7days', label: t('admin.analytics.preset.last7days', 'Last 7 days') },
  { value: 'last30days', label: t('admin.analytics.preset.last30days', 'Last 30 days') },
  { value: 'last90days', label: t('admin.analytics.preset.last90days', 'Last 90 days') },
  { value: 'ytd', label: t('admin.analytics.preset.ytd', 'Year to date') },
  { value: 'custom', label: t('admin.analytics.preset.custom', 'Custom range') }
];

export default function AnalyticsDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  // Redirect if not logged in or not admin
  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: '/analytics' } });
      return;
    }
    if (!isAdmin) {
      navigate('/dashboard');
      return;
    }
  }, [user, isAdmin, navigate]);

  // State management
  const [selectedResource, setSelectedResource] = useState('Product');
  const [dateRange, setDateRange] = useState(() => getPresetDateRange('last7days'));
  const [selectedPreset, setSelectedPreset] = useState('last7days');
  const [showCustomDateRange, setShowCustomDateRange] = useState(false);
  const [customStart, setCustomStart] = useState(dateRange.start);
  const [customEnd, setCustomEnd] = useState(dateRange.end);
  const [selectedDimensions, setSelectedDimensions] = useState([]);
  const [exporting, setExporting] = useState({ pdf: false, csv: false });
  const [error, setError] = useState(null);
  const [availableDimensions, setAvailableDimensions] = useState([]);
  
  const PRESET_OPTIONS = getPresetOptions(t);

  // Fetch analytics data
  const { metrics, loading, error: analyticsError, refetch } = useAnalytics({
    resourceType: selectedResource,
    dateRange,
    selectedDimensions
  });

  // Combine errors
  const displayError = error || analyticsError;

  // Handle resource type change
  const handleResourceChange = (resourceId) => {
    setSelectedResource(resourceId);
    setSelectedDimensions([]);
  };

  // Handle preset change
  const handlePresetChange = (preset) => {
    if (preset === 'custom') {
      setShowCustomDateRange(true);
      setSelectedPreset('custom');
    } else {
      const newRange = getPresetDateRange(preset);
      setDateRange(newRange);
      setSelectedPreset(preset);
      setCustomStart(newRange.start);
      setCustomEnd(newRange.end);
      setShowCustomDateRange(false);
    }
  };

  // Handle custom date range apply
  const applyCustomDateRange = () => {
    if (customStart && customEnd && customStart <= customEnd) {
      setDateRange({
        start: customStart,
        end: customEnd,
        preset: 'custom',
        label: 'Custom range'
      });
      setShowCustomDateRange(false);
      setError(null);
    } else {
      setError('Please select a valid date range (Start Date must be before or equal to End Date)');
    }
  };

  // Handle dimension toggle
  const toggleDimension = (dimension) => {
    setSelectedDimensions(prev =>
      prev.includes(dimension)
        ? prev.filter(d => d !== dimension)
        : [...prev, dimension]
    );
  };

  // Fetch available dimensions when resource changes
  useEffect(() => {
    let isMounted = true;
    analyticsApi.getDimensions(selectedResource).then(dims => {
      if (isMounted) setAvailableDimensions(dims || []);
    }).catch(err => {
      console.error('Error loading dimensions:', err);
    });
    return () => { isMounted = false; };
  }, [selectedResource]);

  // Handle CSV export
  const handleCsvExport = async () => {
    try {
      setExporting(prev => ({ ...prev, csv: true }));
      await analyticsApi.exportAsCSV(metrics || {}, selectedResource);
      setExporting(prev => ({ ...prev, csv: false }));
    } catch (err) {
      console.error('Error exporting CSV:', err);
      setError('Failed to export CSV');
      setExporting(prev => ({ ...prev, csv: false }));
    }
  };

  // Handle PDF export / Print report
  const handlePdfExport = () => {
    setExporting(prev => ({ ...prev, pdf: true }));
    setTimeout(() => {
      window.print();
      setExporting(prev => ({ ...prev, pdf: false }));
    }, 300);
  };

  if (!user || !isAdmin) {
    return null;
  }

  const currentResourceConfig = RESOURCE_TYPES.find(r => r.id === selectedResource) || RESOURCE_TYPES[0];

  return (
    <div className="analytics-dashboard">
      <div className="page-container" style={{ paddingTop: 24, paddingBottom: 48 }}>
        
        {/* Futuristic Glassmorphic Hero Header */}
        <div className="analytics-hero-banner" style={{
          background: 'linear-gradient(135deg, #090d2a 0%, #151c4a 45%, #1d1746 100%)',
          borderRadius: '24px',
          padding: '36px 40px',
          marginBottom: 32,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 20px 40px rgba(9, 13, 42, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          {/* Decorative Background Glow Elements */}
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,138,0,0.25) 0%, rgba(255,138,0,0) 70%)',
            pointerEvents: 'none'
          }} />
          <div style={{
            position: 'absolute',
            bottom: '-80px',
            left: '20%',
            width: '350px',
            height: '350px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, rgba(139,92,246,0) 70%)',
            pointerEvents: 'none'
          }} />

          {/* Top Row: Title, Subtitle on Left; Action Buttons in Top Corner on Right */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 20,
            position: 'relative',
            zIndex: 2
          }}>
            <div style={{ flex: '1 1 480px', minWidth: 280 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span className="badge-pulse" style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 12px',
                  background: 'rgba(255, 138, 0, 0.15)',
                  border: '1px solid rgba(255, 138, 0, 0.4)',
                  color: '#ff9d2e',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  borderRadius: '100px',
                }}>
                  <Sparkles size={13} /> {t('admin.analytics.realtimeIntel', 'Real-time Platform Intelligence')}
                </span>
                <span style={{
                  fontSize: '0.74rem',
                  color: 'rgba(255, 255, 255, 0.6)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4
                }}>
                  • {t('admin.analytics.updatedLive', 'Updated live')}
                </span>
              </div>

              <h1 style={{
                fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)',
                fontWeight: 800,
                color: '#ffffff',
                margin: '0 0 8px',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                {t('admin.analytics.title', 'Executive Analytics Dashboard')}
              </h1>
              <p style={{
                fontSize: '0.96rem',
                color: '#94a3b8',
                margin: 0,
                maxWidth: 640,
                lineHeight: 1.55
              }}>
                {t('admin.analytics.subtitle', 'Comprehensive cross-platform metrics, resource usage trends, multidimensional insights, and conversion analysis for data-driven decisions.')}
              </p>
            </div>

            {/* Header Action Buttons in Top Corner */}
            <div style={{
              display: 'flex',
              gap: 10,
              alignItems: 'center',
              flexWrap: 'wrap',
              marginLeft: 'auto'
            }} className="no-print">
              <button
                type="button"
                className="analytics-action-btn"
                onClick={() => refetch()}
                disabled={loading}
                title={t('admin.analytics.refreshTitle', 'Refresh Analytics Data')}
                style={{
                  padding: '9px 15px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  fontSize: '0.85rem',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
                }}
              >
                <RefreshCw size={14} className={loading ? 'spinning' : ''} />
                <span>{t('admin.analytics.refresh', 'Refresh')}</span>
              </button>

              <button
                type="button"
                className="analytics-action-btn primary-glow"
                onClick={handleCsvExport}
                disabled={exporting.csv || loading || !metrics}
                style={{
                  padding: '9px 16px',
                  background: 'linear-gradient(135deg, #ff8a00 0%, #ea580c 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  fontSize: '0.85rem',
                  boxShadow: '0 4px 14px rgba(255, 138, 0, 0.4)',
                  transition: 'all 0.2s ease'
                }}
              >
                <Download size={14} />
                <span>{exporting.csv ? t('admin.analytics.exporting', 'Exporting...') : t('admin.analytics.exportCsv', 'Export CSV')}</span>
              </button>

              <button
                type="button"
                className="analytics-action-btn"
                onClick={handlePdfExport}
                disabled={exporting.pdf || loading || !metrics}
                style={{
                  padding: '9px 16px',
                  background: 'rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.24)',
                  borderRadius: '10px',
                  color: '#ffffff',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  fontSize: '0.85rem',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.2s ease'
                }}
              >
                <Printer size={14} />
                <span>{t('admin.analytics.printPdf', 'Print / PDF')}</span>
              </button>
            </div>
          </div>

          {/* Integrated Resource Analytics Buttons in Top Section */}
          <div style={{
            marginTop: 24,
            paddingTop: 20,
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            position: 'relative',
            zIndex: 2
          }} className="no-print">
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
              flexWrap: 'wrap',
              gap: 8
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: '0.82rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}>
                <BarChart3 size={15} style={{ color: '#ff8a00' }} />
                <span>{t('admin.analytics.selectResource', 'Select Resource Analytics')}</span>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.65)' }}>
                {t('admin.analytics.viewing', 'Viewing')}: <strong style={{ color: currentResourceConfig.color, background: 'rgba(255, 255, 255, 0.1)', padding: '2px 8px', borderRadius: 6 }}>{t(`admin.analytics.resource.${currentResourceConfig.id}`, currentResourceConfig.label)}</strong>
              </span>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(118px, 1fr))',
              gap: 10
            }}>
              {RESOURCE_TYPES.map(res => {
                const Icon = res.icon;
                const isSelected = selectedResource === res.id;
                return (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => handleResourceChange(res.id)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '12px',
                      border: isSelected ? `2px solid ${res.color}` : '1px solid rgba(255, 255, 255, 0.12)',
                      background: isSelected
                        ? `linear-gradient(135deg, ${res.color}35 0%, ${res.color}15 100%)`
                        : 'rgba(255, 255, 255, 0.06)',
                      color: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.75)',
                      fontWeight: isSelected ? 700 : 500,
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      fontSize: '0.84rem',
                      backdropFilter: 'blur(10px)',
                      boxShadow: isSelected ? `0 8px 20px ${res.color}38, inset 0 1px 0 rgba(255, 255, 255, 0.2)` : 'none',
                      transform: isSelected ? 'translateY(-2px)' : 'none'
                    }}
                    className="resource-tab-btn"
                  >
                    <Icon size={18} color={isSelected ? res.color : 'rgba(255, 255, 255, 0.65)'} />
                    <span>{t(`admin.analytics.resource.${res.id}`, res.label)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Error Alert Box */}
        {displayError && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '14px',
            padding: '16px 20px',
            marginBottom: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: '#ef4444',
            fontSize: '0.95rem',
            fontWeight: 500,
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.08)'
          }}>
            <AlertCircle size={20} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <strong>{t('admin.analytics.errorTitle', 'Analytics Request Error:')}</strong> {displayError}
            </div>
            <button 
              onClick={() => refetch()}
              style={{
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.82rem'
              }}
            >
              {t('admin.analytics.retry', 'Retry')}
            </button>
          </div>
        )}

        {/* Date Range & Dimension Filters Container */}
        <div className="card no-print" style={{
          padding: '24px',
          marginBottom: 32,
          borderRadius: '18px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
          background: '#ffffff'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
            {/* Date Range Section */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{
                  fontSize: '0.98rem',
                  fontWeight: 700,
                  color: '#030359',
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10
                }}>
                  <Calendar size={18} color="#ff8a00" />
                  {t('admin.analytics.timeFilter', 'Time Period Filter')}
                </h3>
                <span style={{
                  fontSize: '0.85rem',
                  color: '#030359',
                  background: 'rgba(255, 138, 0, 0.08)',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontWeight: 600,
                  border: '1px solid rgba(255, 138, 0, 0.2)'
                }}>
                  📅 {t('admin.analytics.range', 'Range')}: <strong>{formatDateRange(dateRange)}</strong>
                </span>
              </div>

              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
                marginBottom: showCustomDateRange ? 16 : 0
              }}>
                {PRESET_OPTIONS.map(preset => {
                  const isActive = selectedPreset === preset.value;
                  return (
                    <button
                      key={preset.value}
                      onClick={() => handlePresetChange(preset.value)}
                      style={{
                        padding: '10px 18px',
                        borderRadius: '10px',
                        border: isActive ? '2px solid #ff8a00' : '1px solid #e2e8f0',
                        background: isActive ? 'linear-gradient(135deg, #ff8a00 0%, #ff7700 100%)' : '#f8fafc',
                        color: isActive ? '#ffffff' : '#334155',
                        fontWeight: isActive ? 700 : 600,
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        transition: 'all 0.2s ease',
                        boxShadow: isActive ? '0 4px 12px rgba(255, 138, 0, 0.25)' : 'none'
                      }}
                    >
                      {t(`admin.analytics.preset.${preset.value}`, preset.label)}
                    </button>
                  );
                })}
              </div>

              {/* Custom Date Selector Drawer */}
              {showCustomDateRange && (
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '20px',
                  marginTop: 16,
                  animation: 'fadeIn 0.3s ease'
                }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#030359', marginBottom: 8 }}>
                        {t('admin.analytics.startDate', 'Start Date')}
                      </label>
                      <input
                        type="date"
                        value={customStart}
                        onChange={(e) => setCustomStart(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.9rem',
                          background: '#fff'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#030359', marginBottom: 8 }}>
                        {t('admin.analytics.endDate', 'End Date')}
                      </label>
                      <input
                        type="date"
                        value={customEnd}
                        onChange={(e) => setCustomEnd(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.9rem',
                          background: '#fff'
                        }}
                      />
                    </div>
                  </div>
                  <button
                    onClick={applyCustomDateRange}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      justifyContent: 'center'
                    }}
                  >
                    {t('admin.analytics.applyCustom', 'Apply Custom Date Range')}
                  </button>
                </div>
              )}
            </div>

            {/* Available Dimensions Filter Chips */}
            {availableDimensions.length > 0 && (
              <div style={{ paddingTop: 16, borderTop: '1px dashed #e2e8f0' }}>
                <h4 style={{
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: '#030359',
                  marginBottom: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <Filter size={16} color="#8b5cf6" />
                  {t('admin.analytics.dimensionFilters', 'Dimension Filters')} ({availableDimensions.length} {t('admin.analytics.available', 'available')})
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {availableDimensions.map(dimension => {
                    const isChecked = selectedDimensions.includes(dimension);
                    return (
                      <button
                        key={dimension}
                        onClick={() => toggleDimension(dimension)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '20px',
                          border: isChecked ? '1px solid #8b5cf6' : '1px solid #cbd5e1',
                          background: isChecked ? 'rgba(139, 92, 246, 0.12)' : '#ffffff',
                          color: isChecked ? '#8b5cf6' : '#475569',
                          fontWeight: isChecked ? 700 : 500,
                          fontSize: '0.83rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <span style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: isChecked ? '#8b5cf6' : '#cbd5e1'
                        }} />
                        {dimension}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Loading Spinner Indicator */}
        {loading && (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: '#ffffff',
            borderRadius: '20px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
          }}>
            <div style={{
              display: 'inline-block',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              border: '4px solid #f1f5f9',
              borderTopColor: '#ff8a00',
              animation: 'spin 0.8s linear infinite',
              marginBottom: '20px'
            }} />
            <h3 style={{ color: '#030359', fontWeight: 700, margin: '0 0 8px' }}>{t('admin.analytics.fetchingData', 'Fetching Analytics Data...')}</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0 }}>{t('admin.analytics.gatheringMetrics', 'Gathering metrics for')} {t(`admin.analytics.resource.${selectedResource}`, selectedResource)}...</p>
          </div>
        )}

        {/* Analytics Main Visualizations Display */}
        {!loading && metrics && (
          <AnalyticsDisplay
            metrics={metrics}
            resourceType={selectedResource}
            loading={loading}
            onPerformerClick={(performer) => {
              console.log('Performer clicked:', performer);
            }}
          />
        )}
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spinning {
          animation: spin 1s linear infinite;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .resource-tab-btn:hover {
          border-color: #ff8a00 !important;
          transform: translateY(-2px);
        }
        .analytics-action-btn:hover {
          transform: translateY(-2px);
        }
        @media print {
          .no-print {
            display: none !important;
          }
          .analytics-hero-banner {
            background: #090d2a !important;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
}
