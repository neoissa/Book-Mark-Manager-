import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useStore } from './store';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { BookmarkManager } from './pages/BookmarkManager';
import { DedicatedApp } from './pages/DedicatedApp';

export default function App() {
  const { loadData, isLoaded } = useStore();

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-neutral-500 font-medium">Loading your workspace...</p>
        </div>
      </div>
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
