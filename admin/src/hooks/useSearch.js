import { useState, useCallback } from 'react';
import { searchApi } from '../services/searchApi';

/**
 * Custom hook for managing search state and logic
 */
export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [responseTime, setResponseTime] = useState(null);

  const performSearch = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.trim().length === 0) {
      setResults([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await searchApi.search(searchQuery);
      setResults(data.results || []);
      setResponseTime(data.responseTime || 0);
    } catch (err) {
      setError(err.message || 'Search failed');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setError(null);
    setResponseTime(null);
  }, []);

  return {
    query,
    setQuery,
    results,
    setResults,
    isLoading,
    error,
    responseTime,
    performSearch,
    clearSearch,
  };
}
