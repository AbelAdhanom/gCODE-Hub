import { useState, useEffect, useCallback } from 'react';
import { analyticsApi } from '../services/analyticsApi';

/**
 * Custom hook for managing analytics data fetching and state
 * @param {Object} options - Configuration options
 * @param {string} options.resourceType - The resource type to fetch analytics for
 * @param {Object} options.dateRange - Date range for filtering
 * @param {Array} options.selectedDimensions - Selected dimension filters
 * @returns {Object} Analytics data, loading state, and helper methods
 */
export function useAnalytics({ resourceType, dateRange, selectedDimensions = [] }) {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    if (!resourceType) return;

    try {
      setLoading(true);
      setError(null);

      const data = await analyticsApi.getAnalytics({
        resourceType,
        dateRange,
        dimensions: selectedDimensions
      });

      setMetrics(data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [resourceType, dateRange, selectedDimensions]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return {
    metrics,
    loading,
    error,
    refetch: fetchAnalytics
  };
}
