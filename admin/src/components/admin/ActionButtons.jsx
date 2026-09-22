import { Settings, LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import NotificationButton from './NotificationButton';
import './ActionButtons.css';

export default function ActionButtons({ onLogout, isLoggingOut }) {
  return (
    <div className="admin-header-actions">
      <NotificationButton />
      <NavLink to="/settings" className="admin-action-btn">
        <Settings size={18} />
        <span className="admin-action-label">Settings</span>
      </NavLink>
      <button 
        className="admin-action-btn admin-action-btn--logout" 
        onClick={onLogout}
        disabled={isLoggingOut}
        type="button"
        aria-label="Log out"
      >
        {isLoggingOut ? (
          <div className="spinner" style={{ width: 18, height: 18 }} />
        ) : (
          <LogOut size={18} />
        )}
        <span className="admin-action-label">Logout</span>
      </button>
    </div>
  );
}
