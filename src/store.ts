import { create } from 'zustand';
import { supabase } from './lib/supabase';

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string;
  tags: string[];
  folder: string | null;
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
  lastOpened?: number;
  openCount?: number;
  thumbnailUrl?: string;
  autoSummary?: string;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  profile_type: 'personal' | 'work';
  createdAt: number;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  color?: string;
  icon?: string;
}

export type Collection = Folder; // Using Folder as Collection for now to maintain compatibility but extending features

export interface Panel {
  id: string;
  type: 'bookmarks' | 'news' | 'reading-list' | 'custom' | 'clock' | 'notes' | 'add-bookmark' | 'weather' | 'google-sites' | 'work-bookmarks' | 'collection' | 'most-used' | 'prayer-times' | 'todo' | 'favicon-grid';
  title: string;
  order: number;
  size?: 'small' | 'medium' | 'large';
  settings?: any;
}

export interface Tab {
  id: string;
  name: string;
  url: string;
  icon: string;
  isPermanent?: boolean;
}

export interface DedicatedAppItem {
  id: string;
  name: string;
  url: string;
}

export interface City {
  id: string;
  name: string;
  country: string;
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  showQuickLinks: boolean;
  dedicatedAppUrl?: string;
  dedicatedAppName?: string;
}

interface AppState {
  bookmarks: Bookmark[];
  folders: Folder[];
  panels: Panel[];
  tabs: Tab[];
  dedicatedApps: DedicatedAppItem[];
  cities: City[];
  newsSources: NewsSource[];
  settings: Settings;
  isLoaded: boolean;
  isSaving: boolean;
  loadError: boolean;
  lastSaved: number | null;
  syncStatus: 'idle' | 'syncing' | 'error';
  profileType: 'personal' | 'work';
  searchQuery: string;
  todos: Todo[];

  // Modal State
  isBookmarkModalOpen: boolean;
  bookmarkToEdit: Bookmark | undefined;
  openBookmarkModal: (bookmark?: Bookmark) => void;
  closeBookmarkModal: () => void;

  // Actions
  setBookmarks: (bookmarks: Bookmark[]) => void;
  addBookmark: (bookmark: Bookmark) => void;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => void;
  deleteBookmark: (id: string) => void;
  deleteBookmarks: (ids: string[]) => void;
  openBookmark: (id: string) => void;

  setFolders: (folders: Folder[]) => void;
  addFolder: (folder: Folder) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;

  setPanels: (panels: Panel[]) => void;
  updatePanelOrder: (panels: Panel[]) => void;

  setTabs: (tabs: Tab[]) => void;
  addTab: (tab: Tab) => void;
  updateTab: (id: string, updates: Partial<Tab>) => void;
  deleteTab: (id: string) => void;

  setDedicatedApps: (apps: DedicatedAppItem[]) => void;
  addDedicatedApp: (app: DedicatedAppItem) => void;
  updateDedicatedApp: (id: string, updates: Partial<DedicatedAppItem>) => void;
  deleteDedicatedApp: (id: string) => void;

  setCities: (cities: City[]) => void;
  addCity: (city: City) => void;
  deleteCity: (id: string) => void;

  setNewsSources: (sources: NewsSource[]) => void;
  addNewsSource: (source: NewsSource) => void;
  updateNewsSource: (id: string, updates: Partial<NewsSource>) => void;
  deleteNewsSource: (id: string) => void;

  setSettings: (settings: Partial<Settings>) => void;
  setSearchQuery: (query: string) => void;
  setProfileType: (type: 'personal' | 'work') => void;
  setTodos: (todos: Todo[]) => void;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  importBookmarks: (bookmarks: Bookmark[], folders: Folder[]) => void;

  loadData: () => Promise<void>;
  saveData: () => Promise<void>;
  syncWithSupabase: () => Promise<void>;
}

// Helper to ensure IDs are valid UUIDs for Supabase
export function ensureUUID(id: string): string {
  if (id.length >= 36) return id; // Already a UUID
  // Map short IDs to deterministic UUIDs
  const hash = Array.from(id).reduce((acc, char) => acc + char.charCodeAt(0).toString(16).padStart(2, '0'), '');
  const padded = hash.padEnd(32, '0');
  return `${padded.slice(0, 8)}-${padded.slice(8, 12)}-4${padded.slice(13, 16)}-a${padded.slice(17, 20)}-${padded.slice(20, 32)}`;
}

export const useStore = create<AppState>((set, get) => ({
  bookmarks: [],
  folders: [],
  panels: [
    { id: ensureUUID('p0'), type: 'add-bookmark', title: 'Quick Add', order: 0, size: 'small' },
    { id: ensureUUID('p1'), type: 'bookmarks', title: 'My Bookmarks', order: 1, size: 'small' },
    { id: ensureUUID('p2'), type: 'weather', title: 'Weather', order: 2, size: 'small' },
    { id: ensureUUID('p3'), type: 'news', title: 'Tech News', order: 3, size: 'small' },
    { id: ensureUUID('p4'), type: 'google-sites', title: 'Google Sites', order: 4, size: 'small' },
    { id: ensureUUID('p5'), type: 'work-bookmarks', title: 'Work Links', order: 5, size: 'small' },
    { id: ensureUUID('p6'), type: 'clock', title: 'World Clock', order: 6, size: 'small', settings: { remoteTimezone: 'Europe/London' } },
    { id: ensureUUID('p7'), type: 'notes', title: 'Quick Notes', order: 7, size: 'small', settings: { content: '' } },
  ],
  tabs: [
    { id: ensureUUID('t1'), name: 'Email', url: 'https://mail.google.com', icon: 'Mail', isPermanent: true },
    { id: ensureUUID('t2'), name: 'Tasks', url: 'https://tasks.google.com', icon: 'CheckSquare', isPermanent: true },
    { id: ensureUUID('t3'), name: 'Ramadan Tracker', url: 'https://ramadan-tracker-sigma.vercel.app/', icon: 'Moon', isPermanent: true },
    { id: ensureUUID('t4'), name: 'Kick-off Poll', url: 'https://kickoff-poll.vercel.app/#/', icon: 'Layout', isPermanent: true },
  ],
  dedicatedApps: [],
  cities: [
    { id: ensureUUID('c1'), name: 'San Francisco', country: 'US' },
    { id: ensureUUID('c2'), name: 'London', country: 'UK' },
  ],
  newsSources: [
    { id: ensureUUID('n1'), name: 'TechCrunch', url: 'https://techcrunch.com/feed/', enabled: true },
    { id: ensureUUID('n2'), name: 'Hacker News', url: 'https://news.ycombinator.com/rss', enabled: true },
  ],
  settings: { theme: 'system', showQuickLinks: true },
  isLoaded: false,
  isSaving: false,
  loadError: false,
  lastSaved: null,
  searchQuery: '',
  syncStatus: 'idle',
  profileType: 'personal',
  todos: [],

  isBookmarkModalOpen: false,
  bookmarkToEdit: undefined,
  openBookmarkModal: (bookmark) => set({ isBookmarkModalOpen: true, bookmarkToEdit: bookmark }),
  closeBookmarkModal: () => set({ isBookmarkModalOpen: false, bookmarkToEdit: undefined }),

  openBookmark: (id) => {
    const state = get();
    const bookmark = state.bookmarks.find(b => b.id === id);
    if (bookmark) {
      const openCount = (bookmark.openCount || 0) + 1;
      state.updateBookmark(id, {
        lastOpened: Date.now(),
        openCount: openCount
      });
      window.open(bookmark.url, '_blank');

      // Sync hit to Supabase
      supabase.from('bookmarks').update({
        open_count: openCount,
        last_opened: new Date().toISOString()
      }).eq('id', id).then();
    }
  },

  setBookmarks: (bookmarks) => set({ bookmarks }),
  addBookmark: (bookmark) => {
    set((state) => ({ bookmarks: [bookmark, ...state.bookmarks] }));
    get().saveData();
  },
  updateBookmark: (id, updates) => {
    set((state) => ({
      bookmarks: state.bookmarks.map((b) => (b.id === id ? { ...b, ...updates, updatedAt: Date.now() } : b)),
    }));
    get().saveData();
  },
  deleteBookmark: (id) => {
    set((state) => ({ bookmarks: state.bookmarks.filter((b) => b.id !== id) }));
    get().saveData();
  },
  deleteBookmarks: (ids) => {
    const idSet = new Set(ids);
    set((state) => ({ bookmarks: state.bookmarks.filter((b) => !idSet.has(b.id)) }));
    get().saveData();
  },

  setFolders: (folders) => set({ folders }),
  addFolder: (folder) => {
    set((state) => ({ folders: [...state.folders, folder] }));
    get().saveData();
  },
  updateFolder: (id, updates) => {
    set((state) => ({
      folders: state.folders.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    }));
    get().saveData();
  },
  deleteFolder: (id) => {
    set((state) => ({
      folders: state.folders.filter((f) => f.id !== id),
      bookmarks: state.bookmarks.map((b) => (b.folder === id ? { ...b, folder: null } : b)),
    }));
    get().saveData();
  },

  setPanels: (panels) => {
    set({ panels });
    get().saveData();
  },

  setTodos: (todos) => set({ todos }),
  addTodo: async (text) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error('Must be logged in to add tasks');
      return;
    }

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      profile_type: get().profileType,
      createdAt: Date.now()
    };
    set((state) => ({ todos: [newTodo, ...state.todos] }));
    get().saveData();

    const { error } = await supabase.from('todos').insert([{
      id: newTodo.id,
      user_id: user.id,
      text: newTodo.text,
      profile_type: newTodo.profile_type
    }]);

    if (error) {
      console.error('Supabase todo error:', error);
      console.error('Failed to sync task');
    }
  },
  toggleTodo: (id) => {
    set((state) => ({
      todos: state.todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    }));
    const todo = get().todos.find(t => t.id === id);
    if (todo) {
      supabase.from('todos').update({ completed: todo.completed }).eq('id', id).then();
    }
  },
  deleteTodo: (id) => {
    set((state) => ({ todos: state.todos.filter(t => t.id !== id) }));
    supabase.from('todos').delete().eq('id', id).then();
  },

  importBookmarks: (newBookmarks, newFolders) => {
    set((state) => ({
      bookmarks: [...state.bookmarks, ...newBookmarks],
      folders: [...state.folders, ...newFolders]
    }));
    get().saveData();
  },
  updatePanelOrder: (panels) => {
    set({ panels });
    get().saveData();
  },

  setTabs: (tabs) => { set({ tabs }); get().saveData(); },
  addTab: (tab) => { set((state) => ({ tabs: [...state.tabs, tab] })); get().saveData(); },
  updateTab: (id, updates) => {
    set((state) => ({ tabs: state.tabs.map((t) => (t.id === id ? { ...t, ...updates } : t)) }));
    get().saveData();
  },
  deleteTab: (id) => { set((state) => ({ tabs: state.tabs.filter((t) => t.id !== id) })); get().saveData(); },

  setDedicatedApps: (dedicatedApps) => { set({ dedicatedApps }); get().saveData(); },
  addDedicatedApp: (app) => { set((state) => ({ dedicatedApps: [...state.dedicatedApps, app] })); get().saveData(); },
  updateDedicatedApp: (id, updates) => {
    set((state) => ({ dedicatedApps: state.dedicatedApps.map((a) => (a.id === id ? { ...a, ...updates } : a)) }));
    get().saveData();
  },
  deleteDedicatedApp: (id) => { set((state) => ({ dedicatedApps: state.dedicatedApps.filter((a) => a.id !== id) })); get().saveData(); },

  setCities: (cities) => { set({ cities }); get().saveData(); },
  addCity: (city) => { set((state) => ({ cities: [...state.cities, city] })); get().saveData(); },
  deleteCity: (id) => { set((state) => ({ cities: state.cities.filter((c) => c.id !== id) })); get().saveData(); },

  setNewsSources: (newsSources) => { set({ newsSources }); get().saveData(); },
  addNewsSource: (source) => { set((state) => ({ newsSources: [...state.newsSources, source] })); get().saveData(); },
  updateNewsSource: (id, updates) => {
    set((state) => ({ newsSources: state.newsSources.map((n) => (n.id === id ? { ...n, ...updates } : n)) }));
    get().saveData();
  },
  deleteNewsSource: (id) => { set((state) => ({ newsSources: state.newsSources.filter((n) => n.id !== id) })); get().saveData(); },

  setSettings: (newSettings) => {
    set((state) => ({ settings: { ...state.settings, ...newSettings } }));
    get().saveData();
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setProfileType: (profileType) => {
    set({ profileType });
    get().loadData(); // Reload for specific profile
  },

  loadData: async () => {
    const { profileType } = get();
    const LS_KEY = `bookmark-manager-data-${profileType}`;
    try {
      // 1. Try to load from Supabase first if authenticated
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        set({ syncStatus: 'syncing' });

        // Parallel fetch for all relevant tables
        const [
          { data: remoteBookmarks },
          { data: remotePanels },
          { data: remoteTabs },
          { data: remoteCities },
          { data: remoteNewsSources }
        ] = await Promise.all([
          supabase.from('bookmarks').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('order'),
          supabase.from('panels').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('order'),
          supabase.from('tabs').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('order'),
          supabase.from('cities').select('*').eq('user_id', user.id),
          supabase.from('news_sources').select('*').eq('user_id', user.id)
        ]);

        if (remoteBookmarks || (remotePanels && remotePanels.length > 0) || (remoteTabs && remoteTabs.length > 0)) {
          let loadedTabs = (remoteTabs && remoteTabs.length > 0) ? remoteTabs : get().tabs;

          // Ensure built-in permanent apps are always present
          const permanentTabs = get().tabs.filter(t => t.isPermanent);
          permanentTabs.forEach(pTab => {
            if (!loadedTabs.some((t: Tab) => t.url.includes(new URL(pTab.url).hostname))) {
              loadedTabs.push(pTab);
            }
          });

          set({
            bookmarks: remoteBookmarks || [],
            panels: remotePanels && remotePanels.length > 0 ? remotePanels : get().panels,
            tabs: loadedTabs,
            cities: (remoteCities && remoteCities.length > 0) ? remoteCities : get().cities,
            newsSources: (remoteNewsSources && remoteNewsSources.length > 0) ? remoteNewsSources : get().newsSources,
            isLoaded: true,
            syncStatus: 'idle'
          });
          return;
        }
      }

      // 2. Fallback to localStorage (works offline and on Vercel without login)
      const lsRaw = localStorage.getItem(LS_KEY);
      if (lsRaw) {
        const data = JSON.parse(lsRaw);
        let parsedBookmarks: Bookmark[] = (data.bookmarks || []).map(migrateBookmark);
        let lsTabs = data.tabs || get().tabs;
        if (lsTabs.length === 0) lsTabs = get().tabs;

        // Ensure new permanent apps are present
        if (!lsTabs.some((t: Tab) => t.url.includes('ramadan-tracker'))) {
          lsTabs.push({ id: ensureUUID('t3'), name: 'Ramadan Tracker', url: 'https://ramadan-tracker-sigma.vercel.app/', icon: 'Moon', order: 99 });
        }
        if (!lsTabs.some((t: Tab) => t.url.includes('kickoff-poll'))) {
          lsTabs.push({ id: ensureUUID('t4'), name: 'Kick-off Poll', url: 'https://kickoff-poll.vercel.app/#/', icon: 'Layout', order: 100 });
        }

        const migrateId = (item: any) => ({ ...item, id: ensureUUID(item.id) });

        set({
          bookmarks: parsedBookmarks,
          folders: (data.folders && data.folders.length > 0 ? data.folders : get().folders).map(migrateId),
          panels: (data.panels && data.panels.length > 0 ? data.panels : get().panels).map(migrateId),
          tabs: (lsTabs && lsTabs.length > 0 ? lsTabs : get().tabs).map(migrateId),
          dedicatedApps: (data.dedicatedApps && data.dedicatedApps.length > 0 ? data.dedicatedApps : get().dedicatedApps).map(migrateId),
          cities: (data.cities && data.cities.length > 0 ? data.cities : get().cities).map(migrateId),
          newsSources: (data.newsSources && data.newsSources.length > 0 ? data.newsSources : get().newsSources).map(migrateId),
          settings: data.settings || get().settings,
          isLoaded: true,
          loadError: false,
        });
        return;
      }

      // 3. Last resort: try local API (for local dev with the Node server)
      try {
        const res = await fetch('/api/bookmarks');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();

        // Migration & Parsing Logic (Existing)
        let parsedBookmarks: Bookmark[] = [];
        let parsedFolders: Folder[] = [];
        let parsedDedicatedApps: DedicatedAppItem[] = Array.isArray(data.dedicatedApps) ? data.dedicatedApps : get().dedicatedApps;

        if (Array.isArray(data)) {
          parsedBookmarks = data.map(migrateBookmark);
        } else if (data && typeof data === 'object') {
          parsedBookmarks = (data.bookmarks || []).map(migrateBookmark);
          if (Array.isArray(data.folders) && data.folders.length > 0) {
            if (typeof data.folders[0] === 'string') {
              parsedFolders = data.folders.map((f: string) => ({
                id: f,
                name: f.split('/').pop() || f,
                parentId: f.includes('/') ? f.substring(0, f.lastIndexOf('/')) : null
              }));
            } else {
              parsedFolders = data.folders;
            }
          }
          if ((!parsedDedicatedApps || parsedDedicatedApps.length === 0) && data.settings?.dedicatedAppUrl) {
            parsedDedicatedApps = [{
              id: 'default-app',
              name: data.settings.dedicatedAppName || 'My App',
              url: data.settings.dedicatedAppUrl
            }];
          }
        }

        let apiTabs = data.tabs || get().tabs;
        if (apiTabs.length === 0) apiTabs = get().tabs;

        if (!apiTabs.some((t: Tab) => t.url.includes('ramadan-tracker'))) {
          apiTabs.push({ id: ensureUUID('t3'), name: 'Ramadan Tracker', url: 'https://ramadan-tracker-sigma.vercel.app/', icon: 'Moon', order: 99 });
        }
        if (!apiTabs.some((t: Tab) => t.url.includes('kickoff-poll'))) {
          apiTabs.push({ id: ensureUUID('t4'), name: 'Kick-off Poll', url: 'https://kickoff-poll.vercel.app/#/', icon: 'Layout', order: 100 });
        }

        const migrateId = (item: any) => ({ ...item, id: ensureUUID(item.id) });

        set({
          bookmarks: parsedBookmarks,
          folders: parsedFolders.map(migrateId),
          panels: (data.panels && data.panels.length > 0 ? data.panels : get().panels).map(migrateId),
          tabs: (apiTabs && apiTabs.length > 0 ? apiTabs : get().tabs).map(migrateId),
          dedicatedApps: parsedDedicatedApps.map(migrateId),
          cities: (data.cities && data.cities.length > 0 ? data.cities : get().cities).map(migrateId),
          newsSources: (data.newsSources && data.newsSources.length > 0 ? data.newsSources : get().newsSources).map(migrateId),
          settings: data.settings || get().settings,
          isLoaded: true,
          loadError: false,
        });
      } catch {
        // API not available — just use default state
        set({ isLoaded: true, loadError: false });
      }
    } catch (err) {
      console.error('Failed to load data', err);
      // Still mark as loaded so UI shows the default state
      set({ loadError: false, isLoaded: true, syncStatus: 'idle' });
    }
  },

  saveData: async () => {
    const state = get();
    if (!state.isLoaded) return;

    const profileType = state.profileType;
    const LS_KEY = `bookmark-manager-data-${profileType}`;

    set({ isSaving: true });

    // 1. ALWAYS save to localStorage FIRST synchronously (never lose data on network fail)
    const dataToSave = {
      bookmarks: state.bookmarks,
      folders: state.folders,
      panels: state.panels,
      tabs: state.tabs,
      dedicatedApps: state.dedicatedApps,
      cities: state.cities,
      newsSources: state.newsSources,
      settings: state.settings,
    };
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(dataToSave));
    } catch (e) {
      console.error('localStorage save failed', e);
    }

    try {
      // 2. Save to Supabase if authenticated
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        set({ syncStatus: 'syncing' });

        // Helper for upserting
        const upsertData = async (table: string, items: any[], extra = {}) => {
          if (!items.length) return;

          const skipProfileType = ['cities', 'news_sources'].includes(table);

          const toUpsert = items.map(item => {
            // Strip undefined values
            const cleanItem = Object.fromEntries(
              Object.entries(item).filter(([_, v]) => v !== undefined)
            );

            return {
              ...cleanItem,
              user_id: user.id,
              ...(skipProfileType ? {} : { profile_type: profileType }),
              ...extra
            };
          });

          const { error } = await supabase.from(table).upsert(toUpsert, { onConflict: 'id' });
          if (error) console.error('Supabase upsert error [' + table + ']:', error);
        };

        await Promise.all([
          upsertData('bookmarks', state.bookmarks),
          upsertData('folders', state.folders),
          upsertData('panels', state.panels),
          upsertData('tabs', state.tabs),
          upsertData('cities', state.cities),
          upsertData('news_sources', state.newsSources)
        ]);

        set({ syncStatus: 'idle' });
      }

      // 3. Also try the local API (for dev server)
      try {
        await fetch('/api/bookmarks', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataToSave),
        });
      } catch { /* ignore on Vercel */ }

      set({ lastSaved: Date.now(), isSaving: false });
    } catch (err) {
      console.error('Failed to save data to cloud', err);
      // Even if cloud failed, we already saved to localStorage, so we just show error state
      set({ isSaving: false, syncStatus: 'error' });
    }
  },

  syncWithSupabase: async () => {
    await get().loadData();
  },
}));

// Helper to migrate old bookmark format to new
function migrateBookmark(b: any): Bookmark {
  return {
    id: b.id || crypto.randomUUID(),
    title: b.title || b.name || '',
    url: b.url || '',
    description: b.description || '',
    tags: b.tags || [],
    folder: b.folder || b.category || null,
    favorite: !!b.favorite,
    createdAt: b.createdAt || Date.now(),
    updatedAt: b.updatedAt || b.createdAt || Date.now(),
    lastOpened: b.lastOpened,
    openCount: b.openCount || 0,
    thumbnailUrl: b.thumbnailUrl,
    autoSummary: b.autoSummary,
  };
}
