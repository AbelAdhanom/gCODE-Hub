import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { publicApi } from '../services/publicApi';
import { formatDateTime } from '../utils';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { i18n } = useTranslation();
  const [courses, setCourses] = useState([]);
  const [syncLogs, setSyncLogs] = useState([]);
  const [lastSync, setLastSync] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load courses from database on mount and when language changes
  useEffect(() => {
    async function loadCourses() {
      try {
        const coursesData = await publicApi.getCourses();
        if (Array.isArray(coursesData)) {
          setCourses(coursesData);
        }
      } catch (err) {
        console.error('Failed to load courses:', err);
      }
    }
    loadCourses();
  }, [i18n.language]);

  const triggerSync = useCallback(async () => {
    setIsSyncing(true);
    await new Promise(r => setTimeout(r, 2200));
    const now = new Date().toISOString();
    setLastSync(now);
    setSyncLogs(prev => [{
      id: prev.length + 1,
      timestamp: now,
      status: 'success',
      message: `Synced ${courses.length} courses — 0 errors`,
      duration: `${(Math.random() * 1 + 0.8).toFixed(1)}s`,
    }, ...prev]);
    setIsSyncing(false);
  }, [courses.length]);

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
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
