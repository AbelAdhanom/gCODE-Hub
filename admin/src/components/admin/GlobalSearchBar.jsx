import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import './GlobalSearchBar.css';

export default function GlobalSearchBar({ 
  query, 
  onChange, 
  onSubmit, 
  isOpen, 
  onOpenChange,
  isLoading 
}) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape' && isOpen) {
        onOpenChange(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onOpenChange]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    
    // Sanitize and limit input
    const sanitized = value
      .replace(/[<>'"]/g, '') // Remove potentially dangerous chars
      .substring(0, 100); // Max 100 chars

    onChange(sanitized);

    // Show dropdown if has content
    if (sanitized.trim().length > 0) {
      onOpenChange(true);
      onSubmit(sanitized);
    } else {
      onOpenChange(false);
    }
  };

  const handleClear = () => {
    onChange('');
    onOpenChange(false);
    inputRef.current?.focus();
  };

  const handleFocus = () => {
    setIsFocused(true);
    if (query.trim().length > 0) {
      onOpenChange(true);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Keep dropdown open for 200ms to allow clicking results
    setTimeout(() => {
      if (!isFocused) {
        onOpenChange(false);
      }
    }, 200);
  };

  return (
    <div className="admin-search-bar">
      <Search size={18} className="admin-search-bar__icon" />
      <input
        ref={inputRef}
        type="text"
        className="admin-search-bar__input"
        placeholder={t('admin.header.searchPlaceholder', 'Search everything... (Ctrl+K)')}
        value={query}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        aria-label="Search admin content"
      />
      {query && (
        <button
          type="button"
          className="admin-search-bar__clear"
          onClick={handleClear}
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}
      {isLoading && (
        <div className="admin-search-bar__spinner">
          <div className="spinner" style={{ width: 14, height: 14 }} />
        </div>
      )}
    </div>
  );
}
