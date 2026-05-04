import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Heart, MessageCircle, Repeat2, Send, MoreHorizontal, BadgeCheck, Bookmark, Link as LinkIcon, Trash2, MapPin } from 'lucide-react';
import { postsAPI } from '../services/api';

function PostDetail({ post, onBack, onLike, onRepost, onDelete, currentUser }) {
  const [replyText, setReplyText] = useState('');
  const [replies, setReplies] = useState(post?.repliesList || []);
  const [submitting, setSubmitting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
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
    if (post?.repliesList) {
      setReplies(post.repliesList);
    }
  }, [post?.repliesList]);

  const formatCount = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim() || submitting) return;

    setSubmitting(true);
    try {
      const data = await postsAPI.replyToPost(post.id, replyText);
      if (data.success) {
        setReplies([data.reply, ...replies]);
        setReplyText('');
      }
    } catch (error) {
      console.error('Error submitting reply:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeReply = async (replyId) => {
    try {
      const data = await postsAPI.likePost(replyId);
      if (data.success) {
        setReplies(replies.map(reply => {
          if (reply.id === replyId) {
            return {
              ...reply,
              liked: data.liked,
              likes: data.likes,
            };
          }
          return reply;
        }));
      }
    } catch (error) {
      console.error('Error liking reply:', error);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/post/${post.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setShowMenu(false);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = () => {
    setShowMenu(false);
    if (window.confirm('Are you sure you want to delete this post?')) {
      onDelete?.(post.id);
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const isAuthor = currentUser?.id === post?.authorId;

  return (
    <div className="post-detail">
      <header className="post-detail-header">
        <button className="back-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={24} />
        </button>
        <h1>Thread</h1>
        <div style={{ width: 40 }} />
      </header>

      <article className="post-detail-main">
        <div className="post-detail-top">
          <div className="post-avatar">
            <img src={post.avatar} alt={post.author} />
          </div>
          <div className="post-detail-author">
            <div className="post-author-name">
              <span>{post.author}</span>
              {post.verified && <BadgeCheck size={16} fill="var(--accent)" stroke="var(--bg-primary)" />}
            </div>
            <span className="post-author-handle">{post.handle}</span>
          </div>
          <div className="post-more-container" ref={menuRef} style={{ position: 'relative' }}>
            <button
              className="post-more"
              aria-label="More options"
              onClick={() => setShowMenu(!showMenu)}
            >
              <MoreHorizontal size={20} />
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
        </div>

        <div className="post-detail-body">
          {post.content && <p className="post-detail-text">{post.content}</p>}
          {post.image && (
            <div className="post-detail-image">
              <img src={post.image} alt="Post attachment" />
            </div>
          )}
          {post.video && (
            <div className="post-detail-image">
              <video src={post.video} controls style={{ width: '100%', borderRadius: 12, display: 'block' }} />
            </div>
          )}
          {post.location && (
            <a
              href={`https://www.google.com/maps/search/${encodeURIComponent(post.location)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--accent)', fontSize: 14, marginTop: 8, textDecoration: 'none' }}
            >
              <MapPin size={15} />
              <span style={{ borderBottom: '1px solid transparent', transition: 'border-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.borderColor = 'var(--accent)'}
                onMouseLeave={(e) => e.target.style.borderColor = 'transparent'}
              >{post.location}</span>
            </a>
          )}
        </div>

        <div className="post-detail-time">
          <span>{post.time}</span>
          <span className="dot">·</span>
          <span>Voxa for Web</span>
        </div>

        <div className="post-detail-stats">
          <span><strong>{formatCount(post.reposts)}</strong> reposts</span>
          <span><strong>{formatCount(post.likes)}</strong> likes</span>
          <span><strong>{replies.length}</strong> replies</span>
        </div>

        <div className="post-detail-actions">
          <button
            className={`post-detail-action ${post.liked ? 'active like' : ''}`}
            onClick={() => onLike(post.id)}
            aria-label="Like"
          >
            <Heart size={22} fill={post.liked ? 'currentColor' : 'none'} />
          </button>
          <button className="post-detail-action" aria-label="Reply">
            <MessageCircle size={22} />
          </button>
          <button
            className={`post-detail-action ${post.reposted ? 'active repost' : ''}`}
            onClick={() => onRepost(post.id)}
            aria-label="Repost"
          >
            <Repeat2 size={22} />
          </button>
          <button
            className="post-detail-action"
            aria-label="Share"
            onClick={handleCopyLink}
            style={{ position: 'relative' }}
          >
            <Send size={22} />
            {copied && (
              <span style={{
                position: 'absolute', top: '-30px', left: '50%', transform: 'translateX(-50%)',
                background: 'var(--text-primary)', color: 'var(--bg-primary)', padding: '4px 8px',
                borderRadius: '4px', fontSize: '12px', whiteSpace: 'nowrap'
              }}>Copied!</span>
            )}
          </button>
          <button className="post-detail-action" aria-label="Bookmark">
            <Bookmark size={22} />
          </button>
        </div>
      </article>

      <div className="reply-composer">
        <div className="reply-composer-inner">
          <div className="reply-avatar">
            <img src={currentUser.avatar} alt={currentUser.name} />
          </div>
          <input
            type="text"
            className="reply-input"
            placeholder={`Reply to ${post.author}...`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmitReply()}
            disabled={submitting}
          />
          <button
            className="reply-submit"
            onClick={handleSubmitReply}
            disabled={!replyText.trim() || submitting}
          >
            {submitting ? '...' : 'Reply'}
          </button>
        </div>
      </div>

      <div className="replies-section">
        <h2 className="replies-title">Replies</h2>
        {replies.length > 0 ? (
          replies.map(reply => (
            <article key={reply.id} className="reply-item">
              <div className="reply-avatar">
                <img src={reply.avatar} alt={reply.author} />
              </div>
              <div className="reply-content">
                <div className="reply-header">
                  <span className="reply-author">{reply.author}</span>
                  {reply.verified && <BadgeCheck size={14} fill="var(--accent)" stroke="var(--bg-primary)" />}
                  <span className="reply-time">{reply.time}</span>
                </div>
                <p className="reply-text">{reply.content}</p>
                <div className="reply-actions">
                  <button
                    className={`reply-action ${reply.liked ? 'active' : ''}`}
                    onClick={() => handleLikeReply(reply.id)}
                  >
                    <Heart size={16} fill={reply.liked ? 'currentColor' : 'none'} />
                    {reply.likes > 0 && <span>{reply.likes}</span>}
                  </button>
                  <button className="reply-action" onClick={() => showToast('Replying to nested replies is coming soon')}>
                    <MessageCircle size={16} />
                  </button>
                  <button className="reply-action" onClick={() => showToast('Reposting replies is coming soon')}>
                    <Repeat2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <p>No replies yet. Be the first to reply!</p>
          </div>
        )}
      </div>

      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--text-primary)',
          color: 'var(--bg-primary)',
          padding: '12px 24px',
          borderRadius: '24px',
          zIndex: 1000,
          fontWeight: 500,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default PostDetail;
