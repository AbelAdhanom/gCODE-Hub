import { useEffect, useRef, useState } from 'react';
import { notificationService } from '../services/notificationService';

/**
 * Custom hook for polling notifications
 * Automatically checks for new notifications every 30 seconds (only when authenticated)
 */
export function useNotificationPolling(userId, enabled = true) {
  const pollingIntervalRef = useRef(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Check both enabled flag and if user has auth token
    const token = localStorage.getItem('auth_token');
    if (!enabled || !userId || !token) {
      return;
    }

    // Initial check
    const checkNotifications = async () => {
      try {
        const count = await notificationService.getUnreadCount();
        setUnreadCount(count);
      } catch (error) {
        // Silently fail if not authenticated
        if (error.message?.includes('Unauthorized') || error.message?.includes('401')) {
          setUnreadCount(0);
          return;
        }
        console.error('Failed to poll notifications:', error);
      }
    };

    // Check immediately
    checkNotifications();

    // Set up polling interval (every 30 seconds)
    pollingIntervalRef.current = setInterval(checkNotifications, 30000);

    // Cleanup
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [userId, enabled]);

  return { unreadCount };
}
