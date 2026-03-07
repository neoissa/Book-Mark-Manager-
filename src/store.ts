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
  profile_type?: 'personal' | 'work';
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
  updatedAt?: number;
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

function bookmarkToDb(b: Bookmark, userId: string, profileType: string): Record<string, any> {
  return {
    id: b.id, user_id: userId, profile_type: profileType,
    title: b.title, url: b.url, description: b.description ?? '',
    tags: b.tags ?? [], folder: b.folder ?? null, favorite: b.favorite ?? false,
    created_at: b.createdAt ? new Date(b.createdAt).toISOString() : new Date().toISOString(),
    updated_at: b.updatedAt ? new Date(b.updatedAt).toISOString() : new Date().toISOString(),
    last_opened: b.lastOpened ? new Date(b.lastOpened).toISOString() : null,
    open_count: b.openCount ?? 0,
    thumbnail_url: b.thumbnailUrl ?? null,
    auto_summary: b.autoSummary ?? null,
  };
}

function dbToBookmark(row: Record<string, any>): Bookmark {
  return {
    id: row.id, title: row.title ?? '', url: row.url ?? '',
    description: row.description ?? '', tags: row.tags ?? [],
    folder: row.folder ?? null, favorite: row.favorite ?? false,
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : Date.now(),
    lastOpened: row.last_opened ? new Date(row.last_opened).getTime() : undefined,
    openCount: row.open_count ?? 0,
    thumbnailUrl: row.thumbnail_url ?? undefined,
    autoSummary: row.auto_summary ?? undefined,
    profile_type: row.profile_type ?? undefined,
  };
}

function folderToDb(f: Folder, userId: string, profileType: string): Record<string, any> {
  return {
    id: f.id, user_id: userId, profile_type: profileType,
    name: f.name, parent_id: f.parentId ?? null,
    color: f.color ?? null, icon: f.icon ?? null,
    updated_at: f.updatedAt ? new Date(f.updatedAt).toISOString() : new Date().toISOString(),
  };
}

function todoToDb(t: Todo, userId: string, profileType: string): Record<string, any> {
  return {
    id: t.id, user_id: userId, profile_type: profileType,
    text: t.text, completed: t.completed,
    created_at: t.createdAt ? new Date(t.createdAt).toISOString() : new Date().toISOString(),
  };
}

function dbToFolder(row: Record<string, any>): Folder {
  return {
    id: row.id, name: row.name ?? '',
    parentId: row.parent_id ?? null,
    color: row.color ?? undefined, icon: row.icon ?? undefined,
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : undefined,
  };
}

function tabToDb(t: Tab, userId: string, profileType: string): Record<string, any> {
  return {
    id: t.id, user_id: userId, profile_type: profileType,
    name: t.name, url: t.url, icon: t.icon,
    is_permanent: t.isPermanent ?? false,
  };
}

function dbToTab(row: Record<string, any>): Tab {
  return {
    id: row.id, name: row.name ?? '',
    url: row.url ?? '', icon: row.icon ?? '',
    isPermanent: row.is_permanent ?? false,
  };
}

const DEFAULT_TABS: Tab[] = [
  { id: ensureUUID('t1'), name: 'Gmail', url: 'https://mail.google.com', icon: 'Mail', isPermanent: true },
  { id: ensureUUID('t2'), name: 'Tasks', url: 'https://tasks.google.com', icon: 'CheckSquare', isPermanent: true },
];

const DEFAULT_DEDICATED_APPS: DedicatedAppItem[] = [
  { id: ensureUUID('app-ramadan'), name: 'Ramadan Tracker', url: 'https://ramadan-tracker-sigma.vercel.app/' },
  { id: ensureUUID('app-kickoff'), name: 'Kick-off Poll', url: 'https://kickoff-poll.vercel.app/#/' },
  { id: ensureUUID('app-noor'), name: 'Noor Transliterate', url: 'https://noor-transliterate.vercel.app/' },
  { id: ensureUUID('app-converter'), name: 'Magic Converter', url: 'https://magic-converter-eta.vercel.app/' },
];

function ensureDefaultDedicatedApps(apps: DedicatedAppItem[]): DedicatedAppItem[] {
  const result = [...apps];
  DEFAULT_DEDICATED_APPS.forEach(def => {
    if (!result.some(a => a.url === def.url)) result.push(def);
  });
  return result;
}

export interface City {
  id: string;
  name: string;
  country: string;
  updatedAt?: number;
}

export interface NewsSource {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  updatedAt?: number;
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

  loadData: (force?: boolean) => Promise<void>;
  saveData: () => Promise<void>;
  syncWithSupabase: () => Promise<void>;
  subscribeToRealtime: () => () => void;
  signOut: () => Promise<void>;
  clearAllBookmarks: () => Promise<void>;
}

// Helper to ensure IDs are valid UUIDs for Supabase
export function ensureUUID(id: string): string {
  if (id.length >= 36) return id; // Already a UUID
  // Map short IDs to deterministic UUIDs
  const hash = Array.from(id).reduce((acc, char) => acc + char.charCodeAt(0).toString(16).padStart(2, '0'), '');
  const padded = hash.padEnd(32, '0');
  return `${padded.slice(0, 8)}-${padded.slice(8, 12)}-4${padded.slice(13, 16)}-a${padded.slice(17, 20)}-${padded.slice(20, 32)}`;
}

// Persistence queue to prevent race conditions during rapid updates
let saveQueue: Promise<void> = Promise.resolve();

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
  tabs: DEFAULT_TABS,
  dedicatedApps: DEFAULT_DEDICATED_APPS,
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
      }).eq('id', id).then(({ error }) => {
        if (error) console.error('Failed to sync open count to Supabase:', error);
      });
    }
  },

  setBookmarks: (bookmarks) => set({ bookmarks }),
  addBookmark: (bookmark) => {
    const existing = get().bookmarks.find(b => b.url.trim().toLowerCase() === bookmark.url.trim().toLowerCase());
    if (existing) {
      console.warn('Duplicate bookmark URL detected:', bookmark.url);
      return;
    }
    set((state) => ({ bookmarks: [{ ...bookmark, updatedAt: Date.now() }, ...state.bookmarks] }));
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
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase.from('bookmarks').delete().eq('id', id).then(({ error }) => {
          if (error) console.error('❌ Supabase delete error [bookmark]:', error);
          else console.log('✅ Bookmark deleted from Supabase');
        });
      }
    });
    get().saveData();
  },
  deleteBookmarks: (ids) => {
    const idSet = new Set(ids);
    set((state) => ({ bookmarks: state.bookmarks.filter((b) => !idSet.has(b.id)) }));
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase.from('bookmarks').delete().in('id', ids).then(({ error }) => {
          if (error) console.error('❌ Supabase bulk delete error:', error);
          else console.log('✅ Bookmarks deleted from Supabase');
        });
      }
    });
    get().saveData();
  },

  setFolders: (folders) => set({ folders }),
  addFolder: (folder) => {
    set((state) => ({ folders: [...state.folders, { ...folder, updatedAt: Date.now() }] }));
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
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) supabase.from('folders').delete().eq('id', id)
        .then(({ error }) => { if (error) console.error('Failed to delete folder from Supabase:', error); });
    });
    get().saveData();
  },

  setPanels: (panels) => {
    const removedIds = get().panels
      .filter(old => !panels.some(p => p.id === old.id))
      .map(p => p.id);

    set({ panels });
    get().saveData();

    // Explicitly delete removed panels from Supabase — upsert alone won't remove them
    if (removedIds.length > 0) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          supabase.from('panels').delete().in('id', removedIds)
            .then(({ error }) => { if (error) console.error('Failed to delete panels from Supabase:', error); });
        }
      });
    }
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
      supabase.from('todos').update({ completed: todo.completed }).eq('id', id)
        .then(({ error }) => { if (error) console.error('Failed to toggle todo in Supabase:', error); });
    }
  },
  deleteTodo: (id) => {
    set((state) => ({ todos: state.todos.filter(t => t.id !== id) }));
    supabase.from('todos').delete().eq('id', id)
      .then(({ error }) => { if (error) console.error('Failed to delete todo from Supabase:', error); });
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
  deleteTab: (id) => {
    set((state) => ({ tabs: state.tabs.filter((t) => t.id !== id) }));
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) supabase.from('tabs').delete().eq('id', id).then(({ error }) => { if (error) console.error('Failed to delete tab from Supabase:', error); });
    });
    get().saveData();
  },

  setDedicatedApps: (dedicatedApps) => { set({ dedicatedApps }); get().saveData(); },
  addDedicatedApp: (app) => { set((state) => ({ dedicatedApps: [...state.dedicatedApps, app] })); get().saveData(); },
  updateDedicatedApp: (id, updates) => {
    set((state) => ({ dedicatedApps: state.dedicatedApps.map((a) => (a.id === id ? { ...a, ...updates } : a)) }));
    get().saveData();
  },
  deleteDedicatedApp: (id) => {
    set((state) => ({ dedicatedApps: state.dedicatedApps.filter((a) => a.id !== id) }));
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) supabase.from('dedicated_apps').delete().eq('id', id).then(({ error }) => { if (error) console.error('Failed to delete app from Supabase:', error); });
    });
    get().saveData();
  },

  setCities: (cities) => { set({ cities }); get().saveData(); },
  addCity: (city) => { set((state) => ({ cities: [...state.cities, city] })); get().saveData(); },
  deleteCity: (id) => {
    set((state) => ({ cities: state.cities.filter((c) => c.id !== id) }));
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) supabase.from('cities').delete().eq('id', id).then(({ error }) => { if (error) console.error('Failed to delete city from Supabase:', error); });
    });
    get().saveData();
  },

  setNewsSources: (newsSources) => { set({ newsSources }); get().saveData(); },
  addNewsSource: (source) => { set((state) => ({ newsSources: [...state.newsSources, source] })); get().saveData(); },
  updateNewsSource: (id, updates) => {
    set((state) => ({ newsSources: state.newsSources.map((n) => (n.id === id ? { ...n, ...updates } : n)) }));
    get().saveData();
  },
  deleteNewsSource: (id) => {
    set((state) => ({ newsSources: state.newsSources.filter((n) => n.id !== id) }));
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) supabase.from('news_sources').delete().eq('id', id).then(({ error }) => { if (error) console.error('Failed to delete news source from Supabase:', error); });
    });
    get().saveData();
  },

  setSettings: (newSettings) => {
    set((state) => ({ settings: { ...state.settings, ...newSettings } }));
    get().saveData();
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setProfileType: (profileType) => {
    set({ profileType });
    get().loadData(); // Reload for specific profile
  },

  loadData: async (force?: boolean) => {
    const { profileType } = get();
    const LS_KEY = `bookmark-manager-data-${profileType}`;

    try {
      // STEP 1: Always load localStorage first (unless forcing) so bookmarks appear instantly on refresh
      if (!force) {
        const lsRaw = localStorage.getItem(LS_KEY);
        if (lsRaw) {
          try {
            const data = JSON.parse(lsRaw);
            const migrateBookmark = (b: any) => ({ ...b, id: ensureUUID(b.id) });
            const migrateId = (item: any) => ({ ...item, id: ensureUUID(item.id) });

            let lsTabs = data.tabs || [];
            lsTabs = lsTabs
              .filter((t: Tab) => !t.url?.includes('ramadan-tracker') && !t.url?.includes('kickoff-poll'))
              .filter((t: Tab) => !DEFAULT_TABS.some(dt => dt.name === t.name));
            lsTabs = [...DEFAULT_TABS, ...lsTabs];

            console.log(`📦 Loaded ${data.bookmarks?.length || 0} bookmarks from localStorage [${profileType}]`);
            set({
              bookmarks: (data.bookmarks || []).map(migrateBookmark),
              folders: (data.folders || []).map(migrateId),
              panels: (data.panels && data.panels.length > 0 ? data.panels : get().panels).map(migrateId),
              tabs: lsTabs.map(migrateId),
              dedicatedApps: ensureDefaultDedicatedApps((data.dedicatedApps || []).map(migrateId)),
              cities: (data.cities && data.cities.length > 0 ? data.cities : get().cities).map(migrateId),
              newsSources: (data.newsSources && data.newsSources.length > 0 ? data.newsSources : get().newsSources).map(migrateId),
              todos: data.todos || get().todos,
              settings: data.settings || get().settings,
              isLoaded: true,
              loadError: false,
            });
          } catch (e) {
            console.error('localStorage parse error', e);
            set({ isLoaded: true });
          }
        } else {
          console.log(`ℹ️ No localStorage data found for ${profileType}`);
          set({ isLoaded: true });
        }
      }

      // STEP 2: Try Supabase in background — only override if it actually has data
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (force) set({ isLoaded: true }); // Ensure isLoaded is true if forced but no user
        return;
      }

      set({ syncStatus: 'syncing' });

      const [
        { data: remoteBookmarks, error: bErr },
        { data: remoteFolders, error: fErr },
        { data: remotePanels, error: pErr },
        { data: remoteTabs, error: tErr },
        { data: remoteDedicatedApps, error: daErr },
        { data: remoteCities, error: cErr },
        { data: remoteNewsSources, error: nsErr },
        { data: remoteTodos, error: toErr }
      ] = await Promise.all([
        supabase.from('bookmarks').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('created_at', { ascending: false }),
        supabase.from('folders').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('name'),
        supabase.from('panels').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('order'),
        supabase.from('tabs').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('order'),
        supabase.from('dedicated_apps').select('*').eq('user_id', user.id).order('name'),
        supabase.from('cities').select('*').eq('user_id', user.id),
        supabase.from('news_sources').select('*').eq('user_id', user.id),
        supabase.from('todos').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('created_at', { ascending: false })
      ]);

      const fetchErrors = [bErr, fErr, pErr, tErr, daErr, cErr, nsErr, toErr].filter(Boolean);
      if (fetchErrors.length > 0) {
        fetchErrors.forEach(err => console.error('❌ Supabase fetch error:', err));
        set({ syncStatus: 'error' });
      }

      if (bErr) console.error('❌ Bookmarks fetch error:', bErr);
      else console.log(`☁️ Fetched ${remoteBookmarks?.length || 0} bookmarks from Supabase`);

      if (fErr) console.error('❌ Folders fetch error:', fErr);
      if (pErr) console.error('❌ Panels fetch error:', pErr);
      if (tErr) console.error('❌ Tabs fetch error:', tErr);
      if (daErr) console.error('❌ Dedicated apps fetch error:', daErr);
      if (cErr) console.error('❌ Cities fetch error:', cErr);
      if (nsErr) console.error('❌ News sources fetch error:', nsErr);
      if (toErr) console.error('❌ Todos fetch error:', toErr);
      else console.log(`☁️ Fetched ${remoteTodos?.length || 0} todos from Supabase`);

      const hasRemoteBookmarks = remoteBookmarks && remoteBookmarks.length > 0;
      const hasRemoteData = hasRemoteBookmarks ||
        (remoteFolders && remoteFolders.length > 0) ||
        (remotePanels && remotePanels.length > 0) ||
        (remoteCities && remoteCities.length > 0) ||
        (remoteNewsSources && remoteNewsSources.length > 0) ||
        (remoteTodos && remoteTodos.length > 0);

      if (hasRemoteData) {
        let loadedTabs = (remoteTabs && remoteTabs.length > 0) ? remoteTabs.map(dbToTab) : [];
        loadedTabs = loadedTabs
          .filter((t: Tab) => !t.url?.includes('ramadan-tracker') && !t.url?.includes('kickoff-poll'))
          .filter((t: Tab) => !DEFAULT_TABS.some(dt => dt.name === t.name));
        loadedTabs = [...DEFAULT_TABS, ...loadedTabs];

        const currentState = get();

        // MERGE LOGIC: Use timestamps to decide "truth"
        const mergeItems = (local: any[], remote: any[], idKey: string = 'id', timeKeyLocal: string = 'updatedAt', timeKeyRemote: string = 'updated_at') => {
          const remoteMap = new Map(remote.map(r => [r[idKey], r]));
          const localMap = new Map(local.map(l => [l[idKey], l]));

          const allIds = new Set([...remoteMap.keys(), ...localMap.keys()]);
          const merged: any[] = [];

          allIds.forEach(id => {
            const loc = localMap.get(id);
            const rem = remoteMap.get(id);

            if (loc && rem) {
              const locTime = loc[timeKeyLocal] || 0;
              const remoteVal = rem[timeKeyRemote];
              const remTime = typeof remoteVal === 'number' ? remoteVal : (remoteVal ? new Date(remoteVal).getTime() : 0);

              if (remTime >= locTime) {
                merged.push(rem);
              } else {
                merged.push(loc);
              }
            } else if (rem) {
              merged.push(rem);
            } else if (loc) {
              merged.push(loc);
            }
          });
          return merged;
        };

        const mergedBookmarks = mergeItems(currentState.bookmarks, (remoteBookmarks || []).map(dbToBookmark), 'id', 'updatedAt', 'updatedAt');
        const mergedFolders = mergeItems(currentState.folders, (remoteFolders || []).map(dbToFolder), 'id', 'updatedAt', 'updatedAt');
        const mergedCities = mergeItems(currentState.cities, remoteCities || [], 'id', 'updatedAt', 'updated_at');
        const mergedNews = mergeItems(currentState.newsSources, remoteNewsSources || [], 'id', 'updatedAt', 'updated_at');

        // Map remote todos: convert created_at string → createdAt number
        const mappedRemoteTodos: Todo[] = (remoteTodos || []).map((t: any) => ({
          id: t.id,
          text: t.text,
          completed: t.completed ?? false,
          profile_type: t.profile_type,
          createdAt: t.created_at ? new Date(t.created_at).getTime() : (t.createdAt || Date.now()),
        }));
        const mergedTodos = mergeItems(currentState.todos, mappedRemoteTodos, 'id', 'createdAt', 'createdAt');

        set({
          bookmarks: hasRemoteBookmarks ? mergedBookmarks : currentState.bookmarks,
          folders: (remoteFolders && remoteFolders.length > 0) ? mergedFolders : currentState.folders,
          panels: (remotePanels && remotePanels.length > 0) ? remotePanels : currentState.panels,
          tabs: loadedTabs,
          dedicatedApps: ensureDefaultDedicatedApps(remoteDedicatedApps || []),
          cities: (remoteCities && remoteCities.length > 0) ? mergedCities : currentState.cities,
          newsSources: (remoteNewsSources && remoteNewsSources.length > 0) ? mergedNews : currentState.newsSources,
          todos: (remoteTodos && remoteTodos.length > 0) ? mergedTodos : currentState.todos,
          isLoaded: true,
          syncStatus: 'idle'
        });
        console.log(`✅ Background sync complete. Merged ${mergedBookmarks.length} bookmarks and ${mergedCities.length} folders/cities.`);
      } else {
        console.log('ℹ️ No remote data found for this user/profile.');
        set({ isLoaded: true, syncStatus: 'idle' });
      }

    } catch (err) {
      console.error('Failed to load data', err);
      set({ loadError: true, isLoaded: true, syncStatus: 'error' });
    }
  },

  saveData: async () => {
    const state = get();
    if (!state.isLoaded) return;

    // Chain to the queue to prevent overlapping saves
    saveQueue = saveQueue.then(async () => {
      const currentState = get(); // Re-fetch state to get newest changes in the queue
      const profileType = currentState.profileType;
      const LS_KEY = `bookmark-manager-data-${profileType}`;

      set({ isSaving: true });

      try {
        // 1. ALWAYS save to localStorage FIRST synchronously (never lose data on network fail)
        const dataToSave = {
          bookmarks: currentState.bookmarks,
          folders: currentState.folders,
          panels: currentState.panels,
          tabs: currentState.tabs,
          dedicatedApps: currentState.dedicatedApps,
          cities: currentState.cities,
          newsSources: currentState.newsSources,
          todos: currentState.todos,
          settings: currentState.settings,
        };
        try {
          localStorage.setItem(LS_KEY, JSON.stringify(dataToSave));
        } catch (lsErr) {
          console.warn('⚠️ localStorage quota exceeded — data not cached locally:', lsErr);
        }

        // 2. Save to Supabase if authenticated
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          set({ syncStatus: 'syncing' });
          let hadError = false;

          const bookmarkRows = currentState.bookmarks.map(b => bookmarkToDb(b, user.id, profileType));
          const { error: bUpsertErr } = await supabase.from('bookmarks').upsert(bookmarkRows, { onConflict: 'id' });
          if (bUpsertErr) { console.error('❌ Bookmark upsert failed:', bUpsertErr); hadError = true; }

          const folderRows = currentState.folders.map(f => folderToDb(f, user.id, profileType));
          const { error: fUpsertErr } = await supabase.from('folders').upsert(folderRows, { onConflict: 'id' });
          if (fUpsertErr) { console.error('❌ Folder upsert failed:', fUpsertErr); hadError = true; }

          const upsertDataHelper = async (table: string, items: any[], includeProfile = true) => {
            if (!items.length) return;
            const toUpsert = items.map(item => {
              const row: any = { ...item, user_id: user.id };
              if (includeProfile) row.profile_type = profileType;
              Object.keys(row).forEach(key => { if (row[key] === undefined) delete row[key]; });
              return row;
            });
            const { error } = await supabase.from(table).upsert(toUpsert, { onConflict: 'id' });
            if (error) { console.error(`❌ ${table} upsert failed:`, error); hadError = true; }
          };

          const todoRows = currentState.todos.map(t => todoToDb(t, user.id, profileType));
          const { error: tUpsertErr } = await supabase.from('todos').upsert(todoRows, { onConflict: 'id' });
          if (tUpsertErr) { console.error('❌ Todos upsert failed:', tUpsertErr); hadError = true; }

          const tabRows = currentState.tabs.map(t => tabToDb(t, user.id, profileType));
          const { error: tabUpsertErr } = await supabase.from('tabs').upsert(tabRows, { onConflict: 'id' });
          if (tabUpsertErr) { console.error('❌ Tabs upsert failed:', tabUpsertErr); hadError = true; }

          await Promise.all([
            upsertDataHelper('panels', currentState.panels),
            upsertDataHelper('dedicated_apps', currentState.dedicatedApps, false),
            upsertDataHelper('cities', currentState.cities, false),
            upsertDataHelper('news_sources', currentState.newsSources, false),
          ]);

          set({ syncStatus: hadError ? 'error' : 'idle' });
        }

        // 3. Optional local API
        try {
          await fetch('/api/bookmarks', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataToSave),
          });
        } catch { /* ignore */ }

        set({ lastSaved: Date.now(), isSaving: false });
      } catch (err) {
        console.error('Failed to save data', err);
        set({ isSaving: false, syncStatus: 'error' });
      }
    });

    return saveQueue;
  },

  syncWithSupabase: async () => {
    // Push local changes first, then pull remote to merge
    await get().saveData();
    await get().loadData(true);
  },

  subscribeToRealtime: () => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false; // guard against cleanup racing the async getUser

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user || cancelled) return;

      channel = supabase
        .channel(`user-data-${user.id}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'bookmarks', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const state = get();
            const newest = payload.new as any;
            if (newest && newest.profile_type && newest.profile_type !== state.profileType) return;

            if (payload.eventType === 'INSERT') {
              const newB = dbToBookmark(payload.new);
              if (!state.bookmarks.find(b => b.id === newB.id)) {
                console.log('✨ Real-time: Added bookmark', newB.title);
                set({ bookmarks: [newB, ...state.bookmarks] });
              }
            } else if (payload.eventType === 'UPDATE') {
              const updatedB = dbToBookmark(payload.new);
              console.log('🔄 Real-time: Updated bookmark', updatedB.title);
              set({ bookmarks: state.bookmarks.map(b => b.id === updatedB.id ? updatedB : b) });
            } else if (payload.eventType === 'DELETE') {
              const deletedId = (payload.old as any).id;
              if (deletedId) {
                console.log('🗑️ Real-time: Removed bookmark', deletedId);
                set({ bookmarks: state.bookmarks.filter(b => b.id !== deletedId) });
              }
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'folders', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const state = get();
            const newest = payload.new as any;
            if (newest && newest.profile_type && newest.profile_type !== state.profileType) return;

            if (payload.eventType === 'INSERT') {
              const newF = dbToFolder(payload.new);
              if (!state.folders.find(f => f.id === newF.id)) {
                set({ folders: [...state.folders, newF] });
              }
            } else if (payload.eventType === 'UPDATE') {
              const updatedF = dbToFolder(payload.new);
              set({ folders: state.folders.map(f => f.id === updatedF.id ? updatedF : f) });
            } else if (payload.eventType === 'DELETE') {
              const deletedId = (payload.old as any).id;
              if (deletedId) set({ folders: state.folders.filter(f => f.id !== deletedId) });
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'panels', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const state = get();
            const rawPanel = payload.new as any;
            if (rawPanel && rawPanel.profile_type && rawPanel.profile_type !== state.profileType) return;
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const newItem = payload.new as Panel;
              const exists = state.panels.find(p => p.id === newItem.id);
              if (exists) {
                set({ panels: state.panels.map(p => p.id === newItem.id ? newItem : p).sort((a, b) => a.order - b.order) });
              } else {
                set({ panels: [...state.panels, newItem].sort((a, b) => a.order - b.order) });
              }
            } else if (payload.eventType === 'DELETE') {
              set({ panels: state.panels.filter(p => p.id !== (payload.old as any).id) });
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'tabs', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const state = get();
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const newItem = dbToTab(payload.new);
              const exists = state.tabs.find(t => t.id === newItem.id);
              if (exists) {
                set({ tabs: state.tabs.map(t => t.id === newItem.id ? newItem : t) });
              } else {
                set({ tabs: [...state.tabs, newItem] });
              }
            } else if (payload.eventType === 'DELETE') {
              set({ tabs: state.tabs.filter(t => t.id !== (payload.old as any).id) });
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'dedicated_apps', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const state = get();
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const newItem = payload.new as DedicatedAppItem;
              const exists = state.dedicatedApps.find(a => a.id === newItem.id);
              if (exists) {
                set({ dedicatedApps: state.dedicatedApps.map(a => a.id === newItem.id ? newItem : a) });
              } else {
                set({ dedicatedApps: ensureDefaultDedicatedApps([...state.dedicatedApps, newItem]) });
              }
            } else if (payload.eventType === 'DELETE') {
              set({ dedicatedApps: state.dedicatedApps.filter(a => a.id !== (payload.old as any).id) });
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'cities', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const state = get();
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const newItem = payload.new as City;
              const exists = state.cities.find(c => c.id === newItem.id);
              if (exists) {
                set({ cities: state.cities.map(c => c.id === newItem.id ? newItem : c) });
              } else {
                set({ cities: [...state.cities, newItem] });
              }
            } else if (payload.eventType === 'DELETE') {
              set({ cities: state.cities.filter(c => c.id !== (payload.old as any).id) });
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'news_sources', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const state = get();
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const newItem = payload.new as NewsSource;
              const exists = state.newsSources.find(n => n.id === newItem.id);
              if (exists) {
                set({ newsSources: state.newsSources.map(n => n.id === newItem.id ? newItem : n) });
              } else {
                set({ newsSources: [...state.newsSources, newItem] });
              }
            } else if (payload.eventType === 'DELETE') {
              set({ newsSources: state.newsSources.filter(n => n.id !== (payload.old as any).id) });
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'todos', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const state = get();
            const raw = payload.new as any;
            if (raw && raw.profile_type && raw.profile_type !== state.profileType) return;

            if (payload.eventType === 'INSERT') {
              const newTodo: Todo = {
                id: raw.id,
                text: raw.text,
                completed: raw.completed ?? false,
                profile_type: raw.profile_type,
                createdAt: raw.created_at ? new Date(raw.created_at).getTime() : Date.now(),
              };
              if (!state.todos.find(t => t.id === newTodo.id)) {
                console.log('✨ Real-time: Added todo', newTodo.text);
                set({ todos: [newTodo, ...state.todos] });
              }
            } else if (payload.eventType === 'UPDATE') {
              console.log('🔄 Real-time: Updated todo', raw.id);
              set({
                todos: state.todos.map(t =>
                  t.id === raw.id ? { ...t, completed: raw.completed ?? t.completed, text: raw.text ?? t.text } : t
                )
              });
            } else if (payload.eventType === 'DELETE') {
              const deletedId = (payload.old as any).id;
              if (deletedId) {
                console.log('🗑️ Real-time: Removed todo', deletedId);
                set({ todos: state.todos.filter(t => t.id !== deletedId) });
              }
            }
          }
        )
        .subscribe((status, err) => {
          if (err) {
            console.error('❌ Realtime subscription error:', err);
            set({ syncStatus: 'error' });
          } else if (status === 'SUBSCRIBED') {
            console.log('✅ Realtime channel connected');
            set({ syncStatus: 'idle' });
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            console.warn('⚠️ Realtime channel disconnected:', status);
            set({ syncStatus: 'error' });
          }
        });
    });

    return () => {
      cancelled = true;
      if (channel) {
        supabase.removeChannel(channel);
        channel = null;
      }
    };
  },

  signOut: async () => {
    const { profileType } = get();
    const LS_KEY = `bookmark-manager-data-${profileType}`;

    await supabase.auth.signOut();
    localStorage.removeItem(LS_KEY);
    localStorage.removeItem('supabase.auth.token'); // Fallback for some versions

    // Reset local state
    set({
      bookmarks: [],
      folders: [],
      tabs: DEFAULT_TABS,
      dedicatedApps: DEFAULT_DEDICATED_APPS,
      isLoaded: false,
      syncStatus: 'idle'
    });

    // Force refresh to clear any remaining sensitive data/interceptors
    window.location.href = '/';
  },

  clearAllBookmarks: async () => {
    const { profileType } = get();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    set({ syncStatus: 'syncing' });

    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('user_id', user.id)
      .eq('profile_type', profileType);

    if (error) {
      console.error('Error clearing bookmarks:', error);
      set({ syncStatus: 'idle' });
      return;
    }

    set({ bookmarks: [], syncStatus: 'idle' });

    // Also update localStorage
    const LS_KEY = `bookmark-manager-data-${profileType}`;
    const lsRaw = localStorage.getItem(LS_KEY);
    if (lsRaw) {
      const data = JSON.parse(lsRaw);
      data.bookmarks = [];
      localStorage.setItem(LS_KEY, JSON.stringify(data));
    }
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
