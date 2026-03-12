import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useStore } from './store';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { BookmarkManager } from './pages/BookmarkManager';
import { DedicatedApp } from './pages/DedicatedApp';
import { LoginPage } from './pages/LoginPage';
import { supabase } from './lib/supabase';

export default function App() {
  const { isLoaded } = useStore();
  const [sessionChecked, setSessionChecked] = React.useState(false);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [showLogin, setShowLogin] = React.useState(false);

  // Effect 1: Auth state — runs once only, never re-runs
  React.useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setSessionChecked(true);
      if (!session) {
        setShowLogin(true);
      } else {
        useStore.getState().loadData();
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setShowLogin(true);
        return;
      }

      setIsAuthenticated(!!session);

      if (session) {
        setShowLogin(false);
        localStorage.removeItem('guest-mode');
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          useStore.getState().loadData();
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Effect 2: Realtime subscription — created when authenticated, torn down when not
  React.useEffect(() => {
    if (!isAuthenticated) return;
    const unsubscribe = useStore.getState().subscribeToRealtime();
    return unsubscribe;
  }, [isAuthenticated]);

  // Effect 3: Re-sync from Supabase whenever the tab becomes visible again
  // This is the key fix for cross-device sync — ensures Device B picks up changes made on Device A
  React.useEffect(() => {
    if (!isAuthenticated) return;
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('👁️ Tab became visible — pulling latest from Supabase');
        useStore.getState().loadData(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isAuthenticated]);

  if (!sessionChecked || (isAuthenticated && !isLoaded)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-neutral-500 dark:text-neutral-400 font-medium">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (showLogin && !isAuthenticated) {
    return (
      <LoginPage onLogin={() => {
        setShowLogin(false);
        useStore.getState().loadData();
      }} />
    );
  }

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/app/:id" element={<DedicatedApp />} />
          <Route path="/app" element={<DedicatedApp />} />
          <Route path="/bookmarks" element={<BookmarkManager />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
