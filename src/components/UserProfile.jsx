import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, MoreHorizontal, BadgeCheck, Link as LinkIcon, Calendar } from 'lucide-react';
import { postsAPI } from '../services/api';
import Post from './Post';

function UserProfile({ user, onBack, onLike, onRepost, onFollow, onDelete, currentUserId }) {
  const [activeTab, setActiveTab] = useState('threads');
  const [isFollowing, setIsFollowing] = useState(user?.isFollowing || false);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followersCount, setFollowersCount] = useState(user?.followers || 0);
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchUserPosts();
    }
    setIsFollowing(user?.isFollowing || false);
    setFollowersCount(user?.followers || 0);
  }, [user?.id, activeTab]);

  const fetchUserPosts = async () => {
    setLoading(true);
    try {
      const data = await postsAPI.getUserPosts(user.id, activeTab);
      setUserPosts(data.posts || []);
    } catch (error) {
      console.error('Error fetching user posts:', error);
      setUserPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = () => {
    return 'Joined January 2024';
  };

  const handleFollow = async () => {
    const newIsFollowing = !isFollowing;
    setIsFollowing(newIsFollowing);
    setFollowersCount(prev => newIsFollowing ? prev + 1 : prev - 1);
    
    try {
      await onFollow?.(user.id);
    } catch (error) {
      // Revert on error
      setIsFollowing(!newIsFollowing);
      setFollowersCount(prev => newIsFollowing ? prev - 1 : prev + 1);
    }
  };

  const isOwnProfile = currentUserId === user?.id;

  const handleCopyProfile = () => {
    const url = `${window.location.origin}/profile/${user.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setShowMenu(false);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="user-profile">
      <header className="user-profile-header">
        <button className="back-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={24} />
        </button>
        <div style={{ width: 40 }} />
        <div style={{ position: 'relative' }} ref={menuRef}>
          <button 
            className="more-btn" 
            aria-label="More options"
            onClick={() => setShowMenu(!showMenu)}
          >
            <MoreHorizontal size={24} />
          </button>
          
          {showMenu && (
            <div className="dropdown-menu" style={{
              position: 'absolute',
              right: 0,
              top: '100%',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              zIndex: 10,
              minWidth: '150px',
              padding: '8px 0',
              overflow: 'hidden'
            }}>
              <button 
                onClick={handleCopyProfile}
                style={{
                  width: '100%', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px',
                  background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '15px'
                }}
              >
                <LinkIcon size={18} />
                {copied ? 'Copied!' : 'Copy Profile Link'}
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="user-profile-info">
        <div className="user-profile-top">
          <div className="user-profile-names">
            <h1 className="user-profile-name">
              {user.name}
              {user.verified && <BadgeCheck size={20} fill="var(--accent)" stroke="var(--bg-primary)" />}
            </h1>
            <span className="user-profile-handle">{user.handle}</span>
          </div>
          <div className="user-profile-avatar">
            <img src={user.avatar} alt={user.name} />
          </div>
        </div>

        {user.bio && <p className="user-profile-bio">{user.bio}</p>}

        <div className="user-profile-meta">
          {user.website && (
            <a href={user.website} className="user-profile-link" target="_blank" rel="noopener noreferrer">
              <LinkIcon size={14} />
              <span>{user.website.replace('https://', '')}</span>
            </a>
          )}
          <span className="user-profile-joined">
            <Calendar size={14} />
            <span>{formatDate()}</span>
          </span>
        </div>

        <div className="user-profile-stats">
          <span className="user-stat">
            <strong>{followersCount.toLocaleString()}</strong> followers
          </span>
          {user.following !== undefined && (
            <span className="user-stat">
              <strong>{(user.following || 0).toLocaleString()}</strong> following
            </span>
          )}
        </div>

        {!isOwnProfile && (
          <button 
            className={`follow-profile-btn ${isFollowing ? 'following' : ''}`}
            onClick={handleFollow}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </button>
        )}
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
      ) : userPosts.length > 0 ? (
        <div className="user-posts">
          {userPosts.map(post => (
            <Post 
              key={post.id}
              post={post}
              onLike={onLike}
              onRepost={onRepost}
              onDelete={onDelete}
              currentUser={{ id: currentUserId }}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>No threads yet</h3>
          <p>When {user.name} posts, their threads will show up here.</p>
        </div>
      )}
    </div>
  );
}

export default UserProfile;
