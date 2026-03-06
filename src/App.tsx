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
  const { loadData, isLoaded } = useStore();
  const [sessionChecked, setSessionChecked] = React.useState(false);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [showLogin, setShowLogin] = React.useState(false);

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setSessionChecked(true);
      if (!session) {
        setShowLogin(true);
      } else {
        loadData();
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' && isAuthenticated) {
        alert("Your session expired. Please log in again.");
        setShowLogin(true);
      }

      setIsAuthenticated(!!session);

      if (session) {
        setShowLogin(false);
        localStorage.removeItem('guest-mode');
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          loadData();
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [loadData]);

  // Manual Test: Add 2 bookmarks to verify sync
  React.useEffect(() => {
    if (isAuthenticated && isLoaded) {
      const state = useStore.getState();
      const testUrl1 = 'https://google.com/test1';
      const testUrl2 = 'https://google.com/test2';

      if (!state.bookmarks.some(b => b.url === testUrl1)) {
        console.log('🧪 Adding manual test bookmark 1...');
        state.addBookmark({
          id: crypto.randomUUID(),
          title: 'Manual Test Bookmark 1',
          url: testUrl1,
          description: 'Added by Antigravity for sync testing',
          tags: ['test', 'manual'],
          folder: null,
          favorite: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      }
      if (!state.bookmarks.some(b => b.url === testUrl2)) {
        console.log('🧪 Adding manual test bookmark 2...');
        state.addBookmark({
          id: crypto.randomUUID(),
          title: 'Manual Test Bookmark 2',
          url: testUrl2,
          description: 'Added by Antigravity for sync testing',
          tags: ['test', 'manual'],
          folder: null,
          favorite: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });
      }
    }
  }, [isAuthenticated, isLoaded]);

  React.useEffect(() => {
    return useStore.getState().subscribeToRealtime();
  }, []);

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
        loadData();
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
