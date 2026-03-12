import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  TouchSensor,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useStore, Panel, Tab, City, ensureUUID } from '../store';
import { GripVertical, MoreVertical, ExternalLink, Star, Clock, FileText, Plus, X, Mail, CheckSquare, Globe, Check, CloudRain, Sun, Cloud, MapPin, Maximize2, Minimize2, Bookmark as BookmarkIcon, RefreshCw, Trash2, Rss, Settings as SettingsIcon, LogOut, AlertCircle } from 'lucide-react';
import { cn } from '../utils';
import { formatDistanceToNow } from 'date-fns';
import { PanelSettingsModal } from '../components/PanelSettingsModal';
import { PanelCustomizationModal } from '../components/PanelCustomizationModal';
import { ErrorBoundary } from '../components/ErrorBoundary';

export function Dashboard() {
  const { panels, updatePanelOrder, setPanels, tabs, addTab, deleteTab, syncWithSupabase, clearAllBookmarks, signOut, syncStatus } = useStore();

  const [activeTabId, setActiveTabId] = useState<string | null>(tabs.find(t => t.name === 'Gmail')?.id ?? tabs[0]?.id ?? null);
  const [mountedTabs, setMountedTabs] = useState<Set<string>>(new Set(activeTabId ? [activeTabId] : []));
  const [isAddingTab, setIsAddingTab] = useState(false);
  const tabScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tabScrollRef.current) {
      tabScrollRef.current.scrollLeft = 0;
    }
  }, []);
  const [newTabName, setNewTabName] = useState('');
  const [newTabUrl, setNewTabUrl] = useState('');
  const [editingPanel, setEditingPanel] = useState<Panel | null>(null);
  const [isCustomizingPanels, setIsCustomizingPanels] = useState(false);

  useEffect(() => {
    if (activeTabId && !mountedTabs.has(activeTabId)) {
      setMountedTabs(prev => new Set([...prev, activeTabId]));
    }
  }, [activeTabId, mountedTabs]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        useStore.getState().openBookmarkModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = panels.findIndex((p) => p.id === active.id);
      const newIndex = panels.findIndex((p) => p.id === over.id);

      const newPanels = arrayMove(panels, oldIndex, newIndex).map((panel, index) => ({
        ...panel,
        order: index,
      }));

      updatePanelOrder(newPanels);
    }
  };

  const togglePanelSize = (panelId: string) => {
    const newPanels = panels.map(p => {
      if (p.id === panelId) {
        const sizes: ('small' | 'medium' | 'large')[] = ['small', 'medium', 'large'];
        const currentIndex = Math.max(0, sizes.indexOf(p.size ?? 'small'));
        const nextSize = sizes[(currentIndex + 1) % sizes.length];
        return { ...p, size: nextSize };
      }
      return p;
    });
    setPanels(newPanels);
  };

  const sortedPanels = [...panels].sort((a, b) => a.order - b.order);

  const handleAddTab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTabName || !newTabUrl) return;

    let finalUrl = newTabUrl.trim();
    if (!finalUrl.startsWith('http')) {
      finalUrl = 'https://' + finalUrl;
    }

    const newTab: Tab = {
      id: crypto.randomUUID(),
      name: newTabName.trim(),
      url: finalUrl,
      icon: 'Globe'
    };

    addTab(newTab);
    setActiveTabId(newTab.id);
    setIsAddingTab(false);
    setNewTabName('');
    setNewTabUrl('');
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Mail': return <Mail size={16} />;
      case 'CheckSquare': return <CheckSquare size={16} />;
      case 'FileText': return <FileText size={16} />;
      default: return <Globe size={16} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">Dashboard</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => syncWithSupabase()}
              disabled={syncStatus === 'syncing'}
              className={cn(
                "p-2 rounded-lg transition-colors",
                syncStatus === 'syncing'
                  ? "text-neutral-400 bg-neutral-100 dark:bg-neutral-800"
                  : "text-neutral-600 hover:text-indigo-600 hover:bg-indigo-50 dark:text-neutral-400 dark:hover:text-indigo-400 dark:hover:bg-indigo-950/50"
              )}
              title="Force Sync"
            >
              <RefreshCw size={18} className={cn(syncStatus === 'syncing' && "animate-spin")} />
            </button>
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to clear ALL bookmarks? This cannot be undone.')) {
                  clearAllBookmarks();
                }
              }}
              className="p-2 text-neutral-600 hover:text-red-600 hover:bg-red-50 dark:text-neutral-400 dark:hover:text-red-400 dark:hover:bg-red-950/50 rounded-lg transition-colors"
              title="Clear All Bookmarks"
            >
              <Trash2 size={18} />
            </button>
            <button
              onClick={() => signOut()}
              className="p-2 text-neutral-600 hover:text-red-600 hover:bg-red-50 dark:text-neutral-400 dark:hover:text-red-400 dark:hover:bg-red-950/50 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut size={18} />
            </button>
            <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-800 mx-1" />
            <button
              onClick={() => setIsCustomizingPanels(true)}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-400 dark:hover:bg-indigo-900/50 px-3 py-1.5 rounded-md transition-colors"
            >
              Customize Panels
            </button>
          </div>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortedPanels.map(p => p.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {sortedPanels.map((panel) => (
                <SortablePanel
                  key={panel.id}
                  panel={panel}
                  togglePanelSize={togglePanelSize}
                  onSettingsClick={setEditingPanel}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm overflow-hidden flex flex-col h-[600px]">
        <div className="flex items-center gap-1 p-2 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50">
          <div
            ref={tabScrollRef}
            className="flex gap-1 overflow-x-auto scroll-smooth pb-2 scrollbar-hide shrink-0"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={cn(
                  "group flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors relative",
                  activeTabId === tab.id
                    ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-sm"
                    : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-white/50 dark:hover:bg-neutral-800/50"
                )}
              >
                <div className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-[10px] text-indigo-600 dark:text-indigo-400">
                  {tab.name.charAt(0)}
                </div>
                {tab.name}
                {!tab.isPermanent && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTab(tab.id);
                      if (activeTabId === tab.id) setActiveTabId(tabs[0]?.id || null);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded transition-all ml-1"
                  >
                    <X size={12} className="text-neutral-500" />
                  </button>
                )}
              </button>
            ))}
          </div>

          {isAddingTab ? (
            <form onSubmit={handleAddTab} className="flex items-center gap-2 ml-2 bg-white dark:bg-neutral-800 px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-900/50 shadow-sm shrink-0">
              <input
                autoFocus
                type="text"
                placeholder="Name"
                value={newTabName}
                onChange={e => setNewTabName(e.target.value)}
                className="w-24 text-sm outline-none bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
              />
              <div className="w-px h-4 bg-neutral-200 dark:bg-neutral-700"></div>
              <input
                type="text"
                placeholder="URL (https://...)"
                value={newTabUrl}
                onChange={e => setNewTabUrl(e.target.value)}
                className="w-40 text-sm outline-none bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
              />
              <button type="submit" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 p-1">
                <Check size={16} />
              </button>
              <button type="button" onClick={() => setIsAddingTab(false)} className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1">
                <X size={16} />
              </button>
            </form>
          ) : (
            <button
              onClick={() => setIsAddingTab(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-neutral-500 hover:text-neutral-800 hover:bg-neutral-200/50 transition-all shrink-0 ml-1"
            >
              <Plus size={16} />
              Add App
            </button>
          )}

          {activeTabId && (
            <button
              onClick={() => {
                const tab = tabs.find(t => t.id === activeTabId);
                if (tab) window.open(tab.url, '_blank');
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-[10px] font-black text-neutral-400 hover:text-indigo-600 hover:bg-white transition-all uppercase tracking-widest ml-auto mr-2"
              title="Open in new tab"
            >
              ⬡ Pop Out
            </button>
          )}
        </div>

        <div className="flex-1 bg-neutral-100 dark:bg-neutral-950/50 relative">
          {tabs.map(tab => mountedTabs.has(tab.id) ? (
            <iframe
              key={tab.id}
              src={tab.url}
              title={tab.name}
              className={cn(
                "absolute inset-0 w-full h-full border-none transition-opacity duration-200",
                activeTabId === tab.id ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              )}
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation-by-user-activation"
            />
          ) : null)}
          {tabs.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-400 dark:text-neutral-600">
              <Globe size={48} className="mb-4 opacity-20" />
              <p>No apps added yet.</p>
              <button
                onClick={() => setIsAddingTab(true)}
                className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
              >
                + Add your first app
              </button>
            </div>
          )}
        </div>
      </div>
      {editingPanel && (
        <PanelSettingsModal
          isOpen={!!editingPanel}
          onClose={() => setEditingPanel(null)}
          panel={editingPanel}
        />
      )}
      <PanelCustomizationModal
        isOpen={isCustomizingPanels}
        onClose={() => setIsCustomizingPanels(false)}
      />
    </div>
  );
}

const SortablePanel: React.FC<{
  panel: Panel;
  togglePanelSize: (id: string) => void;
  onSettingsClick: (panel: Panel) => void;
  key?: React.Key;
}> = ({ panel, togglePanelSize, onSettingsClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: panel.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm overflow-hidden flex flex-col h-[400px] transition-all",
        isDragging && "shadow-2xl ring-2 ring-indigo-500 scale-[1.02] z-50 opacity-50",
        "hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-500/50",
        panel.size === 'large' ? 'col-span-1 md:col-span-2 lg:col-span-3' :
          panel.size === 'medium' ? 'col-span-1 md:col-span-2 lg:col-span-2' :
            'col-span-1'
      )}
    >
      <div className={cn(
        "px-4 py-3 border-b flex items-center justify-between transition-colors",
        panel.type === 'bookmarks' && "bg-indigo-50/80 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900/50 text-indigo-900 dark:text-indigo-300",
        panel.type === 'news' && "bg-rose-50/80 dark:bg-rose-950/30 border-rose-100 dark:border-rose-900/50 text-rose-900 dark:text-rose-300",
        panel.type === 'reading-list' && "bg-amber-50/80 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/50 text-amber-900 dark:text-amber-300",
        panel.type === 'clock' && "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-300",
        panel.type === 'notes' && "bg-yellow-50/80 dark:bg-yellow-950/30 border-yellow-100 dark:border-yellow-900/50 text-yellow-900 dark:text-yellow-300",
        panel.type === 'add-bookmark' && "bg-blue-50/80 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900/50 text-blue-900 dark:text-blue-300",
        panel.type === 'weather' && "bg-sky-50/80 dark:bg-sky-950/30 border-sky-100 dark:border-sky-900/50 text-sky-900 dark:text-sky-300",
        panel.type === 'google-sites' && "bg-red-50/80 dark:bg-red-950/30 border-red-100 dark:border-red-900/50 text-red-900 dark:text-red-300",
        panel.type === 'work-bookmarks' && "bg-purple-50/80 dark:bg-purple-950/30 border-purple-100 dark:border-purple-900/50 text-purple-900 dark:text-purple-300",
        !['bookmarks', 'news', 'reading-list', 'clock', 'notes', 'add-bookmark', 'weather', 'google-sites', 'work-bookmarks'].includes(panel.type) && "bg-neutral-50/80 dark:bg-neutral-800 border-neutral-100 dark:border-neutral-800 text-neutral-900 dark:text-neutral-100"
      )}>
        <div className="flex items-center gap-2">
          <div
            {...attributes}
            {...listeners}
            className="p-1 -ml-1 opacity-50 hover:opacity-100 cursor-grab active:cursor-grabbing rounded"
          >
            <GripVertical size={16} />
          </div>
          <h3 className="font-semibold text-sm">{panel.title}</h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => togglePanelSize(panel.id)}
            className="p-1 opacity-50 hover:opacity-100 rounded"
            title="Resize Panel"
          >
            {panel.size === 'large' ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button
            onClick={() => onSettingsClick(panel)}
            className="p-1 opacity-50 hover:opacity-100 rounded"
            title="Panel Settings"
          >
            <MoreVertical size={16} />
          </button>
        </div>
      </div>
      <div className={cn(
        "flex-1 overflow-y-auto bg-white dark:bg-neutral-900",
        panel.type !== 'notes' && "p-4"
      )}>
        <ErrorBoundary name={panel.title}>
          <PanelContent panel={panel} />
        </ErrorBoundary>
      </div>
    </div>
  );
}

function PanelContent({ panel }: { panel: Panel }) {
  const { bookmarks, openBookmarkModal } = useStore();
  const navigate = useNavigate();
  const [isAddingCollection, setIsAddingCollection] = useState(false);
  const [collectionName, setCollectionName] = useState('');

  if (panel.type === 'add-bookmark') {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center shadow-inner">
          <Star size={32} />
        </div>
        <div>
          <h3 className="font-medium text-neutral-900 dark:text-neutral-100 mb-1">Save a new link</h3>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4 px-4">Keep track of your favorite websites, articles, and tools.</p>
        </div>

        {isAddingCollection ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (collectionName.trim()) {
                const newId = crypto.randomUUID();
                const { addFolder } = useStore.getState();
                addFolder({ id: newId, name: collectionName.trim(), parentId: null });
                setCollectionName('');
                setIsAddingCollection(false);
                navigate(`/bookmarks?folder=${newId}`);
              }
            }}
            className="flex items-center gap-2 w-full max-w-[240px]"
          >
            <input
              autoFocus
              type="text"
              placeholder="Collection Name"
              value={collectionName}
              onChange={(e) => setCollectionName(e.target.value)}
              className="flex-1 text-sm px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button type="submit" className="p-2 text-indigo-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg">
              <Check size={18} />
            </button>
            <button type="button" onClick={() => setIsAddingCollection(false)} className="p-2 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg">
              <X size={18} />
            </button>
          </form>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => openBookmarkModal()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm shadow-blue-600/20"
            >
              <Plus size={18} />
              Add Bookmark
            </button>
            <button
              onClick={() => setIsAddingCollection(true)}
              className="flex items-center gap-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 px-5 py-2.5 rounded-xl font-medium transition-all"
            >
              <BookmarkIcon size={18} />
              New Collection
            </button>
          </div>
        )}
      </div>
    );
  }

  if (panel.type === 'clock') {
    return <ClockPanel settings={panel.settings} panelId={panel.id} />;
  }

  if (panel.type === 'notes') {
    return <NotesPanel settings={panel.settings} panelId={panel.id} />;
  }

  if (panel.type === 'weather') {
    return <WeatherPanel settings={panel.settings} panelId={panel.id} />;
  }

  if (panel.type === 'most-used') {
    return <MostUsedPanel settings={panel.settings} panelId={panel.id} />;
  }

  if (panel.type === 'prayer-times') {
    return <PrayerTimesPanel settings={panel.settings} panelId={panel.id} />;
  }

  if (panel.type === 'todo') {
    return <TodoPanel settings={panel.settings} panelId={panel.id} />;
  }

  if (panel.type === 'bookmarks') {
    const recentBookmarks = [...bookmarks]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 8);

    return (
      <div className="grid grid-cols-4 gap-3">
        {recentBookmarks.map(bookmark => {
          let hostname = '';
          try {
            hostname = new URL(bookmark.url).hostname;
          } catch (e) {
            hostname = 'link';
          }

          return (
            <a
              key={bookmark.id}
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all text-center"
              title={bookmark.title}
            >
              <div className="w-12 h-12 bg-neutral-100 dark:bg-neutral-800 rounded-2xl flex items-center justify-center shadow-sm border border-neutral-200/60 dark:border-neutral-700 group-hover:shadow-md group-hover:border-indigo-200 dark:group-hover:border-indigo-500/50 transition-all overflow-hidden relative">
                <img
                  src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=64`}
                  alt=""
                  className="w-6 h-6 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <Star size={20} className="text-neutral-400 dark:text-neutral-600 hidden" />
              </div>
              <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate w-full transition-colors">
                {bookmark.title}
              </span>
            </a>
          );
        })}
        {recentBookmarks.length === 0 && (
          <div className="col-span-4 text-center py-8 text-neutral-400 text-sm">
            No bookmarks yet.
          </div>
        )}
      </div>
    );
  }

  if (panel.type === 'news') {
    return <NewsPanel settings={panel.settings} panelId={panel.id} />;
  }

  if (panel.type === 'google-sites') {
    const googleBookmarks = bookmarks.filter(b => {
      try {
        return new URL(b.url).hostname.includes('google');
      } catch {
        return false;
      }
    });

    return (
      <div className="space-y-3">
        {googleBookmarks.map(bookmark => {
          let hostname = 'google.com';
          try {
            hostname = new URL(bookmark.url).hostname;
          } catch { }

          return (
            <a
              key={bookmark.id}
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-100 dark:hover:border-neutral-700 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {bookmark.title}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                    {hostname}
                  </p>
                </div>
                <ExternalLink size={14} className="text-neutral-300 dark:text-neutral-600 group-hover:text-indigo-400 dark:group-hover:text-indigo-300 shrink-0" />
              </div>
            </a>
          );
        })}
        {googleBookmarks.length === 0 && (
          <div className="text-center py-8 text-neutral-400 text-sm">
            No Google sites bookmarked.
          </div>
        )}
      </div>
    );
  }

  if (panel.type === 'work-bookmarks') {
    const workBookmarks = bookmarks.filter(b => b.profile_type === 'work');

    return (
      <div className="space-y-3">
        {workBookmarks.map(bookmark => {
          let hostname = 'link';
          try {
            hostname = new URL(bookmark.url).hostname;
          } catch { }

          return (
            <a
              key={bookmark.id}
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-100 dark:hover:border-neutral-700 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {bookmark.title}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                    {hostname}
                  </p>
                </div>
                <ExternalLink size={14} className="text-neutral-300 dark:text-neutral-600 group-hover:text-indigo-400 dark:group-hover:text-indigo-300 shrink-0" />
              </div>
            </a>
          );
        })}
        {workBookmarks.length === 0 && (
          <div className="text-center py-8 text-neutral-400 text-sm">
            No work bookmarks.
            <br />
            <span className="text-xs">Switch to your Work profile to see bookmarks here.</span>
          </div>
        )}
      </div>
    );
  }

  if (panel.type === 'reading-list') {
    const readingList = bookmarks.filter(b => b.tags.includes('read-later') || b.tags.includes('reading-list'));

    return (
      <div className="space-y-3">
        {readingList.map(bookmark => {
          let hostname = 'link';
          try {
            hostname = new URL(bookmark.url).hostname;
          } catch { }

          return (
            <a
              key={bookmark.id}
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-100 dark:hover:border-neutral-700 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {bookmark.title}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                    {hostname}
                  </p>
                </div>
                <ExternalLink size={14} className="text-neutral-300 dark:text-neutral-600 group-hover:text-indigo-400 dark:group-hover:text-indigo-300 shrink-0" />
              </div>
            </a>
          );
        })}
        {readingList.length === 0 && (
          <div className="text-center py-8 text-neutral-400 text-sm">
            No items in reading list.
            <br />
            <span className="text-xs">Add a 'read-later' tag to bookmarks.</span>
          </div>
        )}
      </div>
    );
  }

  if (panel.type === 'favicon-grid') {
    return <FaviconGridPanel panel={panel} />;
  }

  return (
    <div className="flex items-center justify-center h-full text-neutral-400 text-sm">
      Coming soon: {panel.type}
    </div>
  );
}

function FaviconGridPanel({ panel }: { panel: Panel }) {
  const { bookmarks } = useStore();

  // High-density grid of icons
  const gridBookmarks = bookmarks.slice(0, 24); // Show up to 24 in the grid

  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
      {gridBookmarks.map(bookmark => {
        let domain = 'about:blank';
        try {
          domain = new URL(bookmark.url).hostname;
        } catch (e) { }
        const faviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;

        return (
          <a
            key={bookmark.id}
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center gap-1.5 p-1 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all text-center"
            title={bookmark.title}
          >
            <div className="w-10 h-10 rounded-lg bg-white dark:bg-neutral-800 shadow-sm border border-neutral-100 dark:border-neutral-700 flex items-center justify-center p-1.5 group-hover:scale-110 group-hover:shadow-md transition-all">
              <img src={faviconUrl} alt="" className="w-6 h-6 object-contain" />
            </div>
            <span className="text-[9px] font-bold text-neutral-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate w-full">
              {bookmark.title}
            </span>
          </a>
        );
      })}
    </div>
  );
}

function NewsPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const { newsSources, addNewsSource, deleteNewsSource, updateNewsSource } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [failedSources, setFailedSources] = useState<string[]>([]);

  const activeSources = newsSources.filter(s => s.enabled);

  useEffect(() => {
    const fetchNews = async () => {
      if (activeSources.length === 0 || isEditing) {
        setNews([]);
        setFailedSources([]);
        return;
      }
      setLoading(true);
      setFailedSources([]);
      try {
        const failed: string[] = [];
        const allNews = await Promise.all(
          activeSources.map(async (source) => {
            try {
              const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(source.url)}`);
              const data = await res.json();
              if (data.status === 'ok') {
                return data.items.map((item: any) => ({
                  id: item.guid || item.link,
                  title: item.title,
                  source: data.feed.title || source.name,
                  time: item.pubDate,
                  link: item.link
                }));
              } else {
                failed.push(source.name);
              }
            } catch (e) {
              console.error(`Failed to fetch source: ${source.name}`, e);
              failed.push(source.name);
            }
            return [];
          })
        );
        setFailedSources(failed);
        const sorted = allNews.flat().sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
        setNews(sorted.slice(0, 6));
      } catch (err) {
        console.error('Failed to fetch news', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [activeSources.map(s => s.id + s.enabled).join(','), isEditing]);

  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSourceName.trim() || !newSourceUrl.trim()) return;
    addNewsSource({
      id: crypto.randomUUID(),
      name: newSourceName.trim(),
      url: newSourceUrl.trim(),
      enabled: true
    });
    setNewSourceName('');
    setNewSourceUrl('');
    setIsAdding(false);
  };

  if (isEditing) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between mb-3 px-1">
          <h4 className="font-bold text-neutral-900 dark:text-neutral-100 text-xs uppercase tracking-widest">Manage Sources</h4>
          <button onClick={() => setIsEditing(false)} className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-black uppercase">Done</button>
        </div>
        <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
          {newsSources.map(source => (
            <div key={source.id} className="flex items-center justify-between p-3 rounded-xl border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-800 hover:border-indigo-100 dark:hover:border-indigo-500/50 transition-all shadow-sm">
              <div className="flex items-center gap-3 overflow-hidden">
                <input
                  type="checkbox"
                  checked={source.enabled}
                  onChange={(e) => updateNewsSource(source.id, { enabled: e.target.checked })}
                  className="w-4 h-4 rounded border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-indigo-600 focus:ring-indigo-500/20"
                />
                <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200 truncate">{source.name}</span>
              </div>
              <button
                onClick={() => deleteNewsSource(source.id)}
                className="p-1.5 text-neutral-300 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {newsSources.length === 0 && (
            <div className="text-center py-8 text-neutral-400 text-xs italic">No sources added yet.</div>
          )}
        </div>
        <div className="pt-4 mt-auto">
          {isAdding ? (
            <form onSubmit={handleAddSource} className="space-y-2 p-3 bg-neutral-50 rounded-2xl border border-neutral-100 animate-in fade-in zoom-in-95 duration-200">
              <input
                autoFocus
                type="text"
                placeholder="Source Name (e.g. CNN)"
                value={newSourceName}
                onChange={e => setNewSourceName(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl border-none bg-white shadow-sm outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
              <input
                type="text"
                placeholder="RSS Feed URL"
                value={newSourceUrl}
                onChange={e => setNewSourceUrl(e.target.value)}
                className="w-full text-sm px-3 py-2 rounded-xl border-none bg-white dark:bg-neutral-800 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
              />
              <div className="flex items-center gap-2 pt-1">
                <button type="submit" className="flex-1 py-2 text-xs font-black bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all active:scale-95">
                  ADD SOURCE
                </button>
                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-2 text-xs font-black bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400 rounded-xl hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-all">
                  CANCEL
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full flex items-center justify-center gap-2 py-3 text-xs font-black text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl border-2 border-dashed border-indigo-100 dark:border-indigo-900/50 transition-all"
            >
              <Plus size={14} strokeWidth={3} />
              ADD NEWS SOURCE
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3 opacity-40">
            <RefreshCw size={24} className="animate-spin text-indigo-500" />
            <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">Fetching Feed...</p>
          </div>
        ) : news.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center px-4 opacity-60">
            <Rss size={32} className="mb-3 text-neutral-300" />
            <p className="text-sm font-medium text-neutral-500">No active news feeds.</p>
            <p className="text-xs text-neutral-400 mt-1">Manage sources to add RSS feeds.</p>
          </div>
        ) : (
          news.map(item => (
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group block p-3 rounded-2xl bg-white dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-700 hover:border-indigo-100 dark:hover:border-indigo-500/50 hover:shadow-sm transition-all"
            >
              <h4 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 line-clamp-2 leading-tight transition-colors">
                {item.title}
              </h4>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 group-hover:text-indigo-400 transition-colors">
                  {item.source}
                </span>
                <span className="text-[10px] font-medium text-neutral-400 dark:text-neutral-500">
                  {formatDistanceToNow(new Date(item.time), { addSuffix: true })}
                </span>
              </div>
            </a>
          ))
        )}
      </div>
      {!loading && failedSources.length > 0 && (
        <div className="flex items-center gap-1.5 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 rounded-lg px-2 py-1.5 mt-2">
          <AlertCircle size={11} className="shrink-0" />
          <span>{failedSources.length} source{failedSources.length > 1 ? 's' : ''} failed: {failedSources.join(', ')}</span>
        </div>
      )}
      <div className="pt-3 mt-auto flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className={cn("w-1.5 h-1.5 rounded-full", loading ? "bg-amber-400 animate-pulse" : "bg-emerald-400")}></div>
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{loading ? 'Live Sync' : 'Up to date'}</span>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="text-[10px] font-black text-neutral-400 hover:text-indigo-600 uppercase tracking-widest transition-colors flex items-center gap-1"
        >
          <SettingsIcon size={12} />
          Sources
        </button>
      </div>
    </div>
  );
}

function NotesPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const [content, setContent] = useState(settings?.content || '');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const contentRef = useRef(content);
  const isTypingRef = useRef(false);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  // Sync from external changes (e.g. realtime updates from another device)
  // Only overwrite if user isn't actively typing
  useEffect(() => {
    if (!isTypingRef.current) {
      setContent(settings?.content || '');
    }
  }, [settings?.content]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        // Save on unmount if there's a pending change
        const state = useStore.getState();
        state.setPanels(state.panels.map(p => p.id === panelId ? { ...p, settings: { ...p.settings, content: contentRef.current } } : p));
      }
    };
  }, [panelId]);

  // Sync local state to store with debounce
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    isTypingRef.current = true;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      isTypingRef.current = false;
      const state = useStore.getState();
      state.setPanels(state.panels.map(p => p.id === panelId ? { ...p, settings: { ...p.settings, content: newContent } } : p));
    }, 1000);
  };

  return (
    <div className="h-full flex flex-col bg-yellow-50/30 dark:bg-yellow-950/10">
      <div className="flex items-center justify-between p-2 border-b border-yellow-100/50 dark:border-yellow-900/30 bg-yellow-50/50 dark:bg-yellow-900/20">
        <span className="text-xs font-medium text-yellow-800 dark:text-yellow-400">Local Note</span>
        <button
          onClick={() => window.open('https://keep.google.com', '_blank', 'noopener,noreferrer')}
          className="text-xs flex items-center gap-1 text-yellow-700 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-200 bg-yellow-100/50 dark:bg-yellow-900/40 hover:bg-yellow-200/50 dark:hover:bg-yellow-900/60 px-2 py-1 rounded transition-colors"
        >
          <ExternalLink size={12} />
          Open Google Keep
        </button>
      </div>
      <textarea
        value={content}
        onChange={handleChange}
        placeholder="Type your notes here... (Auto-saves)"
        className="flex-1 w-full bg-transparent resize-none outline-none p-4 text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 leading-relaxed"
      />
    </div>
  );
}

const CityWeather: React.FC<{ city: City; unit: 'C' | 'F' }> = ({ city, unit }) => {
  const [data, setData] = useState<{ temp: number, condition: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const { deleteCity } = useStore();

  useEffect(() => {
    async function fetchWeather() {
      setFetchError(false);
      try {
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.name)}&count=1&language=en&format=json`);
        const geoData = await geoRes.json();

        if (geoData.results?.length > 0) {
          const { latitude, longitude } = geoData.results[0];
          const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
          const weatherData = await weatherRes.json();

          const code = weatherData.current_weather.weathercode;
          let condition = 'Clear';
          if (code >= 1 && code <= 3) condition = 'Cloudy';
          if (code >= 45 && code <= 48) condition = 'Fog';
          if (code >= 51 && code <= 67) condition = 'Rain';
          if (code >= 71 && code <= 77) condition = 'Snow';
          if (code >= 80 && code <= 82) condition = 'Showers';
          if (code >= 95) condition = 'Storm';

          setData({
            temp: Math.round(weatherData.current_weather.temperature),
            condition
          });
        } else {
          setFetchError(true);
        }
      } catch (err) {
        console.error('Weather fetch error', err);
        setFetchError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchWeather();
  }, [city.name]);

  const getIcon = (condition: string) => {
    switch (condition) {
      case 'Clear': return <Sun size={20} className="text-orange-400" />;
      case 'Cloudy': return <Cloud size={20} className="text-neutral-400" />;
      case 'Rain':
      case 'Showers': return <CloudRain size={20} className="text-sky-400" />;
      case 'Storm': return <CloudRain size={20} className="text-indigo-600" />;
      case 'Snow': return <Sun size={20} className="text-blue-200" />;
      default: return <Sun size={20} className="text-orange-400" />;
    }
  };

  return (
    <div className="group flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-neutral-50 to-white dark:from-neutral-800 dark:to-neutral-900 border border-neutral-100 dark:border-neutral-800 relative overflow-hidden transition-all hover:shadow-md hover:border-indigo-100 dark:hover:border-indigo-500/50">
      <div className="flex items-center gap-3 relative z-10">
        <div className="w-10 h-10 bg-white dark:bg-neutral-800 rounded-lg flex items-center justify-center shadow-sm border border-neutral-200/50 dark:border-neutral-700 group-hover:border-indigo-200 dark:group-hover:border-indigo-500/50 transition-all">
          {loading ? <RefreshCw size={18} className="animate-spin text-neutral-300 dark:text-neutral-600" /> : getIcon(data?.condition || 'Clear')}
        </div>
        <div>
          <h4 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">{city.name}</h4>
          <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-medium uppercase tracking-wider">
            {loading ? 'Fetching...' : fetchError ? 'Unavailable' : (data?.condition || 'Unknown')}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 relative z-10">
        <div className="text-2xl font-black text-neutral-900 dark:text-neutral-100 tabular-nums">
          {fetchError ? <AlertCircle size={18} className="text-red-400" title="Failed to load weather" /> : data ? (unit === 'F' ? `${Math.round(data.temp * 9 / 5 + 32)}°F` : `${data.temp}°C`) : '--°'}
        </div>
        <button
          onClick={() => deleteCity(city.id)}
          className="p-1.5 text-neutral-300 dark:text-neutral-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all opacity-0 group-hover:opacity-100"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

function WeatherPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const { cities, addCity } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newCityName, setNewCityName] = useState('');
  const [unit, setUnit] = useState<'C' | 'F'>('C');

  const handleAddCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityName.trim()) return;
    addCity({
      id: crypto.randomUUID(),
      name: newCityName.trim(),
      country: ''
    });
    setNewCityName('');
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 px-1">
        <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Monitored Cities</span>
        <button
          onClick={() => setUnit(unit === 'C' ? 'F' : 'C')}
          className="flex bg-neutral-100 dark:bg-neutral-800 p-0.5 rounded-lg border border-neutral-200/50 dark:border-neutral-700/50"
        >
          <div className={cn(
            "px-2 py-0.5 rounded-md text-[10px] font-black transition-all",
            unit === 'C' ? "bg-white dark:bg-neutral-700 text-indigo-600 shadow-sm" : "text-neutral-400"
          )}>°C</div>
          <div className={cn(
            "px-2 py-0.5 rounded-md text-[10px] font-black transition-all",
            unit === 'F' ? "bg-white dark:bg-neutral-700 text-indigo-600 shadow-sm" : "text-neutral-400"
          )}>°F</div>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
        {cities.map(city => (
          <CityWeather key={city.id} city={city} unit={unit} />
        ))}
        {cities.length === 0 && !isAdding && (
          <div className="py-12 text-center text-neutral-400">
            <Cloud size={40} className="mx-auto mb-3 opacity-10" />
            <p className="text-sm italic">No cities monitored.</p>
          </div>
        )}
      </div>

      <div className="pt-4 mt-auto">
        {isAdding ? (
          <form onSubmit={handleAddCity} className="flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-200">
            <input
              autoFocus
              type="text"
              placeholder="Enter city name..."
              value={newCityName}
              onChange={e => setNewCityName(e.target.value)}
              className="flex-1 text-sm px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400"
            />
            <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all active:scale-95">
              <Check size={16} />
            </button>
            <button type="button" onClick={() => setIsAdding(false)} className="p-2 text-neutral-400 hover:text-neutral-500 dark:hover:bg-neutral-800 rounded-xl transition-all">
              <X size={16} />
            </button>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center justify-center gap-2 py-3 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-2xl border-2 border-dashed border-indigo-100 dark:border-indigo-900/50 hover:border-indigo-200 dark:hover:border-indigo-500/50 transition-all active:scale-[0.98]"
          >
            <Plus size={16} strokeWidth={3} />
            Add Weather Monitor
          </button>
        )}
      </div>
    </div>
  );
}

function CollectionPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const { bookmarks, folders } = useStore();
  const collectionId = settings?.collectionId;
  const folder = folders.find(f => f.id === collectionId);

  const collectionBookmarks = bookmarks.filter(b => b.folder === collectionId);

  if (!folder) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-neutral-400 text-sm p-4 text-center">
        <BookmarkIcon size={24} className="mb-2 opacity-20" />
        <p>Collection not found or deleted.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {collectionBookmarks.map(bookmark => (
        <a
          key={bookmark.id}
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group block p-2 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-100 dark:hover:border-neutral-700 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center shrink-0 border border-neutral-200/50 dark:border-neutral-700 group-hover:border-indigo-200 dark:group-hover:border-indigo-500/50 transition-all overflow-hidden">
              <img
                src={`https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=32`}
                alt=""
                className="w-4 h-4 object-contain"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {bookmark.title}
              </h4>
            </div>
            <ExternalLink size={12} className="text-neutral-300 group-hover:text-indigo-400 shrink-0" />
          </div>
        </a>
      ))}
      {collectionBookmarks.length === 0 && (
        <div className="text-center py-8 text-neutral-400 text-sm">
          Empty collection.
        </div>
      )}
    </div>
  );
}

function MostUsedPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const { bookmarks } = useStore();

  const mostUsed = [...bookmarks]
    .filter(b => (b.openCount || 0) > 0)
    .sort((a, b) => (b.openCount || 0) - (a.openCount || 0))
    .slice(0, 6);

  if (mostUsed.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-neutral-400 text-sm p-4 text-center">
        <Clock size={24} className="mb-2 opacity-20" />
        <p>No activity yet. Your most visited sites will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {mostUsed.map(bookmark => (
        <a
          key={bookmark.id}
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group block p-2 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-100 dark:hover:border-neutral-700 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center shrink-0 border border-neutral-200/50 dark:border-neutral-700 group-hover:border-indigo-200 dark:group-hover:border-indigo-500/50 transition-all overflow-hidden relative">
              <img
                src={`https://www.google.com/s2/favicons?domain=${bookmark.url ? new URL(bookmark.url).hostname : 'google.com'}&sz=32`}
                alt=""
                className="w-4 h-4 object-contain"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
              <div className="absolute -bottom-0.5 -right-0.5 bg-neutral-900 border border-white/20 text-[8px] text-white px-1 rounded-sm font-black ring-1 ring-white/10">
                {bookmark.openCount}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {bookmark.title}
              </h4>
            </div>
            <ExternalLink size={12} className="text-neutral-300 group-hover:text-indigo-400 shrink-0" />
          </div>
        </a>
      ))}
    </div>
  );
}

function TodoPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const { todos, addTodo, toggleTodo, deleteTodo, profileType } = useStore();
  const [newTodoText, setNewTodoText] = useState('');

  const filteredTodos = todos.filter(t => t.profile_type === profileType);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;
    await addTodo(newTodoText.trim());
    setNewTodoText('');
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <form onSubmit={handleAdd} className="relative group">
        <input
          type="text"
          placeholder="Add a task..."
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          className="w-full px-4 py-3 bg-neutral-100/50 dark:bg-neutral-800/50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none pr-12 group-hover:bg-neutral-100 dark:group-hover:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
        />
        <button
          type="submit"
          disabled={!newTodoText.trim()}
          className="absolute right-2 top-1.5 p-1.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-0 disabled:scale-90"
        >
          <Plus size={16} />
        </button>
      </form>

      <div className="flex-1 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
        {filteredTodos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-neutral-400 text-sm py-12 text-center opacity-60">
            <CheckSquare size={32} className="mb-3 opacity-20" />
            <p>Your {profileType} tasks will appear here.</p>
          </div>
        ) : (
          filteredTodos.map((todo) => (
            <div
              key={todo.id}
              className="group flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-700 hover:border-indigo-100 dark:hover:border-indigo-500/50 hover:shadow-sm transition-all"
            >
              <button
                onClick={() => toggleTodo(todo.id)}
                className={cn(
                  "w-5 h-5 rounded-md border flex items-center justify-center transition-all",
                  todo.completed
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "border-neutral-300 dark:border-neutral-600 text-transparent hover:border-indigo-400"
                )}
              >
                <Check size={12} strokeWidth={4} />
              </button>
              <span className={cn(
                "flex-1 text-sm font-medium transition-all",
                todo.completed ? "text-neutral-400 dark:text-neutral-500 line-through" : "text-neutral-700 dark:text-neutral-200"
              )}>
                {todo.text}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function PrayerTimesPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const [times, setTimes] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [city, setCity] = useState(settings?.city || 'Detroit');

  useEffect(() => {
    async function fetchPrayers() {
      setLoading(true);
      setFetchError(false);
      try {
        const res = await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${city}&country=USA&method=2`);
        const data = await res.json();
        if (data.data) {
          setTimes(data.data.timings);
        } else {
          setFetchError(true);
        }
      } catch (err) {
        console.error('Prayer times error', err);
        setFetchError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchPrayers();
  }, [city]);

  const prayers = [
    { name: 'Fajr', time: times?.Fajr },
    { name: 'Dhuhr', time: times?.Dhuhr },
    { name: 'Asr', time: times?.Asr },
    { name: 'Maghrib', time: times?.Maghrib },
    { name: 'Isha', time: times?.Isha },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">{city} Prayers</span>
        <MapPin size={14} className="text-neutral-300 dark:text-neutral-600" />
      </div>

      <div className="grid gap-2">
        {prayers.map((prayer) => (
          <div key={prayer.name} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50/50 dark:bg-neutral-800/50 border border-neutral-100/50 dark:border-neutral-700/50 hover:bg-white dark:hover:bg-neutral-800 hover:border-indigo-100 dark:hover:border-indigo-500/50 transition-all group">
            <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{prayer.name}</span>
            <span className="text-sm font-black text-neutral-900 dark:text-neutral-100 tabular-nums">
              {loading ? '...' : prayer.time}
            </span>
          </div>
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-4">
          <RefreshCw size={20} className="animate-spin text-indigo-400 opacity-20" />
        </div>
      )}
      {!loading && fetchError && (
        <div className="flex items-center gap-2 text-xs text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-xl px-3 py-2 mt-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>Could not load prayer times. Check your connection and try again.</span>
        </div>
      )}
    </div>
  );
}

function ClockPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const [time, setTime] = useState(new Date());
  const { setPanels, panels } = useStore();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remoteTimezone = settings?.remoteTimezone || 'UTC';

  const updateTimezone = (tz: string) => {
    const newPanels = panels.map(p => p.id === panelId ? { ...p, settings: { ...p.settings, remoteTimezone: tz } } : p);
    setPanels(newPanels);
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex-1 bg-gradient-to-br from-indigo-500 to-indigo-700 dark:from-indigo-900 dark:to-neutral-950 rounded-xl p-4 text-white dark:text-indigo-100 flex flex-col justify-center relative overflow-hidden shadow-lg border dark:border-indigo-500/20">
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5">
          <Clock size={64} />
        </div>
        <p className="text-indigo-100 dark:text-indigo-400/80 text-sm font-medium mb-1 relative z-10">Local Time</p>
        <h2 className="text-4xl font-bold tracking-tight relative z-10">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </h2>
        <p className="text-indigo-100 dark:text-indigo-400/60 text-sm mt-1 relative z-10">
          {time.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
      </div>

      <div className="flex-1 bg-gradient-to-br from-emerald-500 to-teal-700 dark:from-emerald-950 dark:to-neutral-950 rounded-xl p-4 text-white dark:text-emerald-100 flex flex-col justify-center relative overflow-hidden shadow-lg border dark:border-emerald-500/20">
        <div className="absolute top-2 right-2 z-20">
          <select
            value={remoteTimezone}
            onChange={(e) => updateTimezone(e.target.value)}
            className="bg-white/10 dark:bg-black/40 border-none text-xs rounded-md text-white [&>option]:text-black outline-none py-1 px-2 cursor-pointer hover:bg-white/20 transition-colors"
          >
            <option value="UTC">UTC</option>
            <option value="Europe/London">London</option>
            <option value="Europe/Paris">Paris</option>
            <option value="Asia/Tokyo">Tokyo</option>
            <option value="Asia/Dubai">Dubai</option>
            <option value="America/New_York">New York</option>
            <option value="America/Los_Angeles">Los Angeles</option>
            <option value="Australia/Sydney">Sydney</option>
          </select>
        </div>
        <div className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-5">
          <Clock size={64} />
        </div>
        <p className="text-emerald-100 dark:text-emerald-400/80 text-sm font-medium mb-1 relative z-10">Remote Time</p>
        <h2 className="text-4xl font-bold tracking-tight relative z-10">
          {time.toLocaleTimeString([], { timeZone: remoteTimezone, hour: '2-digit', minute: '2-digit' })}
        </h2>
        <p className="text-emerald-100 dark:text-emerald-400/60 text-sm mt-1 relative z-10">
          {time.toLocaleDateString([], { timeZone: remoteTimezone, weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
      </div>
    </div>
  );
}
