import React from 'react';
import { Award, TrendingUp, ChevronRight, Star } from 'lucide-react';

export function TopPerformersCard({ performers, resourceType, onItemClick }) {
  if (!performers || performers.length === 0) {
    return (
      <div style={{
        padding: '36px',
        textAlign: 'center',
        background: '#ffffff',
        borderRadius: '18px',
        border: '1px solid #e2e8f0',
        color: '#94a3b8'
      }}>
        <Award size={36} style={{ marginBottom: 12, opacity: 0.5, color: '#f59e0b' }} />
        <p style={{ margin: 0, fontWeight: 500 }}>No top performer items recorded yet</p>
      </div>
    );
  }

  // Identify main numeric metric key
  const firstMetricKey = performers[0] && Object.keys(performers[0]).find(
    key => key !== 'id' && key !== 'title' && typeof performers[0][key] === 'number'
  );

  const metricValues = performers
    .map(p => p[firstMetricKey])
    .filter(v => typeof v === 'number');

  const average = metricValues.length > 0
    ? Math.round(metricValues.reduce((a, b) => a + b, 0) / metricValues.length)
    : 0;

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1:
        return { icon: '🥇', bg: 'linear-gradient(135deg, #ffe259 0%, #ffa751 100%)', color: '#7a4100', label: '1st' };
      case 2:
        return { icon: '🥈', bg: 'linear-gradient(135deg, #e0e0e0 0%, #b0b0b0 100%)', color: '#333333', label: '2nd' };
      case 3:
        return { icon: '🥉', bg: 'linear-gradient(135deg, #f4a76c 0%, #c46d2e 100%)', color: '#ffffff', label: '3rd' };
      default:
        return { icon: `#${rank}`, bg: '#f1f5f9', color: '#475569', label: `${rank}th` };
    }
  };

  const getPercentageVsAverage = (value) => {
    if (average === 0) return 0;
    return Math.round(((value - average) / average) * 100);
  };

  return (
    <div className="card" style={{
      padding: '24px',
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '18px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px'
      }}>
        <h4 style={{
          fontSize: '1rem',
          fontWeight: 700,
          color: '#030359',
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 10
        }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: 6,
            background: 'rgba(245, 158, 11, 0.12)',
            color: '#f59e0b'
          }}>
            <Award size={16} />
          </span>
          Top {resourceType} Leaderboard
        </h4>

        {average > 0 && (
          <span style={{
            fontSize: '0.82rem',
            color: '#64748b',
            background: '#f8fafc',
            padding: '4px 10px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            fontWeight: 600
          }}>
            Average Benchmark: <strong style={{ color: '#030359' }}>{average}</strong>
          </span>
        )}
      </div>

      {/* Performers List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {performers.map((performer, idx) => {
          const rank = idx + 1;
          const badge = getRankBadge(rank);
          const val = performer[firstMetricKey];
          const diffPct = getPercentageVsAverage(val);

          return (
            <div
              key={performer.id || idx}
              onClick={() => onItemClick?.(performer)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px 20px',
                background: rank === 1 ? 'rgba(255, 138, 0, 0.04)' : '#f8fafc',
                border: rank === 1 ? '1px solid rgba(255, 138, 0, 0.25)' : '1px solid #f1f5f9',
                borderRadius: '14px',
                transition: 'all 0.25s ease',
                cursor: onItemClick ? 'pointer' : 'default',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateX(4px)';
                e.currentTarget.style.borderColor = '#ff8a00';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(255, 138, 0, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateX(0)';
                e.currentTarget.style.borderColor = rank === 1 ? 'rgba(255, 138, 0, 0.25)' : '#f1f5f9';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {/* Rank Badge */}
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: badge.bg,
                color: badge.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: rank <= 3 ? '1.2rem' : '0.9rem',
                flexShrink: 0,
                boxShadow: rank <= 3 ? '0 4px 10px rgba(0,0,0,0.1)' : 'none'
              }}>
                {badge.icon}
              </div>

              {/* Title & Details */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h5 style={{
                  fontSize: '0.96rem',
                  fontWeight: 700,
                  color: '#030359',
                  margin: '0 0 6px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {performer.title}
                </h5>

                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.8rem' }}>
                  {Object.entries(performer).map(([key, value]) => {
                    if (key === 'id' || key === 'title' || typeof value !== 'number') return null;
                    const keyLabel = key.replace(/([A-Z])/g, ' $1').trim();
                    return (
                      <span key={key} style={{ color: '#64748b' }}>
                        {keyLabel}: <strong style={{ color: '#ff8a00' }}>{value}</strong>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* % Difference Badge */}
              {average > 0 && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '6px 12px',
                  borderRadius: '20px',
                  background: diffPct >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                  color: diffPct >= 0 ? '#10b981' : '#ef4444',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}>
                  <TrendingUp size={14} style={{ transform: diffPct < 0 ? 'rotate(180deg)' : 'none' }} />
                  {diffPct >= 0 ? `+${diffPct}%` : `${diffPct}%`} vs avg
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TopPerformersCard;
