// hooks/useNotifications.ts or hooks/notifications.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  relatedId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  appointmentReminders: boolean;
  messageAlerts: boolean;
  systemUpdates: boolean;
  marketingEmails: boolean;
}

const defaultPreferences: NotificationPreferences = {
  emailNotifications: true,
  pushNotifications: true,
  inAppNotifications: true,
  appointmentReminders: true,
  messageAlerts: true,
  systemUpdates: true,
  marketingEmails: false,
};

export function useNotifications() {
  const { data: session, status } = useSession();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (status !== 'authenticated' || !session) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await fetch('/api/notifications');

      if (!response.ok) {
        throw new Error(`Failed to fetch notifications: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && Array.isArray(data.data)) {
        setNotifications(data.data);
      } else {
        console.warn('Invalid notifications response:', data);
        setNotifications([]);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to fetch notifications'
      );
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [session, status]);

  // Fetch preferences
  const fetchPreferences = useCallback(async () => {
    if (status !== 'authenticated' || !session) {
      return;
    }

    try {
      console.log('Fetching notification preferences...');
      const response = await fetch('/api/notifications/preferences');

      console.log('Preferences response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to fetch preferences:', errorData);
        throw new Error(`Failed to fetch preferences: ${response.status}`);
      }

      const data = await response.json();
      console.log('Preferences data:', data);

      if (data.success && data.data) {
        setPreferences(data.data);
      } else {
        console.warn('Invalid preferences response, using defaults');
        setPreferences(defaultPreferences);
      }
    } catch (err) {
      console.error('Error fetching preferences:', err);
      // Keep default preferences on error
      setPreferences(defaultPreferences);
    }
  }, [session, status]);

  // Initial fetch
  useEffect(() => {
    if (status === 'authenticated') {
      fetchNotifications();
      fetchPreferences();
    } else if (status === 'unauthenticated') {
      setLoading(false);
      setNotifications([]);
    }
  }, [status, fetchNotifications, fetchPreferences]);

  // Mark notifications as read
  const markAsRead = useCallback(
    async (notificationIds: string[], read: boolean = true) => {
      if (!session) return;

      try {
        const response = await fetch('/api/notifications/read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notificationIds, read }),
        });

        if (!response.ok) {
          throw new Error('Failed to update read status');
        }

        // Update local state
        setNotifications(prev =>
          prev.map(n => (notificationIds.includes(n.id) ? { ...n, read } : n))
        );
      } catch (err) {
        console.error('Error marking notifications as read:', err);
        throw err;
      }
    },
    [session]
  );

  // Update preferences
  const updatePreferences = useCallback(
    async (newPreferences: Partial<NotificationPreferences>) => {
      if (!session) {
        throw new Error('Not authenticated');
      }

      try {
        const updatedPreferences = { ...preferences, ...newPreferences };

        console.log('Updating preferences:', updatedPreferences);

        const response = await fetch('/api/notifications/preferences', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedPreferences),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('Failed to update preferences:', errorData);
          throw new Error(errorData.message || 'Failed to update preferences');
        }

        const data = await response.json();
        console.log('Preferences updated:', data);

        if (data.success && data.data) {
          setPreferences(data.data);
        }

        return data;
      } catch (err) {
        console.error('Error updating preferences:', err);
        throw err;
      }
    },
    [session, preferences]
  );

  // Delete notification
  const deleteNotification = useCallback(
    async (notificationId: string) => {
      if (!session) return;

      try {
        const response = await fetch(`/api/notifications/${notificationId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete notification');
        }

        // Update local state
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
      } catch (err) {
        console.error('Error deleting notification:', err);
        throw err;
      }
    },
    [session]
  );

  return {
    notifications,
    preferences,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    fetchPreferences,
    markAsRead,
    updatePreferences,
    deleteNotification,
  };
}
