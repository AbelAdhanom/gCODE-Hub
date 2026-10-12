import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { searchApi } from '../../services/searchApi';
import { useDebounce } from '../../hooks/useDebounce';
import GlobalSearchBar from './GlobalSearchBar';
import SearchResultsDropdown from './SearchResultsDropdown';
import ActionButtons from './ActionButtons';
import './AdminHeader.css';

export default function AdminHeader() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Debounce the search query
  const debouncedQuery = useDebounce(query, 300);

  // Perform search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length === 0) {
      setResults([]);
      return;
    }

    const performSearch = async () => {
      setIsLoading(true);
      setSelectedIndex(-1);
      try {
        const searchResults = await searchApi.searchAllContentTypes(debouncedQuery);
        setResults(searchResults);
      } catch (error) {
        console.error('Search failed:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    performSearch();
  }, [debouncedQuery]);

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(-1);
  }, [results]);

  // Handle keyboard navigation in dropdown
  useEffect(() => {
    if (!isOpen || results.length === 0) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < results.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : results.length - 1
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results.length]);

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      setIsLoggingOut(false);
    }
  }, [logout, navigate]);

  return (
    <header className="admin-header">
      <div className="admin-header__container">
        {/* Logo/Branding - Left */}
        <div className="admin-header__logo">
          <span>gCODE Admin</span>
        </div>

        {/* Search Bar - Center */}
        <div className="admin-header__search-container">
          <GlobalSearchBar
            query={query}
            onChange={setQuery}
            onSubmit={(q) => {}} // Search happens via debounce
            isOpen={isOpen}
            onOpenChange={setIsOpen}
            isLoading={isLoading}
          />
          {isOpen && (
            <SearchResultsDropdown
              results={results}
              isLoading={isLoading}
              query={query}
              selectedIndex={selectedIndex}
              onSelectIndex={setSelectedIndex}
              onSelect={() => {
                setQuery('');
                setIsOpen(false);
              }}
            />
          )}
        </div>

        {/* Action Buttons - Right */}
        <ActionButtons 
          onLogout={handleLogout}
          isLoggingOut={isLoggingOut}
        />
      </div>
    </header>
  );
}
