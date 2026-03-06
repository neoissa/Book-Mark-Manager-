import React, { useState, useEffect, useRef } from 'react';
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
import { useStore, Panel, Tab, City } from '../store';
import { GripVertical, MoreVertical, ExternalLink, Star, Clock, FileText, Plus, X, Mail, CheckSquare, Globe, Check, CloudRain, Sun, Cloud, MapPin, Maximize2, Minimize2, Bookmark as BookmarkIcon, RefreshCw } from 'lucide-react';
import { cn } from '../utils';
import { formatDistanceToNow } from 'date-fns';

export function Dashboard() {
  const { panels, updatePanelOrder, setPanels, bookmarks, tabs, addTab, deleteTab } = useStore();
  const [activeTabId, setActiveTabId] = useState<string | null>(tabs.length > 0 ? tabs[0].id : null);
  const [isAddingTab, setIsAddingTab] = useState(false);
  const [newTabName, setNewTabName] = useState('');
  const [newTabUrl, setNewTabUrl] = useState('');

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
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Dashboard</h1>
          <button className="text-sm font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md transition-colors">
            Customize Panels
          </button>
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
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      {/* Multi-Tab App Loader */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
        <div className="flex items-center gap-1 p-2 border-b border-neutral-100 bg-neutral-50 overflow-x-auto">
          {tabs.map(tab => (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={cn(
                "group flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition-all shrink-0",
                activeTabId === tab.id
                  ? "bg-white text-indigo-600 shadow-sm border border-neutral-200/60"
                  : "text-neutral-500 hover:text-neutral-800 hover:bg-neutral-200/50 border border-transparent"
              )}
            >
              {getIcon(tab.icon)}
              {tab.name}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const remaining = tabs.filter(t => t.id !== tab.id);
                  deleteTab(tab.id);
                  if (activeTabId === tab.id) setActiveTabId(remaining[0]?.id ?? null);
                }}
                className={cn(
                  "p-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity",
                  activeTabId === tab.id ? "hover:bg-indigo-50 text-indigo-400 hover:text-indigo-600" : "hover:bg-neutral-300 text-neutral-400 hover:text-neutral-600"
                )}
              >
                <X size={14} />
              </button>
            </div>
          ))}

          {isAddingTab ? (
            <form onSubmit={handleAddTab} className="flex items-center gap-2 ml-2 bg-white px-3 py-1.5 rounded-xl border border-indigo-200 shadow-sm shrink-0">
              <input
                autoFocus
                type="text"
                placeholder="Name"
                value={newTabName}
                onChange={e => setNewTabName(e.target.value)}
                className="w-24 text-sm outline-none bg-transparent"
              />
              <div className="w-px h-4 bg-neutral-200"></div>
              <input
                type="text"
                placeholder="URL (https://...)"
                value={newTabUrl}
                onChange={e => setNewTabUrl(e.target.value)}
                className="w-40 text-sm outline-none bg-transparent"
              />
              <button type="submit" className="text-indigo-600 hover:text-indigo-700 p-1">
                <Check size={16} />
              </button>
              <button type="button" onClick={() => setIsAddingTab(false)} className="text-neutral-400 hover:text-neutral-600 p-1">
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

        <div className="flex-1 bg-neutral-100 relative">
          {tabs.map(tab => (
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
          ))}
          {tabs.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-400">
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
    </div>
  );
}

function SortablePanel({
  panel,
  togglePanelSize
}: {
  panel: Panel;
  togglePanelSize: (id: string) => void
}) {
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
        "bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col h-[400px] transition-all",
        isDragging && "shadow-2xl ring-2 ring-indigo-500 scale-[1.02] z-50 opacity-50",
        "hover:shadow-md hover:border-indigo-200",
        panel.size === 'large' ? 'col-span-1 md:col-span-2 lg:col-span-3' :
          panel.size === 'medium' ? 'col-span-1 md:col-span-2 lg:col-span-2' :
            'col-span-1'
      )}
    >
      <div className={cn(
        "px-4 py-3 border-b flex items-center justify-between",
        panel.type === 'bookmarks' && "bg-indigo-50/80 border-indigo-100 text-indigo-900",
        panel.type === 'news' && "bg-rose-50/80 border-rose-100 text-rose-900",
        panel.type === 'reading-list' && "bg-amber-50/80 border-amber-100 text-amber-900",
        panel.type === 'clock' && "bg-emerald-50/80 border-emerald-100 text-emerald-900",
        panel.type === 'notes' && "bg-yellow-50/80 border-yellow-100 text-yellow-900",
        panel.type === 'add-bookmark' && "bg-blue-50/80 border-blue-100 text-blue-900",
        panel.type === 'weather' && "bg-sky-50/80 border-sky-100 text-sky-900",
        panel.type === 'google-sites' && "bg-red-50/80 border-red-100 text-red-900",
        panel.type === 'work-bookmarks' && "bg-purple-50/80 border-purple-100 text-purple-900",
        !['bookmarks', 'news', 'reading-list', 'clock', 'notes', 'add-bookmark', 'weather', 'google-sites', 'work-bookmarks'].includes(panel.type) && "bg-neutral-50/80 border-neutral-100 text-neutral-900"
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
          <button className="p-1 opacity-50 hover:opacity-100 rounded">
            <MoreVertical size={16} />
          </button>
        </div>
      </div>
      <div className={cn(
        "flex-1 overflow-y-auto bg-white",
        panel.type !== 'notes' && "p-4"
      )}>
        <PanelContent panel={panel} />
      </div>
    </div>
  );
}

function PanelContent({ panel }: { panel: Panel }) {
  const { bookmarks, openBookmarkModal } = useStore();

  if (panel.type === 'add-bookmark') {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
          <Star size={32} />
        </div>
        <div>
          <h3 className="font-medium text-neutral-900 mb-1">Save a new link</h3>
          <p className="text-sm text-neutral-500 mb-4 px-4">Keep track of your favorite websites, articles, and tools.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => openBookmarkModal()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm shadow-blue-600/20"
          >
            <Plus size={18} />
            Add Bookmark
          </button>
          <button
            onClick={() => {
              const name = window.prompt('Collection Name:');
              if (name) {
                const { addFolder } = useStore.getState();
                addFolder({ id: crypto.randomUUID(), name, parentId: null });
              }
            }}
            className="flex items-center gap-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-5 py-2.5 rounded-xl font-medium transition-all"
          >
            <BookmarkIcon size={18} />
            New Collection
          </button>
        </div>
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
              className="group flex flex-col items-center gap-2 p-2 rounded-xl hover:bg-neutral-50 transition-all"
              title={bookmark.title}
            >
              <div className="w-12 h-12 bg-neutral-100 rounded-2xl flex items-center justify-center shadow-sm border border-neutral-200/60 group-hover:shadow-md group-hover:border-indigo-200 transition-all overflow-hidden">
                <img
                  src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=64`}
                  alt=""
                  className="w-6 h-6 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <Star size={20} className="text-neutral-400 hidden" />
              </div>
              <span className="text-xs font-medium text-neutral-600 truncate w-full text-center group-hover:text-indigo-600 transition-colors">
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
        {googleBookmarks.map(bookmark => (
          <a
            key={bookmark.id}
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block p-3 rounded-xl hover:bg-neutral-50 border border-transparent hover:border-neutral-100 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-medium text-neutral-900 truncate group-hover:text-indigo-600 transition-colors">
                  {bookmark.title}
                </h4>
                <p className="text-xs text-neutral-500 truncate mt-0.5">
                  {new URL(bookmark.url).hostname}
                </p>
              </div>
              <ExternalLink size={14} className="text-neutral-300 group-hover:text-indigo-400 shrink-0" />
            </div>
          </a>
        ))}
        {googleBookmarks.length === 0 && (
          <div className="text-center py-8 text-neutral-400 text-sm">
            No Google sites bookmarked.
          </div>
        )}
      </div>
    );
  }

  if (panel.type === 'work-bookmarks') {
    const workBookmarks = bookmarks.filter(b => b.tags.includes('work'));

    return (
      <div className="space-y-3">
        {workBookmarks.map(bookmark => (
          <a
            key={bookmark.id}
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block p-3 rounded-xl hover:bg-neutral-50 border border-transparent hover:border-neutral-100 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-medium text-neutral-900 truncate group-hover:text-indigo-600 transition-colors">
                  {bookmark.title}
                </h4>
                <p className="text-xs text-neutral-500 truncate mt-0.5">
                  {new URL(bookmark.url).hostname}
                </p>
              </div>
              <ExternalLink size={14} className="text-neutral-300 group-hover:text-indigo-400 shrink-0" />
            </div>
          </a>
        ))}
        {workBookmarks.length === 0 && (
          <div className="text-center py-8 text-neutral-400 text-sm">
            No work bookmarks.
            <br />
            <span className="text-xs">Add a 'work' tag to bookmarks.</span>
          </div>
        )}
      </div>
    );
  }

  if (panel.type === 'reading-list') {
    const readingList = bookmarks.filter(b => b.tags.includes('read-later') || b.tags.includes('reading-list'));

    return (
      <div className="space-y-3">
        {readingList.map(bookmark => (
          <a
            key={bookmark.id}
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block p-3 rounded-xl hover:bg-neutral-50 border border-transparent hover:border-neutral-100 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-medium text-neutral-900 truncate group-hover:text-indigo-600 transition-colors">
                  {bookmark.title}
                </h4>
                <p className="text-xs text-neutral-500 truncate mt-0.5">
                  {new URL(bookmark.url).hostname}
                </p>
              </div>
              <ExternalLink size={14} className="text-neutral-300 group-hover:text-indigo-400 shrink-0" />
            </div>
          </a>
        ))}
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

  return (
    <div className="flex items-center justify-center h-full text-neutral-400 text-sm">
      Coming soon: {panel.type}
    </div>
  );
}

function NewsPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const { newsSources, addNewsSource, deleteNewsSource, updateNewsSource } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceUrl, setNewSourceUrl] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const activeSources = newsSources.filter(s => s.enabled);

  // Mock news based on sources
  const mockNews = activeSources.flatMap((source, i) => [
    { id: `${source.id}-1`, title: `Latest update from ${source.name}`, source: source.name, time: `${i + 1}h ago` },
    { id: `${source.id}-2`, title: `Breaking news in tech`, source: source.name, time: `${i + 3}h ago` },
  ]).slice(0, 4);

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
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-medium text-neutral-900 text-sm">Manage Sources</h4>
          <button onClick={() => setIsEditing(false)} className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">Done</button>
        </div>
        <div className="flex-1 overflow-y-auto pr-2 space-y-2">
          {newsSources.map(source => (
            <div key={source.id} className="flex items-center justify-between p-2 rounded-lg border border-neutral-200 bg-neutral-50">
              <div className="flex items-center gap-2 overflow-hidden">
                <input
                  type="checkbox"
                  checked={source.enabled}
                  onChange={(e) => updateNewsSource(source.id, { enabled: e.target.checked })}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-sm text-neutral-700 truncate">{source.name}</span>
              </div>
              <button onClick={() => deleteNewsSource(source.id)} className="p-1 text-red-500 hover:bg-red-50 rounded">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
        <div className="pt-3 mt-auto border-t border-neutral-100">
          {isAdding ? (
            <form onSubmit={handleAddSource} className="flex flex-col gap-2">
              <input
                autoFocus
                type="text"
                placeholder="Source Name"
                value={newSourceName}
                onChange={e => setNewSourceName(e.target.value)}
                className="w-full text-sm px-3 py-1.5 rounded-lg border border-neutral-200 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all"
              />
              <input
                type="text"
                placeholder="RSS/URL"
                value={newSourceUrl}
                onChange={e => setNewSourceUrl(e.target.value)}
                className="w-full text-sm px-3 py-1.5 rounded-lg border border-neutral-200 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all"
              />
              <div className="flex items-center gap-2">
                <button type="submit" className="flex-1 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                  Add
                </button>
                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-1.5 text-xs font-medium bg-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-300 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full flex items-center justify-center gap-2 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <Plus size={14} />
              Add Source
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 space-y-3">
        {activeSources.length === 0 ? (
          <div className="text-center py-8 text-neutral-400 text-sm">
            No active news sources.
          </div>
        ) : (
          mockNews.map(news => (
            <div key={news.id} className="group block p-3 rounded-xl hover:bg-neutral-50 border border-transparent hover:border-neutral-100 transition-all cursor-pointer">
              <h4 className="text-sm font-medium text-neutral-900 group-hover:text-indigo-600 transition-colors">
                {news.title}
              </h4>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-neutral-500">{news.source}</p>
                <p className="text-xs text-neutral-400">{news.time}</p>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="pt-2 mt-auto text-right">
        <button onClick={() => setIsEditing(true)} className="text-xs text-neutral-400 hover:text-indigo-600 transition-colors">
          Manage Sources
        </button>
      </div>
    </div>
  );
}

function NotesPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const [content, setContent] = useState(settings?.content || '');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const contentRef = useRef(content);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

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

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      const state = useStore.getState();
      state.setPanels(state.panels.map(p => p.id === panelId ? { ...p, settings: { ...p.settings, content: newContent } } : p));
    }, 1000);
  };

  return (
    <div className="h-full flex flex-col bg-yellow-50/30">
      <div className="flex items-center justify-between p-2 border-b border-yellow-100/50 bg-yellow-50/50">
        <span className="text-xs font-medium text-yellow-800">Local Note</span>
        <button className="text-xs flex items-center gap-1 text-yellow-700 hover:text-yellow-900 bg-yellow-100/50 hover:bg-yellow-200/50 px-2 py-1 rounded transition-colors">
          <ExternalLink size={12} />
          Connect Google Keep
        </button>
      </div>
      <textarea
        value={content}
        onChange={handleChange}
        placeholder="Type your notes here... (Auto-saves)"
        className="flex-1 w-full bg-transparent resize-none outline-none p-4 text-neutral-800 placeholder:text-neutral-400 leading-relaxed"
      />
    </div>
  );
}

const CityWeather: React.FC<{ city: City }> = ({ city }) => {
  const [data, setData] = useState<{ temp: number, condition: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const { deleteCity } = useStore();

  useEffect(() => {
    async function fetchWeather() {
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
        }
      } catch (err) {
        console.error('Weather fetch error', err);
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
    <div className="group flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-neutral-50 to-white border border-neutral-100 relative overflow-hidden transition-all hover:shadow-md hover:border-indigo-100">
      <div className="flex items-center gap-3 relative z-10">
        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm border border-neutral-200/50 group-hover:border-indigo-200 transition-all">
          {loading ? <RefreshCw size={18} className="animate-spin text-neutral-300" /> : getIcon(data?.condition || 'Clear')}
        </div>
        <div>
          <h4 className="font-semibold text-neutral-900 text-sm">{city.name}</h4>
          <p className="text-[10px] text-neutral-500 font-medium uppercase tracking-wider">
            {loading ? 'Fetching...' : (data?.condition || 'Unknown')}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 relative z-10">
        <div className="text-2xl font-black text-neutral-900 tabular-nums">
          {data ? `${data.temp}°` : '--°'}
        </div>
        <button
          onClick={() => deleteCity(city.id)}
          className="p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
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
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
        {cities.map(city => (
          <CityWeather key={city.id} city={city} />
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
              className="flex-1 text-sm px-3 py-2 rounded-xl bg-neutral-100 border-none outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
            <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all active:scale-95">
              <Check size={16} />
            </button>
            <button type="button" onClick={() => setIsAdding(false)} className="p-2 text-neutral-400 hover:bg-neutral-100 rounded-xl transition-all">
              <X size={16} />
            </button>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center justify-center gap-2 py-3 text-sm font-bold text-indigo-600 hover:bg-indigo-50 rounded-2xl border-2 border-dashed border-indigo-100 hover:border-indigo-200 transition-all active:scale-[0.98]"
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
          className="group block p-2 rounded-xl hover:bg-neutral-50 border border-transparent hover:border-neutral-100 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center shrink-0 border border-neutral-200/50 group-hover:border-indigo-200 transition-all overflow-hidden">
              <img
                src={`https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=32`}
                alt=""
                className="w-4 h-4 object-contain"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium text-neutral-900 truncate group-hover:text-indigo-600 transition-colors">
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
          className="group block p-2 rounded-xl hover:bg-neutral-50 border border-transparent hover:border-neutral-100 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center shrink-0 border border-neutral-200/50 group-hover:border-indigo-200 transition-all overflow-hidden relative">
              <img
                src={`https://www.google.com/s2/favicons?domain=${bookmark.url ? new URL(bookmark.url).hostname : 'google.com'}&sz=32`}
                alt=""
                className="w-4 h-4 object-contain"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
              <div className="absolute -bottom-0.5 -right-0.5 bg-neutral-900 text-[8px] text-white px-1 rounded-sm font-black ring-1 ring-white">
                {bookmark.openCount}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium text-neutral-900 truncate group-hover:text-indigo-600 transition-colors">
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
          className="w-full px-4 py-3 bg-neutral-100/50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none pr-12 group-hover:bg-neutral-100"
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
              className="group flex items-center gap-3 p-3 rounded-2xl bg-white border border-neutral-100 hover:border-indigo-100 hover:shadow-sm transition-all"
            >
              <button
                onClick={() => toggleTodo(todo.id)}
                className={cn(
                  "w-5 h-5 rounded-md border flex items-center justify-center transition-all",
                  todo.completed
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "border-neutral-300 text-transparent hover:border-indigo-400"
                )}
              >
                <Check size={12} strokeWidth={4} />
              </button>
              <span className={cn(
                "flex-1 text-sm font-medium transition-all",
                todo.completed ? "text-neutral-400 line-through" : "text-neutral-700"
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
  const [city, setCity] = useState(settings?.city || 'Detroit');

  useEffect(() => {
    async function fetchPrayers() {
      setLoading(true);
      try {
        const res = await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${city}&country=USA&method=2`);
        const data = await res.json();
        if (data.data) {
          setTimes(data.data.timings);
        }
      } catch (err) {
        console.error('Prayer times error', err);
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
        <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{city} Prayers</span>
        <MapPin size={14} className="text-neutral-300" />
      </div>

      <div className="grid gap-2">
        {prayers.map((prayer) => (
          <div key={prayer.name} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50/50 border border-neutral-100/50 hover:bg-white hover:border-indigo-100 transition-all group">
            <span className="text-sm font-semibold text-neutral-700 group-hover:text-indigo-600 transition-colors">{prayer.name}</span>
            <span className="text-sm font-black text-neutral-900 tabular-nums">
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
      <div className="flex-1 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-4 text-white flex flex-col justify-center relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <Clock size={64} />
        </div>
        <p className="text-blue-100 text-sm font-medium mb-1 relative z-10">Local Time</p>
        <h2 className="text-4xl font-bold tracking-tight relative z-10">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </h2>
        <p className="text-blue-100 text-sm mt-1 relative z-10">
          {time.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
      </div>

      <div className="flex-1 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-4 text-white flex flex-col justify-center relative overflow-hidden shadow-lg">
        <div className="absolute top-2 right-2 z-20">
          <select
            value={remoteTimezone}
            onChange={(e) => updateTimezone(e.target.value)}
            className="bg-white/20 border-none text-xs rounded-md text-white [&>option]:text-black outline-none py-1 px-2 cursor-pointer hover:bg-white/30 transition-colors"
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
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <Clock size={64} />
        </div>
        <p className="text-emerald-100 text-sm font-medium mb-1 relative z-10">Remote Time</p>
        <h2 className="text-4xl font-bold tracking-tight relative z-10">
          {time.toLocaleTimeString([], { timeZone: remoteTimezone, hour: '2-digit', minute: '2-digit' })}
        </h2>
        <p className="text-emerald-100 text-sm mt-1 relative z-10">
          {time.toLocaleDateString([], { timeZone: remoteTimezone, weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
      </div>
    </div>
  );
}
