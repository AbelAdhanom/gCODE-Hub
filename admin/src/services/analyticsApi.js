import { apiService } from './api';

/**
 * Analytics API Service
 * Handles all analytics data fetching from real backend endpoints
 */

class AnalyticsApiService {
  constructor() {
    this.baseUrl = '/v1/admin/analytics';
    this.cacheTime = 30000; // 30 seconds
    this.cache = {};
  }

  /**
   * Map resource type to API endpoint
   */
  getEndpointForResourceType(resourceType) {
    const endpoints = {
      Vacancy: 'vacancies',
      Product: 'products',
      Service: 'services',
      Tender: 'tenders',
      Internship: 'internships',
      Course: 'courses',
      News: 'news',
      Event: 'events'
    };

    return endpoints[resourceType] || 'vacancies';
  }

  /**
   * Get analytics data for a resource type from real backend API
   */
  async getAnalytics({ resourceType, dateRange, dimensions }) {
    try {
      const endpoint = this.getEndpointForResourceType(resourceType);
      
      // Build query params
      const params = new URLSearchParams();
      if (dateRange?.start) {
        params.append('start', dateRange.start);
      }
      if (dateRange?.end) {
        params.append('end', dateRange.end);
      }

      // Call real backend endpoint
      const url = `${this.baseUrl}/${endpoint}?${params.toString()}`;
      console.log('Fetching analytics from:', url);
      const response = await apiService.get(url);
      
      console.log('Analytics response:', response);
      return response;
    } catch (error) {
      console.error('Error fetching analytics:', error);
      throw error;
    }
  }

  /**
   * Get all available dimensions for a resource type
   */
  async getDimensions(resourceType) {
    const dimensionMap = {
      Vacancy: ['Gender', 'Category', 'Location', 'Status'],
      Product: ['Category', 'Price Range', 'Status', 'Gender'],
      Service: ['Category', 'Provider', 'Gender', 'Status'],
      Tender: ['Category', 'Status', 'Bid Value'],
      Internship: ['Gender', 'Field', 'Duration', 'Outcome'],
      Course: ['Category', 'Difficulty', 'Gender', 'Status'],
      News: ['Category', 'Author', 'Gender', 'Status'],
      Event: ['Category', 'Location', 'Gender', 'Status']
    };

    return dimensionMap[resourceType] || [];
  }

  /**
   * Export analytics as CSV
   */
  async exportAsCSV(data, resourceType) {
    try {
      const csv = this.generateCSV(data);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `analytics_${resourceType.toLowerCase()}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      throw error;
    }
  }

  /**
   * Generate CSV content from data
   */
  generateCSV(data) {
    let csv = 'Analytics Report\n\n';

    if (data.keyMetrics) {
      csv += 'Key Metrics\n';
      csv += 'Metric,Value\n';
      Object.entries(data.keyMetrics).forEach(([key, value]) => {
        csv += `${key},${value}\n`;
      });
      csv += '\n';
    }

    if (data.dimensions) {
      csv += 'Dimensions\n';
      Object.entries(data.dimensions).forEach(([dimension, values]) => {
        csv += `\n${dimension}\n`;
        csv += 'Label,Value,Percentage\n';
        values.forEach(item => {
          csv += `${item.label},${item.value},${item.percentage}\n`;
        });
      });
    }

    return csv;
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache = {};
  }
}

export const analyticsApi = new AnalyticsApiService();
