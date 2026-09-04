import { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [courses, setCourses] = useState([]);
  const [syncLogs, setSyncLogs] = useState([]);
  const [lastSync, setLastSync] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const triggerSync = useCallback(async () => {
    setIsSyncing(true);
    try {
      // This would trigger a real sync with the backend
      const token = localStorage.getItem('admin_auth_token');
      const response = await fetch('/api/v1/admin/lms/sync/trigger', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      
      const now = new Date().toISOString();
      setLastSync(now);
      
      if (data.success) {
        setSyncLogs(prev => [{
          id: prev.length + 1,
          timestamp: now,
          status: 'success',
          message: data.message || 'Sync completed successfully',
          duration: data.duration || '0s',
        }, ...prev]);
      } else {
        setSyncLogs(prev => [{
          id: prev.length + 1,
          timestamp: now,
          status: 'error',
          message: data.message || 'Sync failed',
          duration: data.duration || '0s',
        }, ...prev]);
      }
    } catch (error) {
      const now = new Date().toISOString();
      setLastSync(now);
      setSyncLogs(prev => [{
        id: prev.length + 1,
        timestamp: now,
        status: 'error',
        message: `Sync failed: ${error.message}`,
        duration: '0s',
      }, ...prev]);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const updateCourseEnrichment = useCallback((courseId, enrichment) => {
    setCourses(prev => prev.map(c =>
      c.id === courseId ? { ...c, enrichment: { ...c.enrichment, ...enrichment } } : c
    ));
  }, []);

  return (
    <AppContext.Provider value={{
      courses, setCourses,
      syncLogs,
      lastSync,
      isSyncing,
      triggerSync,
      updateCourseEnrichment,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    console.error('useApp must be used within AppProvider, returning fallback context');
    return {
      courses: [],
      setCourses: () => {},
      syncLogs: [],
      lastSync: null,
      isSyncing: false,
      triggerSync: async () => {},
      updateCourseEnrichment: () => {},
    };
  }
  return ctx;
};
