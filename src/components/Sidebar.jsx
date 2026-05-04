import React, { useState, useRef, useEffect } from 'react';
import { Home, Search, PenSquare, Heart, User, Menu, Settings as SettingsIcon, LogOut } from 'lucide-react';

function Sidebar({ currentPage, setCurrentPage, onLogout }) {
  const [showMenu, setShowMenu] = useState(false);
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

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <svg viewBox="0 0 32 32" fill="currentColor">
          <path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2zm6.5 10.5l-7.5 11-4.5-4.5 1.5-1.5 3 3 6-9 1.5 1z"/>
        </svg>
      </div>

      <nav className="sidebar-nav">
        <button 
          className={`nav-item ${currentPage === 'home' ? 'active' : ''}`}
          onClick={() => setCurrentPage('home')}
          aria-label="Home"
        >
          <Home strokeWidth={currentPage === 'home' ? 2.5 : 1.5} />
        </button>

        <button 
          className={`nav-item ${currentPage === 'search' ? 'active' : ''}`}
          onClick={() => setCurrentPage('search')}
          aria-label="Search"
        >
          <Search strokeWidth={currentPage === 'search' ? 2.5 : 1.5} />
        </button>

        <button 
          className={`nav-item ${currentPage === 'compose' ? 'active' : ''}`}
          onClick={() => setCurrentPage('compose')}
          aria-label="New post"
        >
          <PenSquare strokeWidth={currentPage === 'compose' ? 2.5 : 1.5} />
        </button>

        <button 
          className={`nav-item ${currentPage === 'activity' ? 'active' : ''}`}
          onClick={() => setCurrentPage('activity')}
          aria-label="Activity"
          style={{ position: 'relative' }}
        >
          <Heart strokeWidth={currentPage === 'activity' ? 2.5 : 1.5} />
          <span className="notification-dot" />
        </button>

        <button 
          className={`nav-item ${currentPage === 'profile' ? 'active' : ''}`}
          onClick={() => setCurrentPage('profile')}
          aria-label="Profile"
        >
          <User strokeWidth={currentPage === 'profile' ? 2.5 : 1.5} />
        </button>
      </nav>

      <div className="sidebar-profile" ref={menuRef} style={{ position: 'relative' }}>
        <button 
          className="sidebar-profile-btn" 
          aria-label="Menu"
          onClick={() => setShowMenu(!showMenu)}
        >
          <Menu />
        </button>

        {showMenu && (
          <div className="dropdown-menu" style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            marginBottom: '8px',
            background: 'var(--bg-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            zIndex: 10,
            minWidth: '200px',
            padding: '8px 0',
            overflow: 'hidden'
          }}>
            <button 
              onClick={() => {
                setShowMenu(false);
                setCurrentPage('settings');
              }}
              style={{
                width: '100%', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px',
                background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '15px', fontWeight: 500
              }}
            >
              <SettingsIcon size={18} />
              Settings
            </button>
            <div style={{ height: '1px', background: 'var(--border-color)', margin: '4px 0' }} />
            <button 
              onClick={() => {
                setShowMenu(false);
                onLogout?.();
              }}
              style={{
                width: '100%', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px',
                background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '15px', fontWeight: 500
              }}
            >
              <LogOut size={18} />
              Log out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
