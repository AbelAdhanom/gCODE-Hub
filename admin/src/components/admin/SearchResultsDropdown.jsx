import { useEffect, useState } from 'react';
import { BookOpen, Package, Briefcase, FileText, GraduationCap, Calendar, Newspaper, Activity, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './SearchResultsDropdown.css';

const CONTENT_TYPE_ICONS = {
  course: BookOpen,
  product: Package,
  service: Briefcase,
  vacancy: FileText,
  internship: GraduationCap,
  tender: FileText,
  event: Calendar,
  news: Newspaper,
  log: Activity,
};

const CONTENT_TYPE_LABELS = {
  course: 'Courses',
  product: 'Products',
  service: 'Services',
  vacancy: 'Vacancies',
  internship: 'Internships',
  tender: 'Tenders',
  event: 'Events',
  news: 'News',
  log: 'Sync Logs',
};

const CONTENT_TYPE_URLS = {
  course: '/courses/',
  product: '/products/',
  service: '/services/',
  vacancy: '/vacancies/',
  internship: '/internships/',
  tender: '/tenders/',
  event: '/events/',
  news: '/news/',
  log: '/logs/',
};

export default function SearchResultsDropdown({ results, isLoading, query, selectedIndex, onSelectIndex, onSelect }) {
  const navigate = useNavigate();
  const [groupedResults, setGroupedResults] = useState({});

  useEffect(() => {
    const grouped = {};
    for (const result of results) {
      const type = result.type;
      if (!grouped[type]) grouped[type] = [];
      grouped[type].push(result);
    }
    setGroupedResults(grouped);
  }, [results]);

  const handleResultClick = (result) => {
    const baseUrl = CONTENT_TYPE_URLS[result.type];
    const url = `${baseUrl}${result.id}`;
    navigate(url);
    if (onSelect) onSelect();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && selectedIndex >= 0 && results[selectedIndex]) {
      e.preventDefault();
      handleResultClick(results[selectedIndex]);
    }
  };

  if (isLoading) {
    return (
      <div className="admin-search-dropdown">
        <div className="admin-search-dropdown__loading">
          <div className="spinner" />
          <span>Searching...</span>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="admin-search-dropdown">
        <div className="admin-search-dropdown__empty">
          <p>No results found for "{query}"</p>
          <small>Try different keywords or browse content types</small>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-search-dropdown" role="listbox" onKeyDown={handleKeyDown}>
      {Object.entries(groupedResults).map(([type, items]) => {
        const Icon = CONTENT_TYPE_ICONS[type];
        const label = CONTENT_TYPE_LABELS[type];
        const displayItems = items.slice(0, 10);
        const hasMore = items.length > 10;

        return (
          <div key={type} className="admin-search-dropdown__category">
            <div className="admin-search-dropdown__category-header">
              <Icon size={16} />
              <span>{label} ({items.length})</span>
            </div>
            <div className="admin-search-dropdown__category-items">
              {displayItems.map((result, idx) => {
                const globalIndex = results.indexOf(result);
                return (
                  <div
                    key={result.id}
                    className={`admin-search-dropdown__item ${globalIndex === selectedIndex ? 'selected' : ''}`}
                    onClick={() => handleResultClick(result)}
                    role="option"
                    aria-selected={globalIndex === selectedIndex}
                    onMouseEnter={() => onSelectIndex(globalIndex)}
                  >
                    <div className="admin-search-dropdown__item-title">
                      {result.title}
                    </div>
                    {result.description && (
                      <div className="admin-search-dropdown__item-description">
                        {result.description.substring(0, 80)}...
                      </div>
                    )}
                    {result.metadata && (
                      <div className="admin-search-dropdown__item-meta">
                        {result.metadata.status && <span>{result.metadata.status}</span>}
                        {result.metadata.createdAt && <span>{new Date(result.metadata.createdAt).toLocaleDateString()}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {hasMore && (
              <div className="admin-search-dropdown__view-all">
                View all {items.length} {label.toLowerCase()}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
