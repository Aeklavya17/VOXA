import React, { useState, useRef, useEffect } from 'react';
import { Heart, MessageCircle, Repeat2, Send, MoreHorizontal, BadgeCheck, Link as LinkIcon, Trash2, MapPin } from 'lucide-react';

function Post({ post, onLike, onRepost, onPostClick, onDelete, currentUser }) {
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

  const formatCount = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const handlePostClick = (e) => {
    // Don't navigate if clicking on actions
    if (e.target.closest('.post-actions') || e.target.closest('.post-more-container')) return;
    onPostClick?.(post);
  };

  const handleCopyLink = (e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/post/${post.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setShowMenu(false);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    if (window.confirm('Are you sure you want to delete this post?')) {
      onDelete?.(post.id);
    }
  };

  const isAuthor = currentUser?.id === post.authorId;

  return (
    <article className="post" onClick={handlePostClick} style={{ cursor: 'pointer', position: 'relative' }}>
      <div className="post-inner">
        <div className="post-avatar">
          <img src={post.avatar} alt={post.author} />
        </div>
        <div className="post-content">
          <header className="post-header">
            <a href="#" className="post-author">{post.author}</a>
            {post.verified && (
              <BadgeCheck className="post-verified" fill="currentColor" />
            )}
            <span className="post-time">{post.time}</span>
            <div className="post-more-container" ref={menuRef} style={{ position: 'relative', marginLeft: 'auto' }}>
              <button
                className="post-more"
                aria-label="More options"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
              >
                <MoreHorizontal size={18} />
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
                    onClick={handleCopyLink}
                    style={{
                      width: '100%', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px',
                      background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '15px'
                    }}
                  >
                    <LinkIcon size={18} />
                    Copy Link
                  </button>
                  {isAuthor && (
                    <button
                      onClick={handleDelete}
                      style={{
                        width: '100%', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px',
                        background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '15px'
                      }}
                    >
                      <Trash2 size={18} />
                      Delete Post
                    </button>
                  )}
                </div>
              )}
            </div>
          </header>

          <div className="post-body">
            {post.content && <p className="post-text">{post.content}</p>}
            {post.image && (
              <div className="post-image">
                <img src={post.image} alt="Post attachment" />
              </div>
            )}
            {post.video && (
              <div className="post-image">
                <video src={post.video} controls style={{ width: '100%', borderRadius: 12, display: 'block' }} />
              </div>
            )}
            {post.location && (
              <a
                href={`https://www.google.com/maps/search/${encodeURIComponent(post.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--accent)', fontSize: 13, marginTop: 6, textDecoration: 'none' }}
              >
                <MapPin size={14} />
                <span style={{ borderBottom: '1px solid transparent', transition: 'border-color 0.2s' }}
                  onMouseEnter={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onMouseLeave={(e) => e.target.style.borderColor = 'transparent'}
                >{post.location}</span>
              </a>
            )}
          </div>

          <div className="post-actions">
            <button
              className={`post-action like ${post.liked ? 'active' : ''}`}
              onClick={() => onLike(post.id)}
              aria-label="Like"
            >
              <Heart fill={post.liked ? 'currentColor' : 'none'} />
              {post.likes > 0 && <span>{formatCount(post.likes)}</span>}
            </button>

            <button
              className="post-action reply"
              aria-label="Reply"
              onClick={(e) => {
                e.stopPropagation();
                onPostClick?.(post);
              }}
            >
              <MessageCircle />
              {post.replies > 0 && <span>{formatCount(post.replies)}</span>}
            </button>

            <button
              className={`post-action repost ${post.reposted ? 'active' : ''}`}
              onClick={() => onRepost(post.id)}
              aria-label="Repost"
            >
              <Repeat2 />
              {post.reposts > 0 && <span>{formatCount(post.reposts)}</span>}
            </button>

            <button
              className="post-action share"
              aria-label="Share"
              onClick={handleCopyLink}
              style={{ position: 'relative' }}
            >
              <Send />
              {copied && (
                <span style={{
                  position: 'absolute', top: '-30px', left: '50%', transform: 'translateX(-50%)',
                  background: 'var(--text-primary)', color: 'var(--bg-primary)', padding: '4px 8px',
                  borderRadius: '4px', fontSize: '12px', whiteSpace: 'nowrap'
                }}>Copied!</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default Post;
