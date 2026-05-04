import React from 'react';
import Post from './Post';

function Feed({ posts, onLike, onRepost, onPostClick, onDelete, currentUser }) {
  return (
    <div className="feed">
      {posts.map((post) => (
        <Post 
          key={post.id} 
          post={post} 
          onLike={onLike}
          onRepost={onRepost}
          onPostClick={onPostClick}
          onDelete={onDelete}
          currentUser={currentUser}
        />
      ))}
    </div>
  );
}

export default Feed;
