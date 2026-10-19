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
          gap: 10px;
          background: linear-gradient(135deg, rgba(3, 3, 89, 0.95) 0%, rgba(10, 15, 60, 0.97) 100%);
          color: #ffffff;
          padding: 8px 14px;
          border-radius: 999px;
          box-shadow: 0 20px 45px -8px rgba(3, 3, 89, 0.5), 0 6px 18px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.18);
          border: 1px solid rgba(255, 255, 255, 0.16);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          flex-wrap: wrap;
        }

        .bulk-count-box {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-left: 2px;
        }

        .bulk-count-badge {
          background: linear-gradient(135deg, #ff8a00 0%, #ea580c 100%);
          color: #ffffff;
          font-size: 0.76rem;
          font-weight: 800;
          padding: 3px 9px;
          border-radius: 999px;
          line-height: 1.3;
          box-shadow: 0 2px 8px rgba(255, 138, 0, 0.5);
          letter-spacing: -0.01em;
        }

        .bulk-count-text {
          font-size: 0.84rem;
          font-weight: 700;
          letter-spacing: -0.01em;
          white-space: nowrap;
          color: #f8fafc;
        }

        .bulk-divider {
          width: 1px;
          height: 22px;
          background: rgba(255, 255, 255, 0.16);
        }

        .bulk-actions-group {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .bulk-btn,
        .bulk-action-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 999px;
          font-size: 0.81rem;
          font-weight: 600;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.08);
          color: #ffffff;
          cursor: pointer;
          transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
          white-space: nowrap;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
        }

        .bulk-btn:hover:not(:disabled),
        .bulk-action-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.18);
          border-color: rgba(255, 255, 255, 0.3);
          transform: translateY(-1px);
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.25);
        }

        .bulk-btn:active:not(:disabled),
        .bulk-action-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .bulk-btn:disabled,
        .bulk-action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .bulk-btn--success,
        .bulk-action-btn--success,
        .bulk-btn--resolved,
        .bulk-action-btn--resolved {
          background: rgba(16, 185, 129, 0.18);
          border-color: rgba(16, 185, 129, 0.4);
          color: #34d399;
        }
        .bulk-btn--success:hover:not(:disabled),
        .bulk-action-btn--success:hover:not(:disabled),
        .bulk-btn--resolved:hover:not(:disabled),
        .bulk-action-btn--resolved:hover:not(:disabled) {
          background: #10b981;
          color: #ffffff;
          border-color: #10b981;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        }

        .bulk-btn--in-progress,
        .bulk-action-btn--in-progress {
          background: rgba(59, 130, 246, 0.18);
          border-color: rgba(59, 130, 246, 0.4);
          color: #60a5fa;
        }
        .bulk-btn--in-progress:hover:not(:disabled),
        .bulk-action-btn--in-progress:hover:not(:disabled) {
          background: #2563eb;
          color: #ffffff;
          border-color: #2563eb;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
        }

        .bulk-btn--closed,
        .bulk-action-btn--closed {
          background: rgba(148, 163, 184, 0.16);
          border-color: rgba(148, 163, 184, 0.35);
          color: #cbd5e1;
        }
        .bulk-btn--closed:hover:not(:disabled),
        .bulk-action-btn--closed:hover:not(:disabled) {
          background: #64748b;
          color: #ffffff;
          border-color: #64748b;
          box-shadow: 0 4px 12px rgba(100, 116, 139, 0.4);
        }

        .bulk-btn--secondary,
        .bulk-action-btn--secondary {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.18);
        }
        .bulk-btn--secondary:hover:not(:disabled),
        .bulk-action-btn--secondary:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.2);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .bulk-btn--warning,
        .bulk-action-btn--warning {
          background: rgba(245, 158, 11, 0.18);
          border-color: rgba(245, 158, 11, 0.4);
          color: #fbbf24;
        }
        .bulk-btn--warning:hover:not(:disabled),
        .bulk-action-btn--warning:hover:not(:disabled) {
          background: #d97706;
          color: #ffffff;
          border-color: #d97706;
          box-shadow: 0 4px 12px rgba(217, 119, 6, 0.4);
        }

        .bulk-btn--danger,
        .bulk-action-btn--danger {
          background: rgba(239, 68, 68, 0.2);
          border-color: rgba(239, 68, 68, 0.45);
          color: #f87171;
        }
        .bulk-btn--danger:hover:not(:disabled),
        .bulk-action-btn--danger:hover:not(:disabled) {
          background: #dc2626;
          color: #ffffff;
          border-color: #dc2626;
          box-shadow: 0 4px 14px rgba(220, 38, 38, 0.45);
        }

        .bulk-clear-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: transparent;
          color: rgba(255, 255, 255, 0.65);
          border: none;
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
          padding: 6px 10px;
          border-radius: 999px;
          transition: all 0.15s ease;
        }

        .bulk-clear-btn:hover:not(:disabled) {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.12);
        }

        @media (max-width: 640px) {
          .bulk-action-bar-container {
            padding: 8px 10px;
            gap: 6px;
            border-radius: 14px;
          }
          .bulk-count-text {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
