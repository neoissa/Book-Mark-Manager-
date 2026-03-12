import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Bookmark as BookmarkIcon, Settings, Search, Plus, Cloud, Check, AlertCircle, Monitor, AppWindow, Briefcase, User, RefreshCw, Sun, Moon } from 'lucide-react';
import { useStore } from '../store';
import { cn } from '../utils';
import { BookmarkModal } from './BookmarkModal';
import { GlobalSearch } from './GlobalSearch';
import { SettingsDrawer } from './SettingsDrawer';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const {
    isSaving, lastSaved, loadError, searchQuery, setSearchQuery,
    isBookmarkModalOpen, closeBookmarkModal, openBookmarkModal,
    bookmarkToEdit, dedicatedApps, profileType, setProfileType,
    syncStatus, syncWithSupabase, settings, setSettings
  } = useStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  React.useEffect(() => {
    const root = window.document.documentElement;
    const theme = settings?.theme || 'system';

    const applyTheme = () => {
      if (theme === 'system') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        root.classList.toggle('dark', systemTheme === 'dark');
      } else {
        root.classList.toggle('dark', theme === 'dark');
      }
    };

    applyTheme();

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [settings?.theme]);

  const cycleTheme = () => {
    const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
    const currentTheme = (settings?.theme || 'system') as 'light' | 'dark' | 'system';
    const nextTheme = themes[(themes.indexOf(currentTheme) + 1) % themes.length];
    setSettings({ theme: nextTheme });
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col md:flex-row transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 dark:bg-black text-slate-300 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Monitor size={18} strokeWidth={2.5} />
          </div>
          <span className="font-semibold text-white tracking-wide">Book-Mark Manager</span>
        </div>

        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          <Link
            to="/"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              location.pathname === '/'
                ? "bg-indigo-500/10 text-indigo-400"
                : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </Link>

          <div className="pt-4 pb-2 px-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <span>Apps</span>
              <Link to="/app" className="hover:text-white transition-colors">
                <Plus size={14} />
              </Link>
            </div>
          </div>

          {dedicatedApps.map(app => (
            <Link
              key={app.id}
              to={`/app/${app.id}`}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                location.pathname === `/app/${app.id}`
                  ? "bg-indigo-500/10 text-indigo-400"
                  : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <AppWindow size={18} />
              <span className="truncate">{app.name}</span>
            </Link>
          ))}

          {dedicatedApps.length === 0 && (
            <Link
              to="/app"
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                location.pathname === '/app'
                  ? "bg-indigo-500/10 text-indigo-400"
                  : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <AppWindow size={18} />
              Add App
            </Link>
          )}

          <div className="pt-4 pb-2 px-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Library
            </div>
          </div>

          <Link
            to="/bookmarks"
            onClick={() => {
              // This is a bit of a hack to force a component update if already on the page
              // but react-router-dom should handle search param changes automatically
            }}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              location.pathname === '/bookmarks'
                ? "bg-indigo-500/10 text-indigo-400"
                : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <BookmarkIcon size={18} />
            All Bookmarks
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            {syncStatus === 'error' ? (
              <button
                onClick={() => syncWithSupabase()}
                className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors underline decoration-dotted"
              >
                <AlertCircle size={14} /> <span>Sync Error - Retry</span>
              </button>
            ) : syncStatus === 'syncing' || isSaving ? (
              <><RefreshCw size={14} className="animate-spin text-indigo-400" /> <span>Syncing...</span></>
            ) : lastSaved ? (
              <><Check size={14} className="text-emerald-400" /> <span>Synced</span></>
            ) : (
              <><Cloud size={14} /> <span>Cloud Sync Active</span></>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between px-6 shrink-0 transition-colors">
          <div className="flex-1 max-w-xl flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input
                type="text"
                placeholder="Search bookmarks (Ctrl+K)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-neutral-100 dark:bg-neutral-800 border-transparent rounded-lg text-sm focus:bg-white dark:focus:bg-neutral-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500/20 transition-all outline-none text-neutral-900 dark:text-neutral-100"
              />
            </div>
          </div>
          <div className="flex items-center gap-4 ml-4">
            {/* Profile Switcher */}
            <div className="flex bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl border border-neutral-200/50 dark:border-neutral-700/50">
              <button
                onClick={() => setProfileType('personal')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  profileType === 'personal'
                    ? "bg-white dark:bg-neutral-700 text-indigo-600 dark:text-indigo-400 shadow-sm shadow-indigo-500/10"
                    : "text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                )}
              >
                <User size={14} />
                Personal
              </button>
              <button
                onClick={() => setProfileType('work')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  profileType === 'work'
                    ? "bg-white dark:bg-neutral-700 text-indigo-600 dark:text-indigo-400 shadow-sm shadow-indigo-500/10"
                    : "text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                )}
              >
                <Briefcase size={14} />
                Work
              </button>
            </div>

            <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-800"></div>

            <button
              onClick={() => syncWithSupabase()}
              className="p-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors relative"
              title={syncStatus === 'error' ? 'Sync Error - Click to retry' : 'Sync with Cloud'}
            >
              {syncStatus === 'syncing' || isSaving ? (
                <RefreshCw size={20} className="animate-spin text-amber-500" />
              ) : syncStatus === 'error' ? (
                <Cloud size={20} className="text-red-500" />
              ) : (
                <Cloud size={20} className={lastSaved ? 'text-emerald-500' : ''} />
              )}
              {syncStatus === 'error' && (
                <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-neutral-900" />
              )}
            </button>

            <button
              onClick={cycleTheme}
              className="p-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title={`Theme: ${settings?.theme || 'system'}`}
            >
              {settings?.theme === 'light' ? <Sun size={20} /> :
                settings?.theme === 'dark' ? <Moon size={20} /> :
                  <Monitor size={20} />}
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              <Settings size={20} />
            </button>
            <button
              onClick={() => openBookmarkModal()}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Plus size={16} />
              Add Bookmark
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>

      <BookmarkModal
        isOpen={isBookmarkModalOpen}
        onClose={closeBookmarkModal}
        bookmarkToEdit={bookmarkToEdit}
      />
      <GlobalSearch />
      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
