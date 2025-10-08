import React from 'react';
import { useUser } from '../../contexts/UserContext';

const Header: React.FC = () => {
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <h1 className="header-title">Hiring Platform</h1>
        </div>
        
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className={`user-role ${user?.role}`}>
              {user?.role === 'admin' ? 'Admin' : 'Candidate'}
            </span>
          </div>
          
          <button 
            onClick={handleLogout}
            className="logout-button"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;