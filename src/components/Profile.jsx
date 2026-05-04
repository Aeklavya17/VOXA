import React, { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { postsAPI } from '../services/api';
import Feed from './Feed';
import EditProfileModal from './EditProfileModal';

function Profile({ user, onLike, onRepost, onPostClick, onDelete, onSettingsClick }) {
  const [activeTab, setActiveTab] = useState('threads');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchUserPosts();
    }
  }, [user?.id, activeTab]);

  const fetchUserPosts = async () => {
    setLoading(true);
    try {
      const data = await postsAPI.getUserPosts(user.id, activeTab);
      setPosts(data.posts || []);
    } catch (error) {
      console.error('Error fetching user posts:', error);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleShareProfile = () => {
    const url = `${window.location.origin}/profile/${user.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="profile">
      <header className="header">
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          padding: '16px',
          height: '60px'
        }}>
          <button 
            style={{ 
              width: 36, 
              height: 36, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              borderRadius: '50%',
              color: 'var(--text-primary)',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
            aria-label="Settings"
            onClick={onSettingsClick}
          >
            <Settings size={24} />
          </button>
          <span style={{ fontWeight: 600, fontSize: 16 }}>Profile</span>
          <div style={{ width: 36 }} />
        </div>
      </header>

      <div className="profile-header">
        <div className="profile-top">
          <div className="profile-info">
            <h1>{user.name}</h1>
            <span className="profile-handle">{user.handle}</span>
          </div>
          <div className="profile-avatar">
            <img src={user.avatar} alt={user.name} />
          </div>
        </div>

        <p className="profile-bio">{user.bio || 'No bio yet'}</p>

        <div className="profile-stats">
          <span className="profile-stat">
            <strong>{(user.followers || 0).toLocaleString()}</strong> followers
          </span>
          <span className="profile-stat">
            <strong>{(user.following || 0).toLocaleString()}</strong> following
          </span>
        </div>

        <div className="profile-actions">
          <button className="edit-profile-btn" onClick={() => setIsEditing(true)}>Edit profile</button>
          <button className="edit-profile-btn" onClick={handleShareProfile}>
            {copied ? 'Copied!' : 'Share profile'}
          </button>
        </div>
      </div>

      <div className="profile-tabs">
        <button 
          className={`profile-tab ${activeTab === 'threads' ? 'active' : ''}`}
          onClick={() => setActiveTab('threads')}
        >
          Threads
        </button>
        <button 
          className={`profile-tab ${activeTab === 'replies' ? 'active' : ''}`}
          onClick={() => setActiveTab('replies')}
        >
          Replies
        </button>
        <button 
          className={`profile-tab ${activeTab === 'reposts' ? 'active' : ''}`}
          onClick={() => setActiveTab('reposts')}
        >
          Reposts
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="loading-spinner" />
        </div>
      ) : posts.length > 0 ? (
        <Feed 
          posts={posts} 
          onLike={onLike} 
          onRepost={onRepost} 
          onPostClick={onPostClick} 
          onDelete={onDelete}
          currentUser={user}
        />
      ) : (
        <div className="empty-state">
          <h3>No threads yet</h3>
          <p>When you post, your threads will show up here.</p>
        </div>
      )}

      {isEditing && (
        <EditProfileModal user={user} onClose={() => setIsEditing(false)} />
      )}
    </div>
  );
}

export default Profile;
