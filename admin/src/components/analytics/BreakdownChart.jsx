import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';

export function BreakdownChart({ dimension, data, title }) {
  const [chartType, setChartType] = useState('bar');

  if (!data || data.length === 0) {
    return (
      <div style={{
        padding: '36px',
        textAlign: 'center',
        background: '#fff',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        color: '#94a3b8'
      }}>
        <p style={{ margin: 0 }}>No breakdown data available for {title}</p>
      </div>
    );
  }

  // Expanded harmonious vibrant color palette
  const COLORS = ['#ff8a00', '#3b82f6', '#8b5cf6', '#10b981', '#ec4899', '#f59e0b', '#0ea5e9', '#6366f1'];

  // Custom Glassmorphic Tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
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
          <p style={{ margin: '0 0 6px', fontSize: '0.92rem', fontWeight: 700, color: '#ffffff' }}>
            {item.label}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.85rem' }}>
            <span style={{ color: '#ff9d2e', fontWeight: 700 }}>
              Value: {item.value}
            </span>
            <span style={{ color: '#94a3b8' }}>
              ({item.percentage}%)
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  const formattedTitle = title.replace(/([A-Z])/g, ' $1').replace('by', '').trim();

  return (
    <div className="card" style={{
      padding: '24px',
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '18px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
      transition: 'all 0.3s ease'
    }}>
      {/* Header with Title and Toggle */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <h4 style={{
          fontSize: '1rem',
          fontWeight: 700,
          color: '#030359',
          margin: 0,
          textTransform: 'capitalize',
          display: 'flex',
          alignItems: 'center',
          gap: 8
        }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff8a00' }} />
          {formattedTitle}
        </h4>

        {/* Chart Type Switcher */}
        <div style={{
          display: 'flex',
          background: '#f1f5f9',
          padding: '4px',
          borderRadius: '10px',
          gap: '4px'
        }}>
          <button
            onClick={() => setChartType('bar')}
            style={{
              padding: '6px 12px',
              borderRadius: '7px',
              border: 'none',
              background: chartType === 'bar' ? '#ffffff' : 'transparent',
              color: chartType === 'bar' ? '#ff8a00' : '#64748b',
              boxShadow: chartType === 'bar' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 700,
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <BarChart3 size={14} />
            Bar
          </button>

          <button
            onClick={() => setChartType('pie')}
            style={{
              padding: '6px 12px',
              borderRadius: '7px',
              border: 'none',
              background: chartType === 'pie' ? '#ffffff' : 'transparent',
              color: chartType === 'pie' ? '#ff8a00' : '#64748b',
              boxShadow: chartType === 'pie' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 700,
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <PieChartIcon size={14} />
            Pie
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart
              data={data}
              margin={{ top: 20, right: 20, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#64748b"
                tick={{ fontSize: 12, fontWeight: 500 }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
                angle={data.length > 4 ? -25 : 0}
                textAnchor={data.length > 4 ? 'end' : 'middle'}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 138, 0, 0.05)' }} />
              <Bar
                dataKey="value"
                radius={[8, 8, 0, 0]}
                animationDuration={800}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                animationDuration={800}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default BreakdownChart;
