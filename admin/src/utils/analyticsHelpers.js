/**
 * Analytics Helper Functions
 * Utilities for date ranges, formatting, and report generation
 */

/**
 * Get date range for preset options
 */
export function getPresetDateRange(preset) {
  const end = new Date();
  const start = new Date();

  switch (preset) {
    case 'last7days':
      start.setDate(end.getDate() - 7);
      return {
        preset: 'last7days',
        label: 'Last 7 days',
        start: formatDateForInput(start),
        end: formatDateForInput(end)
      };

    case 'last30days':
      start.setDate(end.getDate() - 30);
      return {
        preset: 'last30days',
        label: 'Last 30 days',
        start: formatDateForInput(start),
        end: formatDateForInput(end)
      };

    case 'last90days':
      start.setDate(end.getDate() - 90);
      return {
        preset: 'last90days',
        label: 'Last 90 days',
        start: formatDateForInput(start),
        end: formatDateForInput(end)
      };

    case 'ytd':
      start.setMonth(0, 1);
      return {
        preset: 'ytd',
        label: 'Year to date',
        start: formatDateForInput(start),
        end: formatDateForInput(end)
      };

    default:
      return {
        preset: 'last7days',
        label: 'Last 7 days',
        start: formatDateForInput(start),
        end: formatDateForInput(end)
      };
  }
}

/**
 * Format date to YYYY-MM-DD format for input fields
 */
export function formatDateForInput(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Format date range for display
 */
export function formatDateRange(dateRange) {
  if (!dateRange) return '';

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return `${formatDate(dateRange.start)} - ${formatDate(dateRange.end)}`;
}

/**
 * Format number for display (add thousands separator)
 */
export function formatNumber(num) {
  if (typeof num !== 'number') return num;
  return num.toLocaleString('en-US');
}

/**
 * Generate report filename
 */
export function generateReportFilename(resourceType, format = 'pdf') {
  const date = new Date().toISOString().split('T')[0];
  return `analytics_${resourceType.toLowerCase()}_${date}.${format}`;
}

/**
 * Calculate percentage change between two values
 */
export function calculatePercentageChange(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

/**
 * Get color for percentage indicator
 */
export function getPercentageColor(percentage) {
  if (percentage > 0) return '#10b981'; // green
  if (percentage < 0) return '#ef4444'; // red
  return '#64748b'; // gray
}

/**
 * Format time duration
 */
export function formatDuration(days) {
  if (days < 1) return '< 1 day';
  if (days === 1) return '1 day';
  if (days < 7) return `${days} days`;
  
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return '1 week';
  if (weeks < 4) return `${weeks} weeks`;

  const months = Math.floor(days / 30);
  if (months === 1) return '1 month';
  return `${months} months`;
}

/**
 * Average of an array of numbers
 */
export function calculateAverage(values) {
  if (values.length === 0) return 0;
  const sum = values.reduce((a, b) => a + b, 0);
  return Math.round(sum / values.length);
}

/**
 * Get total of an array of numbers
 */
export function calculateTotal(values) {
  return values.reduce((a, b) => a + b, 0);
}

/**
 * Sort array by percentage (descending)
 */
export function sortByPercentage(items, descending = true) {
  return [...items].sort((a, b) => {
    return descending
      ? b.percentage - a.percentage
      : a.percentage - b.percentage;
  });
}

/**
 * Sort array by value (descending)
 */
export function sortByValue(items, descending = true) {
  return [...items].sort((a, b) => {
    return descending ? b.value - a.value : a.value - b.value;
  });
}

/**
 * Get top N items from array
 */
export function getTopItems(items, count = 5) {
  return items.slice(0, count);
}

/**
 * Calculate cumulative distribution
 */
export function calculateCumulativePercentage(items) {
  let cumulative = 0;
  return items.map(item => {
    cumulative += item.percentage;
    return { ...item, cumulative };
  });
}
