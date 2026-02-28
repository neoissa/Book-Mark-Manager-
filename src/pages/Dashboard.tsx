import React, { useState, useEffect, useRef } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useStore, Panel, Tab } from '../store';
import { GripVertical, MoreVertical, ExternalLink, Star, Clock, FileText, Plus, X, Mail, CheckSquare, Globe, Check, CloudRain, Sun, Cloud, MapPin, Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '../utils';
import { formatDistanceToNow } from 'date-fns';

export function Dashboard() {
  const { panels, updatePanelOrder, setPanels, bookmarks, tabs, addTab, deleteTab } = useStore();
  const [activeTabId, setActiveTabId] = useState<string | null>(tabs.length > 0 ? tabs[0].id : null);
  const [isAddingTab, setIsAddingTab] = useState(false);
  const [newTabName, setNewTabName] = useState('');
  const [newTabUrl, setNewTabUrl] = useState('');

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(panels);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order property
    const updatedItems = items.map((item, index) => ({ ...item, order: index }));
    updatePanelOrder(updatedItems);
  };

  const togglePanelSize = (panelId: string) => {
    const newPanels = panels.map(p => {
      if (p.id === panelId) {
        const sizes: ('small' | 'medium' | 'large')[] = ['small', 'medium', 'large'];
        const currentIndex = sizes.indexOf(p.size || 'small');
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

        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="dashboard-panels">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
              >
                {sortedPanels.map((panel, index) => (
                  // @ts-ignore - key is required by React but missing in DraggableProps type
                  <Draggable key={panel.id} draggableId={panel.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={cn(
                          "bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col h-[400px] transition-all",
                          snapshot.isDragging && "shadow-2xl ring-2 ring-indigo-500 scale-[1.02] z-50",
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
                              {...provided.dragHandleProps}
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
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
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
                onClick={(e) => { e.stopPropagation(); deleteTab(tab.id); if (activeTabId === tab.id) setActiveTabId(tabs[0]?.id || null); }}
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
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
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
        <button 
          onClick={() => openBookmarkModal()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm shadow-blue-600/20"
        >
          <Plus size={18} />
          Add Bookmark
        </button>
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

function WeatherPanel({ settings, panelId }: { settings: any, panelId: string }) {
  const { cities, addCity, deleteCity } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newCityName, setNewCityName] = useState('');
  
  // Mock weather data based on cities
  const getWeatherData = (city: string) => {
    const hash = city.length;
    const temp = 15 + (hash % 15);
    const conditions = ['Sunny', 'Partly Cloudy', 'Rain', 'Clear'];
    const condition = conditions[hash % conditions.length];
    return { temp, condition };
  };

  const handleAddCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityName.trim()) return;
    addCity({
      id: crypto.randomUUID(),
      name: newCityName.trim(),
      country: 'Unknown'
    });
    setNewCityName('');
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-2 space-y-3">
        {cities.length === 0 ? (
          <div className="text-center py-8 text-neutral-400 text-sm">
            No cities added.
          </div>
        ) : (
          cities.map(city => {
            const weather = getWeatherData(city.name);
            return (
              <div key={city.id} className="group flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-100 relative overflow-hidden">
                <div className="flex items-center gap-3 relative z-10">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-sky-500 shadow-sm">
                    {weather.condition === 'Sunny' || weather.condition === 'Clear' ? <Sun size={20} /> : 
                     weather.condition === 'Rain' ? <CloudRain size={20} /> : <Cloud size={20} />}
                  </div>
                  <div>
                    <h4 className="font-medium text-neutral-900">{city.name}</h4>
                    <p className="text-xs text-neutral-500">{weather.condition}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 relative z-10">
                  <div className="text-2xl font-bold text-neutral-900 group-hover:opacity-0 transition-opacity">
                    {weather.temp}°
                  </div>
                  <button 
                    onClick={() => deleteCity(city.id)}
                    className="absolute right-3 opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      
      <div className="pt-3 mt-auto border-t border-neutral-100">
        {isAdding ? (
          <form onSubmit={handleAddCity} className="flex items-center gap-2">
            <input
              autoFocus
              type="text"
              placeholder="City name..."
              value={newCityName}
              onChange={e => setNewCityName(e.target.value)}
              className="flex-1 text-sm px-3 py-1.5 rounded-lg border border-neutral-200 outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 transition-all"
            />
            <button type="submit" className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors">
              <Check size={16} />
            </button>
            <button type="button" onClick={() => setIsAdding(false)} className="p-1.5 text-neutral-400 hover:bg-neutral-100 rounded-lg transition-colors">
              <X size={16} />
            </button>
          </form>
        ) : (
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-sky-600 hover:bg-sky-50 rounded-xl transition-colors"
          >
            <Plus size={16} />
            Add City
          </button>
        )}
      </div>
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
