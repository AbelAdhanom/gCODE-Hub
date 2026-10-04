import { apiService } from './api';

/**
 * Notifications API Service
 * Handles fetching, clearing, and managing admin notifications for:
 * - New job applications (Vacancies)
 * - New tender proposals
 * - New internship applications
 * - New event registrations
 * - New consultation requests
 * - New product/service inquiries
 * - System alerts
 */

export class NotificationsApi {
  /**
   * Get all notifications for the current admin
   * @param {Object} options - Query options
   * @param {number} options.limit - Max notifications to fetch (default: 20)
   * @param {number} options.skip - Skip first N notifications (default: 0)
   * @param {string} options.type - Filter by notification type
   * @returns {Promise<Array>} Array of notification objects
   */
  async getNotifications(options = {}) {
    try {
      const params = new URLSearchParams();
      if (options.limit) params.append('limit', options.limit);
      if (options.skip) params.append('skip', options.skip);
      if (options.type) params.append('type', options.type);

      const query = params.toString() ? `?${params.toString()}` : '';
      const data = await apiService.get(`/v1/admin/notifications${query}`);
      
      // Format notifications with proper structure
      return (Array.isArray(data) ? data : data?.data || []).map(notification => ({
        id: notification._id || notification.id,
        title: notification.title,
        message: notification.message || notification.body || notification.description,
        type: notification.type, // 'vacancy_application', 'tender_proposal', 'internship_application', etc.
        read: notification.read !== undefined ? notification.read : (notification.status === 'read'),
        createdAt: notification.createdAt,
        link: notification.link || notification.relatedEntityId, // URL to view the item
        color: getNotificationColor(notification.type),
        icon: getNotificationIcon(notification.type)
      }));
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
      return [];
    }
  }

  /**
   * Get unread notification count
   * @returns {Promise<number>} Count of unread notifications
   */
  async getUnreadCount() {
    try {
      const data = await apiService.get('/v1/admin/notifications/count/unread');
      return data?.count || 0;
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
      return 0;
    }
  }

  /**
   * Mark a notification as read
   * @param {string} notificationId - ID of notification to mark as read
   * @returns {Promise<Object>} Updated notification
   */
  async markAsRead(notificationId) {
    try {
      return await apiService.patch(`/v1/admin/notifications/${notificationId}`, { read: true });
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      throw err;
    }
  }

  /**
   * Mark all notifications as read
   * @returns {Promise<Object>} Result object
   */
  async markAllAsRead() {
    try {
      return await apiService.post('/v1/admin/notifications/mark-all-read', {});
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
      throw err;
    }
  }

  /**
   * Clear/delete a single notification
   * @param {string} notificationId - ID of notification to clear
   * @returns {Promise<Object>} Result object
   */
  async clearNotification(notificationId) {
    try {
      return await apiService.delete(`/v1/admin/notifications/${notificationId}`);
    } catch (err) {
      console.error('Failed to clear notification:', err);
      throw err;
    }
  }

  /**
   * Clear all notifications
   * @returns {Promise<Object>} Result object
   */
  async clearAllNotifications() {
    try {
      return await apiService.post('/v1/admin/notifications/clear-all', {});
    } catch (err) {
      console.error('Failed to clear all notifications:', err);
      throw err;
    }
  }

  /**
   * Get notifications by type
   * @param {string} type - Notification type filter
   * @returns {Promise<Array>} Filtered notifications
   */
  async getNotificationsByType(type) {
    return this.getNotifications({ type });
  }
}

/**
 * Get the color for a notification type
 * @param {string} type - Notification type
 * @returns {string} Hex color code
 */
function getNotificationColor(type) {
  const colorMap = {
    'vacancy_application': '#22c55e',      // Green - new job application
    'tender_proposal': '#f59e0b',          // Amber - tender proposal
    'internship_application': '#0ea5e9',   // Sky blue - internship application
    'event_registration': '#8b5cf6',       // Purple - event registration
    'consultation_request': '#ec4899',     // Pink - consultation
    'product_inquiry': '#14b8a6',          // Teal - product inquiry
    'service_inquiry': '#6366f1',          // Indigo - service inquiry
    'news_published': '#ff8a00',           // Orange - news published
    'system_alert': '#ef4444',             // Red - system alert
    'default': '#ff8a00'                   // Orange - default
  };
  
  return colorMap[type] || colorMap.default;
}

/**
 * Get the emoji/icon for a notification type
 * @param {string} type - Notification type
 * @returns {string} Emoji or icon
 */
function getNotificationIcon(type) {
  const iconMap = {
    'vacancy_application': '💼',           // Job application
    'tender_proposal': '📋',               // Tender proposal
    'internship_application': '🎓',        // Internship application
    'event_registration': '📅',            // Event registration
    'consultation_request': '💬',          // Consultation request
    'product_inquiry': '📦',               // Product inquiry
    'service_inquiry': '🛠️',               // Service inquiry
    'news_published': '📰',                // News published
    'system_alert': '⚠️',                 // System alert
    'default': '🔔'                        // Default bell
  };
  
  return iconMap[type] || iconMap.default;
}

export const notificationsApi = new NotificationsApi();
