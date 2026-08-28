import { createContext, useContext, useState, useCallback } from 'react';
import { courses as initialCourses, syncLogs as initialLogs } from '../data/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [courses, setCourses] = useState(initialCourses);
  const [syncLogs, setSyncLogs] = useState(initialLogs);
  const [lastSync, setLastSync] = useState('2026-08-06T08:00:00Z');
  const [isSyncing, setIsSyncing] = useState(false);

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
  if (!ctx) {
    console.error('useApp must be used within AppProvider, returning fallback context');
    return {
      courses: [],
      setCourses: () => {},
      syncLogs: [],
      lastSync: new Date().toISOString(),
      isSyncing: false,
      triggerSync: async () => {},
      updateCourseEnrichment: () => {},
    };
  }
  return ctx;
};
