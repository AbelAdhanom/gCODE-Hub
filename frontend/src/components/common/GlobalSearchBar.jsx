import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader, ArrowRight, X } from 'lucide-react';
import { searchApi } from '../../services/searchApi';

export default function GlobalSearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  // Load popular searches
  useEffect(() => {
    const loadPopular = async () => {
      try {
        const response = await searchApi.getPopularSearches();
        if (response.data) {
          setPopular(response.data);
        }
      } catch (err) {
        console.error('Failed to load popular searches:', err);
      }
    };

    loadPopular();
  }, []);

  // Debounced suggestions fetch
  const fetchSuggestions = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const response = await searchApi.getSuggestions(searchQuery, 8);
      if (response.data) {
        setSuggestions(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch suggestions:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce timer
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) {
        fetchSuggestions(query);
        setShowDropdown(true);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, fetchSuggestions]);

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    const items = query ? suggestions : popular.map(p => p.query);

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < items.length - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && items[selectedIndex]) {
          handleSearch(items[selectedIndex]);
        } else if (query) {
          handleSearch(query);
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        setSelectedIndex(-1);
        break;
      default:
        break;
    }
  };

  const handleSearch = (searchQuery) => {
    if (searchQuery.trim()) {
      setQuery('');
      setSuggestions([]);
      setShowDropdown(false);
      setSelectedIndex(-1);
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    inputRef.current?.focus();
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayItems = query ? suggestions : popular.map(p => p.query);

  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 240 }} ref={dropdownRef}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '8px',
        padding: '10px 14px',
        gap: '8px',
        transition: 'all 0.2s ease',
      }}>
        <Search size={16} color="#94a3b8" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query && setShowDropdown(true)}
          placeholder="Search products, services…"
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            color: '#e2e8f0',
            fontSize: '0.875rem',
            outline: 'none',
          }}
        />
        {loading && <Loader size={16} color="#a78bfa" style={{ animation: 'spin 1s linear infinite' }} />}
        {query && !loading && (
          <button
            onClick={handleClear}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#94a3b8',
              padding: 0,
              display: 'flex',
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showDropdown && displayItems.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: '8px',
          background: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '8px',
          zIndex: 1000,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
          maxHeight: '400px',
          overflowY: 'auto',
          backdropFilter: 'blur(10px)',
        }}>
          {displayItems.map((item, index) => (
            <button
              key={index}
              onClick={() => handleSearch(item)}
              onMouseEnter={() => setSelectedIndex(index)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '6px',
                border: 'none',
                background: selectedIndex === index ? 'rgba(168, 85, 247, 0.2)' : 'transparent',
                color: selectedIndex === index ? '#d8b4fe' : '#e2e8f0',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: '0.875rem',
                marginBottom: index < displayItems.length - 1 ? '4px' : '0',
                transition: 'all 0.1s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Search size={14} color="#94a3b8" />
                {item}
              </span>
              {selectedIndex === index && <ArrowRight size={14} />}
            </button>
          ))}
        </div>
      )}

      {/* Popular searches when input is empty */}
      {!query && showDropdown && popular.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: '8px',
          background: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '8px',
          padding: '12px',
          zIndex: 1000,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(10px)',
        }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600, marginBottom: '8px' }}>
            Trending Searches
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {popular.slice(0, 6).map((item, index) => (
              <button
                key={index}
                onClick={() => handleSearch(item.query)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(168, 85, 247, 0.3)',
                  background: 'rgba(168, 85, 247, 0.1)',
                  color: '#d8b4fe',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(168, 85, 247, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(168, 85, 247, 0.1)';
                }}
              >
                {item.query}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
