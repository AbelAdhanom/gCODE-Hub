import { Settings, LogOut, Globe } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import NotificationButton from './NotificationButton';
import './ActionButtons.css';

export default function ActionButtons({ onLogout, isLoggingOut }) {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === 'en' ? 'am' : 'en';
    i18n.changeLanguage(nextLang);
    localStorage.setItem('language', nextLang);
  };

  return (
    <div className="admin-header-actions">
      <button className="admin-action-btn" onClick={toggleLanguage} type="button" aria-label="Toggle Language">
        <Globe size={18} />
        <span className="admin-action-label" style={{ fontWeight: 'bold' }}>{i18n.language === 'am' ? 'AM' : 'EN'}</span>
      </button>
      <NotificationButton />
      <NavLink to="/settings" className="admin-action-btn">
        <Settings size={18} />
        <span className="admin-action-label">{t('admin.settings.label', 'Settings')}</span>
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
        <span className="admin-action-label">{t('admin.logout', 'Logout')}</span>
      </button>
    </div>
  );
}
