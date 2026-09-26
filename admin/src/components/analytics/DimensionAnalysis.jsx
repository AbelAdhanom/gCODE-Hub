import React from 'react';
import { Layers } from 'lucide-react';

export function DimensionAnalysis({ dimensions, resourceType }) {
  if (!dimensions || Object.keys(dimensions).length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '36px',
        background: '#ffffff',
        borderRadius: '18px',
        border: '1px solid #e2e8f0',
        color: '#94a3b8'
      }}>
        <Layers size={36} style={{ marginBottom: 12, opacity: 0.5, color: '#10b981' }} />
        <p style={{ margin: 0, fontWeight: 500 }}>No dimensional breakdown data available</p>
      </div>
    );
  }

  const BAR_COLORS = ['#ff8a00', '#3b82f6', '#8b5cf6', '#10b981', '#ec4899', '#f59e0b', '#0ea5e9'];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      gap: '24px'
    }}>
      {Object.entries(dimensions).map(([dimensionKey, data], cardIdx) => {
        const titleFormatted = dimensionKey.replace(/([A-Z])/g, ' $1').replace('by', '').trim();

        return (
          <div
            key={dimensionKey}
            className="card"
            style={{
              padding: '24px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '18px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div>
              {/* Card Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '20px',
                paddingBottom: '12px',
                borderBottom: '1px solid #f1f5f9'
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
                  <span style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: BAR_COLORS[cardIdx % BAR_COLORS.length]
                  }} />
                  {titleFormatted}
                </h4>
                <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                  {data.length} Segments
                </span>
              </div>

              {/* Data Items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {data.map((item, idx) => {
                  const percentage = typeof item.percentage === 'number' ? item.percentage : 0;
                  const itemColor = BAR_COLORS[idx % BAR_COLORS.length];

                  return (
                    <div key={idx}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '6px'
                      }}>
                        <span style={{
                          fontSize: '0.9rem',
                          color: '#030359',
                          fontWeight: 600
                        }}>
                          {item.label}
                        </span>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <span style={{
                            fontSize: '0.9rem',
                            fontWeight: 800,
                            color: itemColor
                          }}>
                            {item.value}
                          </span>
                          <span style={{
                            fontSize: '0.8rem',
                            color: '#64748b',
                            fontWeight: 600,
                            minWidth: '40px',
                            textAlign: 'right'
                          }}>
                            {percentage}%
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar Container */}
                      <div style={{
                        width: '100%',
                        height: '8px',
                        background: '#f1f5f9',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div
                          style={{
                            width: `${Math.min(100, Math.max(0, percentage))}%`,
                            height: '100%',
                            background: `linear-gradient(90deg, ${itemColor}, ${itemColor}dd)`,
                            borderRadius: '4px',
                            transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DimensionAnalysis;
