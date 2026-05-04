import React, { useState } from 'react';
import { Search, BadgeCheck } from 'lucide-react';

function RightSidebar({ onUserClick, suggestedUsers = [], onFollow }) {
  const [searchQuery, setSearchQuery] = useState('');

  const trending = [
    { category: 'Technology', topic: 'React 19', posts: '12.4K posts' },
    { category: 'Development', topic: 'AI Development', posts: '8.9K posts' },
    { category: 'Design', topic: 'Figma Updates', posts: '5.2K posts' },
  ];

  const handleFollow = (userId, e) => {
    e.stopPropagation();
    onFollow?.(userId);
  };

  return (
    <aside className="right-sidebar">
      <div className="search-box">
        <Search className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="trending-section">
        <h2 className="trending-title">Trending Now</h2>
        {trending.map((item, index) => (
          <div key={index} className="trending-item">
            <div className="trending-category">{item.category}</div>
            <div className="trending-topic">{item.topic}</div>
            <div className="trending-posts">{item.posts}</div>
          </div>
        ))}
      </div>

      <div className="suggested-section">
        <h2 className="suggested-title">Who to follow</h2>
        {suggestedUsers.length > 0 ? (
          suggestedUsers.map((user) => (
            <div 
              key={user.id} 
              className="suggested-user"
              onClick={() => onUserClick?.(user)}
              style={{ cursor: 'pointer' }}
            >
              <div className="suggested-avatar">
                <img src={user.avatar} alt={user.name} />
              </div>
              <div className="suggested-info">
                <div className="suggested-name">
                  {user.name}
                  {user.verified && (
                    <BadgeCheck size={14} fill="#0095f6" color="#101010" />
                  )}
                </div>
                <div className="suggested-handle">{user.handle}</div>
              </div>
              <button 
                className={`follow-btn ${user.isFollowing ? 'following' : ''}`}
                onClick={(e) => handleFollow(user.id, e)}
              >
                {user.isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          ))
        ) : (
          <p style={{ color: 'var(--text-tertiary)', fontSize: '14px', padding: '12px 0' }}>
            No suggestions available
          </p>
        )}
      </div>
    </aside>
  );
}

export default RightSidebar;
