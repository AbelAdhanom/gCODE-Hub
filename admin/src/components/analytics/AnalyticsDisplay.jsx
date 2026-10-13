import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  TrendingUp, 
  BarChart2, 
  PieChart, 
  Award, 
  Activity, 
  CheckCircle, 
  Clock, 
  Users, 
  FileText, 
  Layers, 
  Zap, 
  Sparkles 
} from 'lucide-react';
import { DimensionAnalysis } from './DimensionAnalysis';
import { BreakdownChart } from './BreakdownChart';
import { TimeTrendChart } from './TimeTrendChart';
import { TopPerformersCard } from './TopPerformersCard';

// Color palette for stat cards
const CARD_PALETTES = [
  { accent: '#ff8a00', bg: 'rgba(255, 138, 0, 0.08)', iconBg: 'rgba(255, 138, 0, 0.15)' },
  { accent: '#3b82f6', bg: 'rgba(59, 130, 246, 0.08)', iconBg: 'rgba(59, 130, 246, 0.15)' },
  { accent: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.08)', iconBg: 'rgba(139, 92, 246, 0.15)' },
  { accent: '#10b981', bg: 'rgba(16, 185, 129, 0.08)', iconBg: 'rgba(16, 185, 129, 0.15)' },
  { accent: '#ec4899', bg: 'rgba(236, 72, 153, 0.08)', iconBg: 'rgba(236, 72, 153, 0.15)' },
  { accent: '#f59e0b', bg: 'rgba(245, 158, 11, 0.08)', iconBg: 'rgba(245, 158, 11, 0.15)' },
];

export function AnalyticsDisplay({
  metrics,
  resourceType,
  loading,
  onPerformerClick
}) {
  const { t } = useTranslation();
  
  if (loading) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '60px 20px',
        color: '#030359'
      }}>
        <div style={{
          display: 'inline-block',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '4px solid #e2e8f0',
          borderTopColor: '#ff8a00',
          animation: 'spin 0.8s linear infinite',
          marginBottom: '16px'
        }} />
        <p style={{ fontWeight: 600, color: '#030359' }}>{t('admin.analytics.loadingMetrics')}</p>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '60px 20px',
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px dashed #cbd5e1',
        color: '#64748b'
      }}>
        <Activity size={36} style={{ marginBottom: 16, opacity: 0.5, color: '#ff8a00' }} />
        <h4 style={{ margin: '0 0 8px', color: '#030359', fontSize: '1.1rem' }}>{t('admin.analytics.noData')}</h4>
        <p style={{ margin: 0, fontSize: '0.9rem' }}>{t('admin.analytics.selectResourcePrompt', t('admin.analytics.selectResource'))}</p>
      </div>
    );
  }

  // Extract sections from metrics
  const { keyMetrics = {}, dimensions = {}, topPerformers = [], timeTrend = [] } = metrics;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      
      {/* 1. Key Metrics Stat Grid */}
      {Object.keys(keyMetrics).length > 0 && (
        <section>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '1.15rem',
              fontWeight: 800,
              color: '#030359',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'rgba(255, 138, 0, 0.12)',
                color: '#ff8a00'
              }}>
                <Zap size={18} />
              </span>
              {t('admin.analytics.kpi')}
            </h3>
            <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 500 }}>
              {t('admin.analytics.overviewMetrics', { count: Object.keys(keyMetrics).length })}
            </span>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px'
          }}>
            {Object.entries(keyMetrics).map(([key, value], idx) => {
              const palette = CARD_PALETTES[idx % CARD_PALETTES.length];
              const formattedLabel = key.replace(/([A-Z])/g, ' $1').trim();
              const formattedValue = typeof value === 'number'
                ? (value % 1 !== 0 ? value.toFixed(1) : value.toLocaleString())
                : value;

              return (
                <div
                  key={key}
                  className="card metric-stat-card"
                  style={{
                    padding: '24px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = `0 12px 28px ${palette.accent}25`;
                    e.currentTarget.style.borderColor = palette.accent;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.03)';
                    e.currentTarget.style.borderColor = '#e2e8f0';
                  }}
                >
                  {/* Glowing Top Line Accent */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: `linear-gradient(90deg, ${palette.accent}, ${palette.accent}80)`
                  }} />

                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
                    <div>
                      <p style={{
                        fontSize: '0.84rem',
                        color: '#64748b',
                        margin: '0 0 4px',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        letterSpacing: '0.01em'
                      }}>
                        {formattedLabel}
                      </p>
                      <h2 style={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        color: '#030359',
                        margin: 0,
                        lineHeight: 1.1,
                        letterSpacing: '-0.02em'
                      }}>
                        {formattedValue}
                      </h2>
                    </div>

                    <div style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: palette.iconBg,
                      color: palette.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <TrendingUp size={22} />
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.78rem',
                    color: palette.accent,
                    fontWeight: 600,
                    paddingTop: 12,
                    borderTop: '1px stroke #f1f5f9'
                  }}>
                    <Sparkles size={13} />
                    <span>{t('admin.analytics.realtimeMetric')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Trend Analysis Chart */}
      {timeTrend && timeTrend.length > 0 && (
        <section>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '1.15rem',
              fontWeight: 800,
              color: '#030359',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'rgba(139, 92, 246, 0.12)',
                color: '#8b5cf6'
              }}>
                <TrendingUp size={18} />
              </span>
              {t('admin.analytics.trendActivity')}
            </h3>
          </div>

          <TimeTrendChart
            data={timeTrend}
            title={t('admin.analytics.volumeTrends', { resourceType })}
          />
        </section>
      )}

      {/* 3. Breakdown Charts Grid */}
      {Object.keys(dimensions).length > 0 && (
        <section>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '1.15rem',
              fontWeight: 800,
              color: '#030359',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'rgba(59, 130, 246, 0.12)',
                color: '#3b82f6'
              }}>
                <BarChart2 size={18} />
              </span>
              {t('admin.analytics.distributionCharts')}
            </h3>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
            gap: '24px'
          }}>
            {Object.entries(dimensions).map(([dimensionKey, data]) => (
              <BreakdownChart
                key={dimensionKey}
                dimension={dimensionKey}
                data={data}
                title={dimensionKey}
              />
            ))}
          </div>
        </section>
      )}

      {/* 4. Dimensional Analysis Bars */}
      {Object.keys(dimensions).length > 0 && (
        <section>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '1.15rem',
              fontWeight: 800,
              color: '#030359',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#10b981'
              }}>
                <Layers size={18} />
              </span>
              {t('admin.analytics.dimensionalShare')}
            </h3>
          </div>

          <DimensionAnalysis dimensions={dimensions} resourceType={resourceType} />
        </section>
      )}

      {/* 5. Top Performers Leaderboard */}
      {topPerformers && topPerformers.length > 0 && (
        <section>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '1.15rem',
              fontWeight: 800,
              color: '#030359',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'rgba(245, 158, 11, 0.12)',
                color: '#f59e0b'
              }}>
                <Award size={18} />
              </span>
              {t('admin.analytics.topPerformers', { resourceType })}
            </h3>
          </div>

          <TopPerformersCard
            performers={topPerformers}
            resourceType={resourceType}
            onItemClick={onPerformerClick}
          />
        </section>
      )}

    </div>
  );
}

export default AnalyticsDisplay;
