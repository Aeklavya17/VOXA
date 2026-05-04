import React from 'react';
import { Home, Search, PenSquare, Heart, User } from 'lucide-react';

function MobileNav({ currentPage, setCurrentPage }) {
  return (
    <nav className="mobile-nav">
      <button 
        className={`mobile-nav-item ${currentPage === 'home' ? 'active' : ''}`}
        onClick={() => setCurrentPage('home')}
        aria-label="Home"
      >
        <Home strokeWidth={currentPage === 'home' ? 2.5 : 1.5} />
      </button>

      <button 
        className={`mobile-nav-item ${currentPage === 'search' ? 'active' : ''}`}
        onClick={() => setCurrentPage('search')}
        aria-label="Search"
      >
        <Search strokeWidth={currentPage === 'search' ? 2.5 : 1.5} />
      </button>

      <button 
        className={`mobile-nav-item ${currentPage === 'compose' ? 'active' : ''}`}
        onClick={() => setCurrentPage('compose')}
        aria-label="New post"
      >
        <PenSquare strokeWidth={currentPage === 'compose' ? 2.5 : 1.5} />
      </button>

      <button 
        className={`mobile-nav-item ${currentPage === 'activity' ? 'active' : ''}`}
        onClick={() => setCurrentPage('activity')}
        aria-label="Activity"
      >
        <Heart strokeWidth={currentPage === 'activity' ? 2.5 : 1.5} />
      </button>

      <button 
        className={`mobile-nav-item ${currentPage === 'profile' ? 'active' : ''}`}
        onClick={() => setCurrentPage('profile')}
        aria-label="Profile"
      >
        <User strokeWidth={currentPage === 'profile' ? 2.5 : 1.5} />
      </button>
    </nav>
  );
}

export default MobileNav;
