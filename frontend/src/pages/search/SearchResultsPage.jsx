import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowRight, Clock, Zap, Filter, RotateCcw, Package, Briefcase } from 'lucide-react';
import { searchApi } from '../../services/searchApi';
import '../styles/search-results.css';

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  // State
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [executionTime, setExecutionTime] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });

  // Filters
  const [selectedTypes, setSelectedTypes] = useState(['products', 'services']);
  const [sortBy, setSortBy] = useState('relevance');
  const [sortOrder, setSortOrder] = useState('desc');

  // Fetch results
  const fetchResults = useCallback(async () => {
    if (!query || query.trim().length < 2) {
      setResults([]);
      setError('Please enter a search term');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const filters = {
        query,
        types: selectedTypes.length > 0 ? selectedTypes : undefined,
        sortBy,
        sortOrder,
        page: pagination.page,
        limit: pagination.limit,
      };

      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== undefined)
      );

      const response = await searchApi.search(cleanFilters);

      if (response.data) {
        setResults(response.data.results || []);
        setExecutionTime(response.data.executionTime || 0);
        setPagination({
          page: response.data.page || 1,
          limit: response.data.limit || 20,
          total: response.data.total || 0,
          totalPages: response.data.totalPages || 1,
        });
      }
    } catch (err) {
      console.error('Failed to search:', err);
      setError('Failed to search. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query, selectedTypes, sortBy, sortOrder, pagination.page, pagination.limit]);

  // Fetch when query or filters change
  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Type toggle
  const handleTypeToggle = (type) => {
    setSelectedTypes(prev => 
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
    setPagination(p => ({ ...p, page: 1 }));
  };

  // Get icon for result type
  const getTypeIcon = (type) => {
    switch (type) {
      case 'product':
        return <Package size={16} />;
      case 'service':
        return <Briefcase size={16} />;
      default:
        return null;
    }
  };

  // Get color for type
  const getTypeColor = (type) => {
    switch (type) {
      case 'product':
        return '#5eead4';
      case 'service':
        return '#7dd3fc';
      case 'course':
        return '#a78bfa';
      case 'job':
        return '#fb7185';
      case 'tender':
        return '#fcd34d';
      default:
        return '#e2e8f0';
    }
  };

  // Highlight matching text
  const highlightText = (text, highlights) => {
    if (!highlights || highlights.length === 0) return text;

    let result = text;
    highlights.forEach(highlight => {
      const regex = new RegExp(`(${highlight})`, 'gi');
      result = result.replace(regex, '<mark>$1</mark>');
    });

    return result;
  };

  if (!query || query.length < 2) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32, minHeight: '100vh' }}>
        <div className="page-container">
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'rgba(168, 85, 247, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}>
              <Zap size={40} color="#a78bfa" />
            </div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--purple-300)', marginBottom: 12 }}>
              Start Searching
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', maxWidth: 400, margin: '0 auto' }}>
              Enter a search term to find products, services, and more across gCODE-Hub.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wave-bg" style={{ paddingTop: 32, minHeight: '100vh' }}>
      <div className="page-container">
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{
            fontSize: '2rem',
            color: 'var(--purple-300)',
            marginBottom: 8,
            fontFamily: 'var(--font-display)',
          }}>
            Search Results
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            {loading ? (
              'Searching…'
            ) : (
              <>
                Found <strong style={{ color: '#e2e8f0' }}>{results.length}</strong> result{results.length !== 1 ? 's' : ''} for <strong style={{ color: '#d8b4fe' }}>"{query}"</strong>
                {executionTime > 0 && <span style={{ color: '#64748b' }}> in {executionTime}ms</span>}
              </>
            )}
          </p>
        </div>

        {/* Filters */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: 32,
          backdropFilter: 'blur(4px)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
            <Filter size={16} color="#a78bfa" />
            <span style={{ fontSize: '0.875rem', color: '#94a3b8', fontWeight: 600 }}>Filter by type:</span>

            {[
              { id: 'products', label: 'Products', color: '#5eead4' },
              { id: 'services', label: 'Services', color: '#7dd3fc' },
            ].map(type => (
              <button
                key={type.id}
                onClick={() => handleTypeToggle(type.id)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: selectedTypes.includes(type.id) 
                    ? `1px solid ${type.color}`
                    : '1px solid rgba(255, 255, 255, 0.1)',
                  background: selectedTypes.includes(type.id)
                    ? `rgba(${type.color === '#5eead4' ? '94,251,212' : '125,211,252'}, 0.1)`
                    : 'rgba(255, 255, 255, 0.05)',
                  color: selectedTypes.includes(type.id) ? type.color : '#e2e8f0',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                }}
              >
                {type.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#e2e8f0',
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              <option value="relevance">Relevance</option>
              <option value="name">Name</option>
              <option value="createdAt">Newest</option>
              <option value="price">Price</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#e2e8f0',
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            padding: '12px 16px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '6px',
            color: '#fca5a5',
            marginBottom: 24,
            fontSize: '0.875rem',
          }}>
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
            <div style={{
              display: 'inline-block',
              padding: '20px',
              borderRadius: '50%',
              border: '2px solid rgba(168, 85, 247, 0.2)',
              borderTopColor: '#a78bfa',
              animation: 'spin 1s linear infinite',
              marginBottom: 16,
            }}>
            </div>
            <p>Searching…</p>
          </div>
        )}

        {/* Results */}
        {!loading && results.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'rgba(168, 85, 247, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}>
              <Zap size={40} color="#a78bfa" />
            </div>
            <h3 style={{ color: 'var(--purple-300)', fontSize: '1.1rem', marginBottom: 8 }}>
              No results found
            </h3>
            <p style={{ fontSize: '0.95rem', marginBottom: 20 }}>
              Try different keywords or filters to find what you're looking for.
            </p>
            <button
              onClick={() => setSearchParams({})}
              style={{
                padding: '8px 16px',
                background: 'rgba(168, 85, 247, 0.2)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '6px',
                color: '#d8b4fe',
                fontSize: '0.875rem',
                cursor: 'pointer',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <RotateCcw size={14} /> Clear search
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {results.map((result) => (
                <Link
                  key={result.id}
                  to={`/${result.type === 'product' ? 'products' : 'services'}/${result.slug}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    padding: '20px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.3)';
                    e.currentTarget.style.transform = 'translateX(4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                  >
                    {/* Type badge and score */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 12,
                      flexWrap: 'wrap',
                      gap: 8,
                    }}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 12px',
                        borderRadius: '6px',
                        background: `rgba(${result.type === 'product' ? '94,251,212' : '125,211,252'}, 0.1)`,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        color: getTypeColor(result.type),
                        letterSpacing: '0.5px',
                      }}>
                        {getTypeIcon(result.type)}
                        {result.type}
                      </div>

                      {result.relevanceScore && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: '0.8rem',
                          color: '#94a3b8',
                        }}>
                          <Zap size={12} color="#fcd34d" />
                          <span style={{ color: '#fcd34d', fontWeight: 600 }}>
                            {Math.round(result.relevanceScore)}% match
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Title */}
                    <h3 style={{
                      fontSize: '1.1rem',
                      color: 'var(--purple-300)',
                      marginBottom: 8,
                      fontFamily: 'var(--font-display)',
                      lineHeight: 1.3,
                    }}>
                      {result.title || result.name}
                    </h3>

                    {/* Category */}
                    {result.category && (
                      <div style={{
                        display: 'inline-block',
                        padding: '4px 10px',
                        background: 'rgba(168, 85, 247, 0.1)',
                        border: '1px solid rgba(168, 85, 247, 0.2)',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        color: '#d8b4fe',
                        marginBottom: 12,
                        fontWeight: 500,
                      }}>
                        {result.category.name}
                      </div>
                    )}

                    {/* Description */}
                    {result.description && (
                      <p style={{
                        color: '#94a3b8',
                        fontSize: '0.875rem',
                        lineHeight: 1.6,
                        marginBottom: 12,
                      }}>
                        {result.description.substring(0, 200)}
                        {result.description.length > 200 ? '…' : ''}
                      </p>
                    )}

                    {/* Tags */}
                    {result.tags && result.tags.length > 0 && (
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                        {result.tags.slice(0, 4).map(tag => (
                          <span
                            key={tag}
                            style={{
                              padding: '4px 10px',
                              background: 'rgba(255, 255, 255, 0.07)',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              color: '#cbd5e1',
                              fontWeight: 500,
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                        {result.tags.length > 4 && (
                          <span style={{
                            padding: '4px 10px',
                            color: '#a78bfa',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                          }}>
                            +{result.tags.length - 4} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Meta info */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: 12,
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      fontSize: '0.8rem',
                      color: '#64748b',
                    }}>
                      <div style={{ display: 'flex', gap: 12 }}>
                        {result.price && (
                          <span style={{ color: '#a78bfa', fontWeight: 600 }}>
                            {result.currency === 'ETB' ? '₦' : result.currency} {result.price.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <span style={{
                        color: '#8b5cf6',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontWeight: 600,
                      }}>
                        View <ArrowRight size={12} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '40px',
                paddingTop: '24px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                flexWrap: 'wrap',
              }}>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setPagination(prev => ({ ...prev, page }))}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: pagination.page === page
                        ? '1px solid rgba(168, 85, 247, 0.5)'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      background: pagination.page === page
                        ? 'rgba(168, 85, 247, 0.2)'
                        : 'rgba(255, 255, 255, 0.05)',
                      color: pagination.page === page ? '#d8b4fe' : '#e2e8f0',
                      cursor: 'pointer',
                      fontWeight: pagination.page === page ? '600' : '400',
                      fontSize: '0.875rem',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {page}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
