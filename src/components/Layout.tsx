import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Bookmark as BookmarkIcon, Settings, Search, Plus, Cloud, Check, AlertCircle, Monitor, AppWindow, Briefcase, User, RefreshCw } from 'lucide-react';
import { useStore } from '../store';
import { cn } from '../utils';
import { BookmarkModal } from './BookmarkModal';
import { GlobalSearch } from './GlobalSearch';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const {
    isSaving, lastSaved, loadError, searchQuery, setSearchQuery,
    isBookmarkModalOpen, closeBookmarkModal, openBookmarkModal,
    bookmarkToEdit, dedicatedApps, profileType, setProfileType,
    syncStatus, syncWithSupabase
  } = useStore();

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col shrink-0">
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
        <header className="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex-1 max-w-xl flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input
                type="text"
                placeholder="Search bookmarks (Ctrl+K)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-neutral-100 border-transparent rounded-lg text-sm focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-4 ml-4">
            {/* Profile Switcher */}
            <div className="flex bg-neutral-100 p-1 rounded-xl border border-neutral-200/50">
              <button
                onClick={() => setProfileType('personal')}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  profileType === 'personal'
                    ? "bg-white text-indigo-600 shadow-sm shadow-indigo-500/10"
                    : "text-neutral-500 hover:text-neutral-700"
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
                    ? "bg-white text-indigo-600 shadow-sm shadow-indigo-500/10"
                    : "text-neutral-500 hover:text-neutral-700"
                )}
              >
                <Briefcase size={14} />
                Work
              </button>
            </div>

            <div className="w-px h-6 bg-neutral-200"></div>

            <button className="p-2 text-neutral-400 hover:text-neutral-600 rounded-full hover:bg-neutral-100 transition-colors">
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
    </div>
  );
}
