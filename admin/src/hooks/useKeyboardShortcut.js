import { useEffect } from 'react';

/**
 * Custom hook for handling Ctrl+K / Cmd+K keyboard shortcut
 * @param {Function} callback - Function to call when shortcut is triggered
 */
export function useKeyboardShortcut(callback) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Check if Ctrl+K (Windows/Linux) or Cmd+K (macOS)
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        callback();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [callback]);
}
