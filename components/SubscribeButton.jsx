"use client";
import { useState, useEffect } from 'react';
import { UserPlus, UserCheck, Bell, BellOff } from 'lucide-react';

export default function SubscribeButton({ channelId, initialSubscribers = 0, isSubscribed = false }) {
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [subscribed, setSubscribed] = useState(isSubscribed);
  const [notifications, setNotifications] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/users/${channelId}/subscribe`, {
        method: subscribed ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ userId: 'current-user-id' }) // In real app, get from auth context
      });

      if (response.ok) {
        const data = await response.json();
        setSubscribed(!subscribed);
        setSubscribers(data.subscribers || subscribers + (subscribed ? -1 : 1));
      }
    } catch (error) {
      console.error('Error toggling subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationToggle = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/users/${channelId}/notifications`, {
        method: notifications ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setNotifications(!notifications);
      }
    } catch (error) {
      console.error('Error toggling notifications:', error);
    }
  };

  const formatSubscriberCount = (count) => {
    if (count < 1000) return count.toString();
    if (count < 1000000) return `${(count / 1000).toFixed(1)}K`;
    return `${(count / 1000000).toFixed(1)}M`;
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={handleSubscribe}
        disabled={loading}
        className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
          subscribed
            ? 'bg-muted text-muted-foreground hover:bg-muted/80'
            : 'bg-primary text-primary-foreground hover:bg-primary/90'
        } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {subscribed ? (
          <>
            <UserCheck className="h-4 w-4" />
            <span>Subscribed</span>
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4" />
            <span>Subscribe</span>
          </>
        )}
      </button>
      
      <span className="text-sm text-muted-foreground">
        {formatSubscriberCount(subscribers)} subscribers
      </span>

      {subscribed && (
        <button
          onClick={handleNotificationToggle}
          className={`p-2 rounded-lg transition-colors ${
            notifications 
              ? 'bg-primary text-primary-foreground' 
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
          title={notifications ? 'Turn off notifications' : 'Turn on notifications'}
        >
          {notifications ? (
            <Bell className="h-4 w-4" />
          ) : (
            <BellOff className="h-4 w-4" />
          )}
        </button>
      )}
    </div>
  );
}
