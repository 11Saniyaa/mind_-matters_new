import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const NotificationSystem = () => {
  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Check for daily journal reminder
    const checkDailyReminder = () => {
      const lastJournalTime = localStorage.getItem('lastJournalTime');
      const now = new Date();
      const today = now.toDateString();

      if (!lastJournalTime || new Date(lastJournalTime).toDateString() !== today) {
        // Check if it's evening (after 6 PM) and no journal entry today
        const hour = now.getHours();
        if (hour >= 18) {
          addNotification({
            id: 'daily_reminder',
            type: 'reminder',
            title: '📝 Daily Journal Reminder',
            message: "Don't forget to write in your journal today!",
            duration: 10000
          });
        }
      }
    };

    // Check for streak reminder
    const checkStreakReminder = () => {
      const streak = parseInt(localStorage.getItem('currentStreak') || '0');
      if (streak > 0) {
        addNotification({
          id: 'streak_reminder',
          type: 'info',
          title: `🔥 ${streak} Day Streak!`,
          message: 'Keep it up! Your consistency is amazing.',
          duration: 5000
        });
      }
    };

    // Initial checks
    checkDailyReminder();
    checkStreakReminder();

    // Set up interval for reminders (check every hour)
    const interval = setInterval(() => {
      checkDailyReminder();
    }, 3600000); // 1 hour

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const addNotification = (notification) => {
    setNotifications(prev => {
      // Avoid duplicates
      if (prev.some(n => n.id === notification.id)) {
        return prev;
      }
      return [...prev, notification];
    });

    // Auto remove after duration
    if (notification.duration) {
      setTimeout(() => {
        removeNotification(notification.id);
      }, notification.duration);
    }
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  if (!isAuthenticated || notifications.length === 0) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      top: '80px',
      right: '20px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxWidth: '350px'
    }}>
      {notifications.map(notification => (
        <div
          key={notification.id}
          style={{
            background: 'linear-gradient(135deg, #1e293b, #0f172a)',
            border: '1px solid #334155',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
            animation: 'slideIn 0.3s ease',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px'
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ 
              color: '#93c5fd', 
              fontWeight: 600, 
              marginBottom: '4px',
              fontSize: '14px'
            }}>
              {notification.title}
            </div>
            <div style={{ 
              color: '#cbd5e1', 
              fontSize: '13px',
              lineHeight: '1.4'
            }}>
              {notification.message}
            </div>
          </div>
          <button
            onClick={() => removeNotification(notification.id)}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              fontSize: '18px',
              padding: '0',
              lineHeight: '1'
            }}
          >
            ×
          </button>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default NotificationSystem;



