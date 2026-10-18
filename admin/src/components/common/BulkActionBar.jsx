import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Reusable floating Bulk Action Bar for data tables and card grids.
 * Floats at the bottom center of the viewport whenever items are selected.
 */
export default function BulkActionBar({
  selectedCount = 0,
  singularLabel = 'item',
  pluralLabel,
  onClear,
  loading = false,
  children,
}) {
  const displayPlural = pluralLabel || `${singularLabel}s`;
  const label = selectedCount === 1 ? singularLabel : displayPlural;

  // Allow Esc key to clear selection
  useEffect(() => {
    if (selectedCount === 0 || !onClear) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClear();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCount, onClear]);

  if (selectedCount <= 0) return null;

  return (
    <div className="bulk-action-bar-portal" role="region" aria-label="Bulk actions">
      <div className="bulk-action-bar-container">
        {/* Selection count badge */}
        <div className="bulk-count-box">
          <span className="bulk-count-badge">{selectedCount}</span>
          <span className="bulk-count-text">
            {selectedCount} {label} selected
          </span>
        </div>

        <div className="bulk-divider" />

        {/* Action buttons passed as children */}
        <div className="bulk-actions-group">
          {children}
        </div>

        {/* Deselect / Clear button */}
        {onClear && (
          <>
            <div className="bulk-divider" />
            <button
              type="button"
              className="bulk-clear-btn"
              onClick={onClear}
              disabled={loading}
              title="Deselect all (Esc)"
            >
              <X size={14} />
              <span>Deselect all</span>
            </button>
          </>
        )}
      </div>

      <style>{`
        .bulk-action-bar-portal {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 9999;
          animation: bulkBarSlideIn 0.24s cubic-bezier(0.16, 1, 0.3, 1);
          pointer-events: none;
          max-width: calc(100vw - 32px);
        }

        @keyframes bulkBarSlideIn {
          from {
            opacity: 0;
            transform: translate(-50%, 20px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0) scale(1);
          }
        }

        .bulk-action-bar-container {
          pointer-events: auto;
          display: flex;
          align-items: center;
          gap: 12px;
          background: linear-gradient(135deg, #030359 0%, #0a0a78 100%);
          color: #ffffff;
          padding: 8px 14px;
          border-radius: 12px;
          box-shadow: 0 16px 40px rgba(3, 3, 89, 0.45), 0 4px 16px rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(255, 255, 255, 0.16);
          backdrop-filter: blur(12px);
          flex-wrap: wrap;
        }

        .bulk-count-box {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .bulk-count-badge {
          background: #ff8a00;
          color: #ffffff;
          font-size: 0.76rem;
          font-weight: 800;
          padding: 2px 8px;
          border-radius: 999px;
          line-height: 1.4;
          box-shadow: 0 2px 6px rgba(255, 138, 0, 0.4);
        }

        .bulk-count-text {
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: -0.01em;
          white-space: nowrap;
        }

        .bulk-divider {
          width: 1px;
          height: 22px;
          background: rgba(255, 255, 255, 0.18);
        }

        .bulk-actions-group {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .bulk-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 7px;
          font-size: 0.82rem;
          font-weight: 600;
          border: 1px solid transparent;
          cursor: pointer;
          transition: all 0.15s ease;
          white-space: nowrap;
        }

        .bulk-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .bulk-btn--success {
          background: #16a34a;
          color: #ffffff;
        }
        .bulk-btn--success:hover:not(:disabled) {
          background: #15803d;
          box-shadow: 0 2px 8px rgba(22, 163, 74, 0.35);
        }

        .bulk-btn--secondary {
          background: rgba(255, 255, 255, 0.12);
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.2);
        }
        .bulk-btn--secondary:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.22);
        }

        .bulk-btn--warning {
          background: #d97706;
          color: #ffffff;
        }
        .bulk-btn--warning:hover:not(:disabled) {
          background: #b45309;
        }

        .bulk-btn--danger {
          background: #dc2626;
          color: #ffffff;
        }
        .bulk-btn--danger:hover:not(:disabled) {
          background: #b91c1c;
          box-shadow: 0 2px 8px rgba(220, 38, 38, 0.4);
        }

        .bulk-clear-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: transparent;
          color: rgba(255, 255, 255, 0.7);
          border: none;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          padding: 6px 8px;
          border-radius: 6px;
          transition: all 0.15s ease;
        }

        .bulk-clear-btn:hover:not(:disabled) {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.1);
        }

        @media (max-width: 640px) {
          .bulk-action-bar-container {
            padding: 8px 10px;
            gap: 8px;
          }
          .bulk-count-text {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
