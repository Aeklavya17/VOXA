import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Repeat2, UserPlus, BadgeCheck, AtSign } from 'lucide-react';
import { activityAPI, usersAPI } from '../services/api';

function Activity({ onUserClick }) {
  const [activeTab, setActiveTab] = useState('all');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, [activeTab]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const filter = activeTab === 'all' ? 'all' : activeTab;
      const data = await activityAPI.getActivities(filter);
      setActivities(data.activities || []);
      
      // Mark as read
      if (data.activities?.length > 0) {
        await activityAPI.markAsRead();
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
      // Show placeholder data if API not available
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    try {
      await usersAPI.followUser(userId);
      // Update local state
      setActivities(activities.map(a => {
        if (a.user.id === userId) {
          return { ...a, following: true };
        }
        return a;
      }));
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'like':
        return <Heart size={16} fill="var(--like)" stroke="var(--like)" />;
      case 'follow':
        return <UserPlus size={16} stroke="var(--accent)" />;
      case 'reply':
        return <MessageCircle size={16} stroke="var(--accent)" />;
      case 'repost':
        return <Repeat2 size={16} stroke="var(--repost)" />;
      case 'mention':
        return <AtSign size={16} stroke="var(--accent)" />;
      default:
        return null;
    }
  };

  const getActionText = (type) => {
    switch (type) {
      case 'like':
        return 'liked your thread';
      case 'follow':
        return 'started following you';
      case 'reply':
        return 'replied to your thread';
      case 'repost':
        return 'reposted your thread';
      case 'mention':
        return 'mentioned you';
      default:
        return '';
    }
  };

  return (
    <div className="activity-page">
      <header className="activity-header">
        <h1>Activity</h1>
      </header>

      <div className="activity-tabs" style={{ display: 'flex', overflowX: 'auto', paddingBottom: '4px' }}>
        <button 
          className={`activity-tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All
        </button>
        <button 
          className={`activity-tab ${activeTab === 'follows' ? 'active' : ''}`}
          onClick={() => setActiveTab('follows')}
        >
          Follows
        </button>
        <button 
          className={`activity-tab ${activeTab === 'replies' ? 'active' : ''}`}
          onClick={() => setActiveTab('replies')}
        >
          Replies
        </button>
        <button 
          className={`activity-tab ${activeTab === 'reposts' ? 'active' : ''}`}
          onClick={() => setActiveTab('reposts')}
        >
          Reposts
        </button>
        <button 
          className={`activity-tab ${activeTab === 'likes' ? 'active' : ''}`}
          onClick={() => setActiveTab('likes')}
        >
          Likes
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="loading-spinner" />
        </div>
      ) : (
        <div className="activity-list">
          {activities.map(activity => (
            <div 
              key={activity.id} 
              className={`activity-item ${!activity.read ? 'unread' : ''}`}
              onClick={() => onUserClick?.(activity.user)}
              style={{ cursor: 'pointer' }}
            >
              <div className="activity-icon-wrapper">
                <div className="activity-avatar">
                  <img src={activity.user.avatar} alt={activity.user.name} />
                </div>
                <div className="activity-icon">
                  {getIcon(activity.type)}
                </div>
              </div>

              <div className="activity-content">
                <div className="activity-text">
                  <span className="activity-user-name">
                    {activity.user.name}
                    {activity.user.verified && (
                      <BadgeCheck size={14} fill="var(--accent)" stroke="var(--bg-primary)" />
                    )}
                  </span>
                  <span className="activity-action"> {getActionText(activity.type)}</span>
                  <span className="activity-time"> {activity.time}</span>
                </div>
                {activity.post && (
                  <p className="activity-post-preview">{activity.post.content}</p>
                )}
              </div>

              {activity.type === 'follow' && !activity.following && (
                <button 
                  className="follow-btn small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFollow(activity.user.id);
                  }}
                >
                  Follow
                </button>
              )}
            </div>
          ))}

          {activities.length === 0 && (
            <div className="empty-state">
              <h3>No activity yet</h3>
              <p>When there is activity on your account, it will show up here.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Activity;
