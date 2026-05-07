const API_URL = (function () {
  const localhost = ['localhost', '127.0.0.1'];
  const hostname = window.location.hostname;
  return localhost.includes(hostname) ? 'http://localhost:5000/api' : '/api';
})();

// Helper function to make API requests
async function request(endpoint, options = {}) {
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    credentials: 'include'
  };

  // Add token from localStorage if available
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// Auth API
export const authAPI = {
  register: (userData) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  }),

  login: (credentials) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),

  logout: () => request('/auth/logout', { method: 'POST' }),

  getMe: () => request('/auth/me'),

  updateProfile: (data) => request('/auth/update', {
    method: 'PUT',
    body: JSON.stringify(data)
  })
};

// Posts API
export const postsAPI = {
  getFeed: (page = 1, filter = 'forYou') => request(`/posts?page=${page}&filter=${filter}`),

  getPost: (id) => request(`/posts/${id}`),

  getUserPosts: (userId, filter = 'threads') => request(`/posts/user/${userId}?filter=${filter}`),

  createPost: (content, image = null, video = null, location = null) => request('/posts', {
    method: 'POST',
    body: JSON.stringify({ content, image, video, location })
  }),

  likePost: (id) => request(`/posts/${id}/like`, { method: 'PUT' }),

  repostPost: (id) => request(`/posts/${id}/repost`, { method: 'PUT' }),

  replyToPost: (id, content) => request(`/posts/${id}/reply`, {
    method: 'POST',
    body: JSON.stringify({ content })
  }),

  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' })
};

// Users API
export const usersAPI = {
  search: (query) => request(`/users/search?q=${encodeURIComponent(query)}`),

  getSuggested: () => request('/users/suggested'),

  getUser: (id) => request(`/users/${id}`),

  followUser: (id) => request(`/users/${id}/follow`, { method: 'PUT' }),

  getFollowers: (id) => request(`/users/${id}/followers`),

  getFollowing: (id) => request(`/users/${id}/following`)
};

// Activity API
export const activityAPI = {
  getActivities: (filter = 'all') => request(`/activity?filter=${filter}`),

  markAsRead: () => request('/activity/read', { method: 'PUT' }),

  getUnreadCount: () => request('/activity/unread-count')
};
