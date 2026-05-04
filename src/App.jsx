import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { postsAPI, usersAPI, activityAPI } from './services/api';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Composer from './components/Composer';
import Feed from './components/Feed';
import RightSidebar from './components/RightSidebar';
import MobileNav from './components/MobileNav';
import Profile from './components/Profile';
import Search from './components/Search';
import Activity from './components/Activity';
import PostDetail from './components/PostDetail';
import ComposeModal from './components/ComposeModal';
import UserProfile from './components/UserProfile';
import Settings from './components/Settings';
import Auth from './components/Auth';

function AppContent() {
  const { user, isAuthenticated, loading: authLoading, logout, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState('forYou');
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedPost, setSelectedPost] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [previousPage, setPreviousPage] = useState('home');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggestedUsers, setSuggestedUsers] = useState([]);

  // Fetch posts when authenticated or activeTab changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchPosts();
    }
  }, [isAuthenticated, activeTab]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchSuggestedUsers();
    }
  }, [isAuthenticated]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const data = await postsAPI.getFeed(1, activeTab);
      setPosts(data.posts || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestedUsers = async () => {
    try {
      const data = await usersAPI.getSuggested();
      setSuggestedUsers(data.users || []);
    } catch (error) {
      console.error('Error fetching suggested users:', error);
    }
  };

  const currentUser = user ? {
    id: user._id,
    name: user.name,
    handle: user.handle,
    avatar: user.avatar,
    bio: user.bio || '',
    followers: user.followers || 0,
    following: user.following || 0,
    verified: user.verified || false,
    isPrivate: user.isPrivate || false,
    notifications: user.notifications ?? true,
    darkMode: user.darkMode ?? true
  } : null;

  useEffect(() => {
    if (currentUser) {
      document.documentElement.setAttribute('data-theme', currentUser.darkMode ? 'dark' : 'light');
    }
  }, [currentUser?.darkMode]);

  const handleNewPost = async (content, image = null, video = null, location = null) => {
    try {
      const data = await postsAPI.createPost(content, image, video, location);
      if (data.success) {
        setPosts([data.post, ...posts]);
      }
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  const handleLike = async (postId) => {
    try {
      const data = await postsAPI.likePost(postId);
      if (data.success) {
        setPosts(posts.map(post => {
          if (post.id === postId) {
            return {
              ...post,
              liked: data.liked,
              likes: data.likes
            };
          }
          return post;
        }));

        // Update selected post if viewing detail
        if (selectedPost && selectedPost.id === postId) {
          setSelectedPost({
            ...selectedPost,
            liked: data.liked,
            likes: data.likes
          });
        }
      }
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleRepost = async (postId) => {
    try {
      const data = await postsAPI.repostPost(postId);
      if (data.success) {
        setPosts(posts.map(post => {
          if (post.id === postId) {
            return {
              ...post,
              reposted: data.reposted,
              reposts: data.reposts
            };
          }
          return post;
        }));

        if (selectedPost && selectedPost.id === postId) {
          setSelectedPost({
            ...selectedPost,
            reposted: data.reposted,
            reposts: data.reposts
          });
        }
      }
    } catch (error) {
      console.error('Error reposting:', error);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      const data = await postsAPI.deletePost(postId);
      if (data.success) {
        setPosts(posts.filter(post => post.id !== postId));
        if (selectedPost && selectedPost.id === postId) {
          handleBack();
        }
      }
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const handlePostClick = async (post) => {
    setPreviousPage(currentPage);
    try {
      const data = await postsAPI.getPost(post.id);
      if (data.success) {
        setSelectedPost(data.post);
      } else {
        setSelectedPost(post);
      }
    } catch (error) {
      setSelectedPost(post);
    }
    setCurrentPage('postDetail');
  };

  const handleUserClick = async (userData) => {
    setPreviousPage(currentPage);
    try {
      const data = await usersAPI.getUser(userData.id || userData._id);
      if (data.success) {
        setSelectedUser(data.user);
      } else {
        setSelectedUser(userData);
      }
    } catch (error) {
      setSelectedUser(userData);
    }
    setCurrentPage('userProfile');
  };

  const handleBack = () => {
    setCurrentPage(previousPage);
    setSelectedPost(null);
    setSelectedUser(null);
  };

  const handlePageChange = (page) => {
    if (page === 'compose') {
      setShowComposeModal(true);
    } else {
      setCurrentPage(page);
      setSelectedPost(null);
      setSelectedUser(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    setCurrentPage('home');
    setPosts([]);
  };

  const handleUpdateSettings = async (settings) => {
    const result = await updateProfile(settings);
    return result;
  };

  const handleFollow = async (userId) => {
    try {
      const data = await usersAPI.followUser(userId);
      if (data.success) {
        // Update suggested users
        setSuggestedUsers(suggestedUsers.map(u => {
          if (u.id === userId) {
            return { ...u, isFollowing: data.isFollowing, followers: data.followers };
          }
          return u;
        }));

        // Update selected user if viewing their profile
        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser({
            ...selectedUser,
            isFollowing: data.isFollowing,
            followers: data.followers
          });
        }
      }
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div className="loading">
          <div className="loading-spinner" />
        </div>
      </div>
    );
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    return <Auth />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <>
            <Header activeTab={activeTab} setActiveTab={setActiveTab} />
            <Composer user={currentUser} onPost={handleNewPost} />
            {loading ? (
              <div className="loading">
                <div className="loading-spinner" />
              </div>
            ) : (
              <Feed
                posts={posts}
                onLike={handleLike}
                onRepost={handleRepost}
                onPostClick={handlePostClick}
                onDelete={handleDeletePost}
                currentUser={currentUser}
              />
            )}
          </>
        );
      case 'search':
        return (
          <Search
            posts={posts}
            onUserClick={handleUserClick}
            onPostClick={handlePostClick}
          />
        );
      case 'activity':
        return <Activity onUserClick={handleUserClick} />;
      case 'profile':
        return (
          <Profile
            user={currentUser}
            posts={posts.filter(p => p.handle === currentUser.handle)}
            onLike={handleLike}
            onRepost={handleRepost}
            onPostClick={handlePostClick}
            onDelete={handleDeletePost}
            onSettingsClick={() => setCurrentPage('settings')}
          />
        );
      case 'postDetail':
        return selectedPost ? (
          <PostDetail
            post={selectedPost}
            onBack={handleBack}
            onLike={handleLike}
            onRepost={handleRepost}
            onDelete={handleDeletePost}
            currentUser={currentUser}
          />
        ) : null;
      case 'userProfile':
        return selectedUser ? (
          <UserProfile
            user={selectedUser}
            onBack={handleBack}
            posts={posts}
            onLike={handleLike}
            onRepost={handleRepost}
            onDelete={handleDeletePost}
            onFollow={handleFollow}
            currentUserId={currentUser?.id}
          />
        ) : null;
      case 'settings':
        return (
          <Settings
            onBack={() => setCurrentPage('profile')}
            onLogout={handleLogout}
            user={currentUser}
            onUpdateSettings={handleUpdateSettings}
          />
        );
      default:
        return (
          <div className="empty-state">
            <h3>Coming Soon</h3>
            <p>This feature is under development</p>
          </div>
        );
    }
  };

  return (
    <div className="app-container">
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={handlePageChange}
        onLogout={handleLogout}
      />

      <main className="main-content">
        {renderPage()}
      </main>

      {currentPage === 'home' && (
        <RightSidebar
          onUserClick={handleUserClick}
          suggestedUsers={suggestedUsers}
          onFollow={handleFollow}
        />
      )}
      <MobileNav currentPage={currentPage} setCurrentPage={handlePageChange} />

      {showComposeModal && (
        <ComposeModal
          user={currentUser}
          onPost={handleNewPost}
          onClose={() => setShowComposeModal(false)}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
