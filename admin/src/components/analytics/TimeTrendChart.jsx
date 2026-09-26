import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp } from 'lucide-react';

export function TimeTrendChart({ data, title, metrics }) {
  if (!data || data.length === 0) {
    return (
      <div style={{
        padding: '40px',
        textAlign: 'center',
        background: '#ffffff',
        borderRadius: '18px',
        border: '1px solid #e2e8f0',
        color: '#94a3b8'
      }}>
        <TrendingUp size={36} style={{ marginBottom: 12, opacity: 0.5, color: '#8b5cf6' }} />
        <p style={{ margin: 0, fontWeight: 500 }}>No trend data available for this range</p>
      </div>
    );
  }

  // Palette of line/area colors
  const METRIC_COLORS = [
    { stroke: '#ff8a00', fill: '#ff8a00' },
    { stroke: '#8b5cf6', fill: '#8b5cf6' },
    { stroke: '#0ea5e9', fill: '#0ea5e9' },
    { stroke: '#10b981', fill: '#10b981' },
    { stroke: '#ec4899', fill: '#ec4899' },
  ];

  // Determine metrics to display
  const metricsToDisplay = metrics || Object.keys(data[0]).filter(key => key !== 'date');

  // Glassmorphic dark tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(9, 13, 42, 0.95)',
          padding: '14px 18px',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
          backdropFilter: 'blur(10px)',
          color: '#ffffff'
        }}>
          <p style={{ margin: '0 0 8px', color: '#ff9d2e', fontSize: '0.85rem', fontWeight: 700 }}>
            📅 {label}
          </p>
          {payload.map((entry, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '4px 0', fontSize: '0.85rem' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: entry.color }} />
              <span style={{ color: '#cbd5e1' }}>{entry.name}:</span>
              <strong style={{ color: '#ffffff' }}>{entry.value}</strong>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="card" style={{
      padding: '24px',
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '18px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)'
    }}>
      {/* Chart Title */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px'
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
            background: 'rgba(139, 92, 246, 0.12)',
            color: '#8b5cf6'
          }}>
            <TrendingUp size={16} />
          </span>
          {title || 'Performance Trend Analysis'}
        </h4>

        <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
          Daily Progression ({data.length} days)
        </span>
      </div>

      {/* Chart Canvas */}
      <div style={{ width: '100%', height: 340 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
          >
            <defs>
              {metricsToDisplay.map((metric, index) => {
                const colors = METRIC_COLORS[index % METRIC_COLORS.length];
                return (
                  <linearGradient key={`trend-grad-${index}`} id={`trendGrad-${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.fill} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={colors.fill} stopOpacity={0} />
                  </linearGradient>
                );
              })}
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            
            <XAxis
              dataKey="date"
              stroke="#64748b"
              style={{ fontSize: '0.82rem' }}
              tickFormatter={formatDate}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              interval={Math.max(0, Math.floor(data.length / 8))}
            />

            <YAxis
              stroke="#64748b"
              style={{ fontSize: '0.82rem' }}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip content={<CustomTooltip />} />

            <Legend
              wrapperStyle={{ fontSize: '0.85rem', paddingTop: '16px' }}
              iconType="circle"
            />

            {metricsToDisplay.map((metric, index) => {
              const colors = METRIC_COLORS[index % METRIC_COLORS.length];
              return (
                <Area
                  key={metric}
                  type="monotone"
                  dataKey={metric}
                  stroke={colors.stroke}
                  fill={`url(#trendGrad-${index})`}
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6, fill: colors.stroke, stroke: '#ffffff', strokeWidth: 2 }}
                  animationDuration={900}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default TimeTrendChart;
