import React from 'react';

function Header({ activeTab, setActiveTab }) {
  return (
    <header className="header">
      <div className="header-tabs">
        <button 
          className={`header-tab ${activeTab === 'forYou' ? 'active' : ''}`}
          onClick={() => setActiveTab('forYou')}
        >
          For you
        </button>
        <button 
          className={`header-tab ${activeTab === 'following' ? 'active' : ''}`}
          onClick={() => setActiveTab('following')}
        >
          Following
        </button>
      </div>
    </header>
  );
}

export default Header;
