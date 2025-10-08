import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext';

const Sidebar: React.FC = () => {
  const { isAdmin, isCandidate } = useUser();
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname.startsWith(path) ? 'nav-link active' : 'nav-link';
  };

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <ul className="nav-list">
          <li className="nav-item">
            <Link to="/dashboard" className={isActive('/dashboard')}>
              Dashboard
            </Link>
          </li>
          
          <li className="nav-item">
            <Link to="/jobs" className={isActive('/jobs')}>
              Jobs
            </Link>
          </li>
          
          <li className="nav-item">
            <Link to="/applications" className={isActive('/applications')}>
              Applications
            </Link>
          </li>
          
          {isAdmin && (
            <>
              <li className="nav-item">
                <Link to="/questions" className={isActive('/questions')}>
                  Questions
                </Link>
              </li>
              
              <li className="nav-item">
                <Link to="/tests" className={isActive('/tests')}>
                  Tests
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;