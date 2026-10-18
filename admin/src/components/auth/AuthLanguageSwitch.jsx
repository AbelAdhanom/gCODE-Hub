import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Check } from 'lucide-react';

export default function AuthLanguageSwitch() {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isAmharic = i18n.language?.startsWith('am');

  const languages = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'am', label: 'አማርኛ', flag: '🇪🇹' },
  ];

  const handleSelect = (code) => {
    i18n.changeLanguage(code);
    try {
      localStorage.setItem('language', code);
      localStorage.setItem('gcode-language', code);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = code;
      }
    } catch (e) {
      console.warn('Could not store language preference:', e);
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="auth-lang-wrapper" ref={dropdownRef}>
      <button
        type="button"
        className={`auth-lang-trigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('common.language', 'Language')}
        aria-expanded={open}
        title={isAmharic ? 'ቋንቋ ይምረጡ' : 'Select language'}
      >
        <Globe size={15} className="auth-lang-icon" />
        <span className="auth-lang-current">{isAmharic ? 'አማ' : 'EN'}</span>
      </button>

      {open && (
        <div className="auth-lang-menu" role="menu">
          {languages.map((lang) => {
            const isSelected = lang.code === 'am' ? isAmharic : !isAmharic;
            return (
              <button
                key={lang.code}
                type="button"
                className={`auth-lang-option ${isSelected ? 'is-selected' : ''}`}
                onClick={() => handleSelect(lang.code)}
                role="menuitem"
              >
                <span className="auth-lang-flag">{lang.flag}</span>
                <span className="auth-lang-name">{lang.label}</span>
                {isSelected && <Check size={14} className="auth-lang-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
