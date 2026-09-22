import { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, List } from 'lucide-react';
import './ItemNavigator.css';

export default function ItemNavigator({ items = [], currentItemId, onItemSelect, title = 'Items' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [scrollIndex, setScrollIndex] = useState(0);
  const itemsPerView = 5;

  const currentIndex = items.findIndex(item => item.id === currentItemId);

  const scrollUp = () => {
    setScrollIndex(Math.max(0, scrollIndex - 1));
  };

  const scrollDown = () => {
    setScrollIndex(Math.min(items.length - itemsPerView, scrollIndex + 1));
  };

  const visibleItems = items.slice(scrollIndex, scrollIndex + itemsPerView);

  const handleItemClick = (item) => {
    onItemSelect(item);
    setIsOpen(false);
  };

  if (items.length === 0) return null;

  return (
    <div className="item-navigator">
      {/* Toggle Button */}
      <button
        className="item-navigator-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title={`Toggle ${title} Navigator`}
      >
        <List size={18} />
        <span className="item-navigator-count">{items.length}</span>
      </button>

      {/* Navigator Panel */}
      {isOpen && (
        <>
          <div className="item-navigator-backdrop" onClick={() => setIsOpen(false)} />
          <div className="item-navigator-panel">
            {/* Header */}
            <div className="item-navigator-header">
              <h3>{title}</h3>
              <span className="item-navigator-badge">
                {currentIndex + 1}/{items.length}
              </span>
            </div>

            {/* Items List */}
            <div className="item-navigator-list">
              {items.length > itemsPerView && (
                <button
                  className="item-navigator-scroll-btn"
                  onClick={scrollUp}
                  disabled={scrollIndex === 0}
                >
                  <ChevronUp size={14} />
                </button>
              )}

              <div className="item-navigator-items">
                {visibleItems.map((item, index) => {
                  const actualIndex = scrollIndex + index;
                  const isActive = item.id === currentItemId;

                  return (
                    <button
                      key={item.id}
                      className={`item-navigator-item ${isActive ? 'active' : ''}`}
                      onClick={() => handleItemClick(item)}
                      onMouseEnter={() => setHoveredIndex(actualIndex)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      title={item.title || item.name || `Item ${actualIndex + 1}`}
                    >
                      <div className="item-navigator-item-number">{actualIndex + 1}</div>
                      <div className="item-navigator-item-title">
                        {item.title || item.name || `Item ${actualIndex + 1}`}
                      </div>
                      {item.status && (
                        <div className={`item-navigator-item-status status-${item.status}`}>
                          {item.status}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {items.length > itemsPerView && (
                <button
                  className="item-navigator-scroll-btn"
                  onClick={scrollDown}
                  disabled={scrollIndex >= items.length - itemsPerView}
                >
                  <ChevronDown size={14} />
                </button>
              )}
            </div>

            {/* Preview Card */}
            {hoveredIndex !== null && items[hoveredIndex] && (
              <div className="item-navigator-preview">
                <p className="item-navigator-preview-title">
                  {items[hoveredIndex].title || items[hoveredIndex].name || `Item ${hoveredIndex + 1}`}
                </p>
                {items[hoveredIndex].department && (
                  <p className="item-navigator-preview-meta">
                    <span className="label">Department:</span> {items[hoveredIndex].department}
                  </p>
                )}
                {items[hoveredIndex].location && (
                  <p className="item-navigator-preview-meta">
                    <span className="label">Location:</span> {items[hoveredIndex].location}
                  </p>
                )}
                {items[hoveredIndex].salary && (
                  <p className="item-navigator-preview-meta">
                    <span className="label">Salary:</span> {items[hoveredIndex].salary}
                  </p>
                )}
                {items[hoveredIndex].deadline && (
                  <p className="item-navigator-preview-meta">
                    <span className="label">Deadline:</span> {new Date(items[hoveredIndex].deadline).toLocaleDateString()}
                  </p>
                )}
                {items[hoveredIndex].price && (
                  <p className="item-navigator-preview-meta">
                    <span className="label">Price:</span> ${items[hoveredIndex].price}
                  </p>
                )}
                {items[hoveredIndex].applicantsCount !== undefined && (
                  <p className="item-navigator-preview-meta">
                    <span className="label">Applicants:</span> {items[hoveredIndex].applicantsCount}
                  </p>
                )}
                {items[hoveredIndex].status && (
                  <p className="item-navigator-preview-meta">
                    <span className="label">Status:</span>
                    <span className={`status-badge status-${items[hoveredIndex].status}`}>
                      {items[hoveredIndex].status}
                    </span>
                  </p>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="item-navigator-footer">
              <small>Click item to navigate • Press ESC to close</small>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
