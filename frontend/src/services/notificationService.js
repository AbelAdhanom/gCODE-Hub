import { publicApi } from './publicApi';

class NotificationService {
  constructor() {
    this.lastVacancyCheckTime = localStorage.getItem('gcode-last-vacancy-check') || 0;
    this.lastEventCheckTime = localStorage.getItem('gcode-last-event-check') || 0;
    this.lastNewsCheckTime = localStorage.getItem('gcode-last-news-check') || 0;
    this.lastTenderCheckTime = localStorage.getItem('gcode-last-tender-check') || 0;
    this.lastCourseCheckTime = localStorage.getItem('gcode-last-course-check') || 0;
    this.lastServiceCheckTime = localStorage.getItem('gcode-last-service-check') || 0;
    this.lastProductCheckTime = localStorage.getItem('gcode-last-product-check') || 0;
  }

  // Check for new notifications
  async checkForNewNotifications() {
    try {
      const notifications = await publicApi.getNotifications();
      return notifications || [];
    } catch (error) {
      console.error('Failed to check notifications:', error);
      return [];
    }
  }

  // Mark notification as read
  async markAsRead(notificationId) {
    try {
      return await publicApi.markNotificationRead(notificationId);
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }

  // Mark all notifications as read
  async markAllAsRead() {
    try {
      return await publicApi.markAllNotificationsRead();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  }

  // Get unread count
  async getUnreadCount() {
    try {
      const notifications = await publicApi.getNotifications();
      if (!Array.isArray(notifications)) return 0;
      return notifications.filter(n => n.status === 'unread').length;
    } catch (error) {
      console.error('Failed to get unread count:', error);
      return 0;
    }
  }

  // Helper: store last check time
  storeCheckTime(category) {
    const now = new Date().toISOString();
    localStorage.setItem(`gcode-last-${category}-check`, now);
    this[`last${category.charAt(0).toUpperCase() + category.slice(1)}CheckTime`] = now;
  }

  // Helper: get last check time
  getLastCheckTime(category) {
    return this[`last${category.charAt(0).toUpperCase() + category.slice(1)}CheckTime`] || 0;
  }
}

export const notificationService = new NotificationService();
