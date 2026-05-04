import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, BadgeCheck, X } from 'lucide-react';
import { usersAPI } from '../services/api';

function Search({ posts, onUserClick, onPostClick }) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('top');
  const [searchedUsers, setSearchedUsers] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    const saved = localStorage.getItem('voxa_recent_searches');
    return saved ? JSON.parse(saved) : ['react', 'design', 'startup'];
  });

  useEffect(() => {
    fetchSuggestedUsers();
  }, []);

  useEffect(() => {
    if (query) {
      const delaySearch = setTimeout(() => {
        searchUsers();
      }, 300);
      return () => clearTimeout(delaySearch);
    } else {
      setSearchedUsers([]);
    }
  }, [query]);

  const fetchSuggestedUsers = async () => {
    try {
      const data = await usersAPI.getSuggested();
      setSuggestedUsers(data.users || []);
    } catch (error) {
      console.error('Error fetching suggested users:', error);
    }
  };

  const searchUsers = async () => {
    setLoading(true);
    try {
      const data = await usersAPI.search(query);
      setSearchedUsers(data.users || []);
    } catch (error) {
      console.error('Error searching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (term) => {
    setQuery(term);
    // Save to recent searches
    const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('voxa_recent_searches', JSON.stringify(updated));
  };

  const handleFollow = async (userId, e) => {
    e.stopPropagation();
    try {
      await usersAPI.followUser(userId);
      // Update local state
      setSearchedUsers(searchedUsers.map(u => 
        u.id === userId ? { ...u, isFollowing: !u.isFollowing } : u
      ));
      setSuggestedUsers(suggestedUsers.map(u => 
        u.id === userId ? { ...u, isFollowing: !u.isFollowing } : u
      ));
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  const formatFollowers = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const filteredPosts = query
    ? posts.filter(post =>
        post.content.toLowerCase().includes(query.toLowerCase()) ||
        post.author.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div className="search-page">
      <header className="search-header">
        <div className="search-input-wrapper">
          <SearchIcon size={20} className="search-input-icon" />
          <input
            type="text"
            className="search-page-input"
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && query && handleSearch(query)}
            autoFocus
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery('')}>
              <X size={18} />
            </button>
          )}
        </div>
      </header>

      {query ? (
        <>
          <div className="search-tabs">
            <button 
              className={`search-tab ${activeTab === 'top' ? 'active' : ''}`}
              onClick={() => setActiveTab('top')}
            >
              Top
            </button>
            <button 
              className={`search-tab ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              Users
            </button>
            <button 
              className={`search-tab ${activeTab === 'posts' ? 'active' : ''}`}
              onClick={() => setActiveTab('posts')}
            >
              Posts
            </button>
          </div>

          {loading ? (
            <div className="loading">
              <div className="loading-spinner" />
            </div>
          ) : (
            <div className="search-results">
              {(activeTab === 'top' || activeTab === 'users') && searchedUsers.length > 0 && (
                <div className="search-section">
                  {activeTab === 'top' && <h3 className="search-section-title">Users</h3>}
                  {searchedUsers.slice(0, activeTab === 'top' ? 3 : undefined).map(user => (
                    <div key={user.id} className="search-user" onClick={() => onUserClick?.(user)}>
                      <div className="search-user-avatar">
                        <img src={user.avatar} alt={user.name} />
                      </div>
                      <div className="search-user-info">
                        <div className="search-user-name">
                          <span>{user.name}</span>
                          {user.verified && <BadgeCheck size={14} fill="var(--accent)" stroke="var(--bg-primary)" />}
                        </div>
                        <span className="search-user-handle">{user.handle}</span>
                        <span className="search-user-followers">{formatFollowers(user.followers)} followers</span>
                      </div>
                      <button 
                        className={`follow-btn ${user.isFollowing ? 'following' : ''}`}
                        onClick={(e) => handleFollow(user.id, e)}
                      >
                        {user.isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {(activeTab === 'top' || activeTab === 'posts') && filteredPosts.length > 0 && (
                <div className="search-section">
                  {activeTab === 'top' && <h3 className="search-section-title">Posts</h3>}
                  {filteredPosts.slice(0, activeTab === 'top' ? 3 : undefined).map(post => (
                    <div key={post.id} className="search-post" onClick={() => onPostClick?.(post)}>
                      <div className="search-post-avatar">
                        <img src={post.avatar} alt={post.author} />
                      </div>
                      <div className="search-post-content">
                        <div className="search-post-header">
                          <span className="search-post-author">{post.author}</span>
                          {post.verified && <BadgeCheck size={14} fill="var(--accent)" stroke="var(--bg-primary)" />}
                          <span className="search-post-time">{post.time}</span>
                        </div>
                        <p className="search-post-text">{post.content.slice(0, 100)}{post.content.length > 100 ? '...' : ''}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {searchedUsers.length === 0 && filteredPosts.length === 0 && (
                <div className="empty-state">
                  <h3>No results found</h3>
                  <p>Try searching for something else</p>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="search-suggestions">
          <h3 className="search-suggestions-title">Recent searches</h3>
          <div className="recent-searches">
            {recentSearches.map((term, index) => (
              <button 
                key={index} 
                className="recent-search-item"
                onClick={() => handleSearch(term)}
              >
                <SearchIcon size={16} />
                <span>{term}</span>
              </button>
            ))}
          </div>

          <h3 className="search-suggestions-title">Suggested for you</h3>
          {suggestedUsers.map(user => (
            <div key={user.id} className="search-user" onClick={() => onUserClick?.(user)}>
              <div className="search-user-avatar">
                <img src={user.avatar} alt={user.name} />
              </div>
              <div className="search-user-info">
                <div className="search-user-name">
                  <span>{user.name}</span>
                  {user.verified && <BadgeCheck size={14} fill="var(--accent)" stroke="var(--bg-primary)" />}
                </div>
                <span className="search-user-handle">{user.handle}</span>
                <span className="search-user-followers">{formatFollowers(user.followers)} followers</span>
              </div>
              <button 
                className={`follow-btn ${user.isFollowing ? 'following' : ''}`}
                onClick={(e) => handleFollow(user.id, e)}
              >
                {user.isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          ))}

          {suggestedUsers.length === 0 && (
            <div className="empty-state">
              <p>No suggestions available</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Search;
