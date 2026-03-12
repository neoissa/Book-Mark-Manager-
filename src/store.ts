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

export type Collection = Folder;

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
  saveData: (localOnly?: boolean) => Promise<void>;
  syncWithSupabase: () => Promise<void>;
  subscribeToRealtime: () => () => void;
  signOut: () => Promise<void>;
  clearAllBookmarks: () => Promise<void>;
}

// Helpers
export function ensureUUID(id: string): string {
  if (id.length >= 36) return id;
  const hash = Array.from(id).reduce((acc, char) => acc + char.charCodeAt(0).toString(16).padStart(2, '0'), '');
  const padded = hash.padEnd(32, '0');
  return `${padded.slice(0, 8)}-${padded.slice(8, 12)}-4${padded.slice(13, 16)}-a${padded.slice(17, 20)}-${padded.slice(20, 32)}`;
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

function dbToFolder(row: Record<string, any>): Folder {
  return {
    id: row.id, name: row.name ?? '',
    parentId: row.parent_id ?? null,
    color: row.color ?? undefined, icon: row.icon ?? undefined,
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : undefined,
  };
}

function todoToDb(t: Todo, userId: string, profileType: string): Record<string, any> {
  return {
    id: t.id, user_id: userId, profile_type: profileType,
    text: t.text, completed: t.completed,
    created_at: t.createdAt ? new Date(t.createdAt).toISOString() : new Date().toISOString(),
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
      state.updateBookmark(id, { lastOpened: Date.now(), openCount: openCount });
      window.open(bookmark.url, '_blank');
      supabase.from('bookmarks').update({ open_count: openCount, last_opened: new Date().toISOString() }).eq('id', id)
        .then(({ error }) => { if (error) console.error('Failed to sync open count:', error); });
    }
  },

  setBookmarks: (bookmarks) => set({ bookmarks }),
  addBookmark: (bookmark) => {
    const existing = get().bookmarks.find(b => b.url.trim().toLowerCase() === bookmark.url.trim().toLowerCase());
    if (existing) return;
    set((state) => ({ bookmarks: [{ ...bookmark, updatedAt: Date.now() }, ...state.bookmarks] }));
    get().saveData();
  },
  updateBookmark: (id, updates) => {
    set((state) => ({ bookmarks: state.bookmarks.map((b) => (b.id === id ? { ...b, ...updates, updatedAt: Date.now() } : b)) }));
    get().saveData();
  },
  deleteBookmark: async (id) => {
    set((state) => ({ bookmarks: state.bookmarks.filter((b) => b.id !== id) }));
    get().saveData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('bookmarks').delete().eq('id', id);
  },
  deleteBookmarks: async (ids) => {
    const idSet = new Set(ids);
    set((state) => ({ bookmarks: state.bookmarks.filter((b) => !idSet.has(b.id)) }));
    get().saveData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('bookmarks').delete().in('id', ids);
  },

  setFolders: (folders) => set({ folders }),
  addFolder: (folder) => {
    set((state) => ({ folders: [...state.folders, { ...folder, updatedAt: Date.now() }] }));
    get().saveData();
  },
  updateFolder: (id, updates) => {
    set((state) => ({ folders: state.folders.map((f) => (f.id === id ? { ...f, ...updates } : f)) }));
    get().saveData();
  },
  deleteFolder: async (id) => {
    set((state) => ({
      folders: state.folders.filter((f) => f.id !== id),
      bookmarks: state.bookmarks.map((b) => (b.folder === id ? { ...b, folder: null } : b)),
    }));
    get().saveData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('folders').delete().eq('id', id);
  },

  setPanels: (panels) => {
    const removedIds = get().panels.filter(old => !panels.some(p => p.id === old.id)).map(p => p.id);
    set({ panels });
    get().saveData();
    if (removedIds.length > 0) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) supabase.from('panels').delete().in('id', removedIds);
      });
    }
  },
  updatePanelOrder: (panels) => { set({ panels }); get().saveData(); },

  setTabs: (tabs) => { set({ tabs }); get().saveData(); },
  addTab: (tab) => { set((state) => ({ tabs: [...state.tabs, tab] })); get().saveData(); },
  updateTab: (id, updates) => {
    set((state) => ({ tabs: state.tabs.map((t) => (t.id === id ? { ...t, ...updates } : t)) }));
    get().saveData();
  },
  deleteTab: async (id) => {
    set((state) => ({ tabs: state.tabs.filter((t) => t.id !== id) }));
    get().saveData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('tabs').delete().eq('id', id);
  },

  setDedicatedApps: (apps) => { set({ dedicatedApps: apps }); get().saveData(); },
  addDedicatedApp: (app) => { set((state) => ({ dedicatedApps: [...state.dedicatedApps, app] })); get().saveData(); },
  updateDedicatedApp: (id, updates) => {
    set((state) => ({ dedicatedApps: state.dedicatedApps.map((a) => (a.id === id ? { ...a, ...updates } : a)) }));
    get().saveData();
  },
  deleteDedicatedApp: async (id) => {
    set((state) => ({ dedicatedApps: state.dedicatedApps.filter((a) => a.id !== id) }));
    get().saveData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('dedicated_apps').delete().eq('id', id);
  },

  setCities: (cities) => { set({ cities }); get().saveData(); },
  addCity: (city) => { set((state) => ({ cities: [...state.cities, city] })); get().saveData(); },
  deleteCity: async (id) => {
    set((state) => ({ cities: state.cities.filter((c) => c.id !== id) }));
    get().saveData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('cities').delete().eq('id', id);
  },

  setNewsSources: (sources) => { set({ newsSources: sources }); get().saveData(); },
  addNewsSource: (source) => { set((state) => ({ newsSources: [...state.newsSources, source] })); get().saveData(); },
  updateNewsSource: (id, updates) => {
    set((state) => ({ newsSources: state.newsSources.map((n) => (n.id === id ? { ...n, ...updates } : n)) }));
    get().saveData();
  },
  deleteNewsSource: async (id) => {
    set((state) => ({ newsSources: state.newsSources.filter((n) => n.id !== id) }));
    get().saveData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('news_sources').delete().eq('id', id);
  },

  setSettings: (newSettings) => { set((state) => ({ settings: { ...state.settings, ...newSettings } })); get().saveData(); },
  setSearchQuery: (query) => set({ searchQuery: query }),
  setProfileType: (type) => { set({ profileType: type }); get().loadData(); },
  setTodos: (todos) => set({ todos }),
  addTodo: async (text) => {
    const newTodo: Todo = { id: crypto.randomUUID(), text, completed: false, profile_type: get().profileType, createdAt: Date.now() };
    set((state) => ({ todos: [newTodo, ...state.todos] }));
    get().saveData();
  },
  toggleTodo: async (id) => {
    set((state) => ({ todos: state.todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t) }));
    get().saveData(true);
    const todo = get().todos.find(t => t.id === id);
    if (todo) await supabase.from('todos').update({ completed: todo.completed }).eq('id', id);
  },
  deleteTodo: async (id) => {
    set((state) => ({ todos: state.todos.filter(t => t.id !== id) }));
    get().saveData(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await supabase.from('todos').delete().eq('id', id);
  },
  importBookmarks: (newBookmarks, newFolders) => {
    set((state) => ({ bookmarks: [...state.bookmarks, ...newBookmarks], folders: [...state.folders, ...newFolders] }));
    get().saveData();
  },

  loadData: async (force?: boolean) => {
    const { profileType } = get();
    const LS_KEY = `bookmark-manager-data-${profileType}`;
    try {
      if (!force) {
        const lsRaw = localStorage.getItem(LS_KEY);
        if (lsRaw) {
          const data = JSON.parse(lsRaw);
          const migrateB = (b: any) => ({ ...b, id: ensureUUID(b.id) });
          const migrateI = (item: any) => ({ ...item, id: ensureUUID(item.id) });
          let lsTabs = (data.tabs || []).filter((t: Tab) => !t.url?.includes('ramadan-tracker') && !t.url?.includes('kickoff-poll'));
          lsTabs = [...DEFAULT_TABS, ...lsTabs.filter((t: Tab) => !DEFAULT_TABS.some(dt => dt.name === t.name))];
          set({
            bookmarks: (data.bookmarks || []).map(migrateB),
            folders: (data.folders || []).map(migrateI),
            panels: (data.panels && data.panels.length > 0 ? data.panels : get().panels).map(migrateI),
            tabs: lsTabs.map(migrateI),
            dedicatedApps: ensureDefaultDedicatedApps((data.dedicatedApps || []).map(migrateI)),
            cities: (data.cities && data.cities.length > 0 ? data.cities : get().cities).map(migrateI),
            newsSources: (data.newsSources && data.newsSources.length > 0 ? data.newsSources : get().newsSources).map(migrateI),
            todos: data.todos || [],
            settings: data.settings || get().settings,
            isLoaded: true, syncStatus: 'idle'
          });
        } else { set({ isLoaded: true }); }
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      set({ syncStatus: 'syncing' });
      const [b, f, p, t, da, c, ns, to] = await Promise.all([
        supabase.from('bookmarks').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('created_at', { ascending: false }),
        supabase.from('folders').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('name'),
        supabase.from('panels').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('order'),
        supabase.from('tabs').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('order'),
        supabase.from('dedicated_apps').select('*').eq('user_id', user.id).order('name'),
        supabase.from('cities').select('*').eq('user_id', user.id),
        supabase.from('news_sources').select('*').eq('user_id', user.id),
        supabase.from('todos').select('*').eq('user_id', user.id).eq('profile_type', profileType).order('created_at', { ascending: false })
      ]);
      if (b.data || f.data || p.data || c.data || ns.data || to.data) {
        const mergeI = (local: any[], remote: any[], idKey: string = 'id', timeKey: string = 'updatedAt') => {
          const rMap = new Map(remote.map(r => [r[idKey], r]));
          const lMap = new Map(local.map(l => [l[idKey], l]));
          const ids = new Set([...rMap.keys(), ...lMap.keys()]);
          return Array.from(ids).map(id => {
            const loc = lMap.get(id), rem = rMap.get(id);
            if (loc && rem) return (rem[timeKey] || 0) >= (loc[timeKey] || 0) ? rem : loc;
            return rem || loc;
          });
        };
        const cur = get();
        set({
          bookmarks: b.data ? mergeI(cur.bookmarks, b.data.map(dbToBookmark)) : cur.bookmarks,
          folders: f.data ? mergeI(cur.folders, f.data.map(dbToFolder)) : cur.folders,
          panels: p.data && p.data.length ? p.data : cur.panels,
          tabs: t.data && t.data.length ? [...DEFAULT_TABS, ...t.data.map(dbToTab).filter(rt => !DEFAULT_TABS.some(dt => dt.name === rt.name))] : cur.tabs,
          dedicatedApps: ensureDefaultDedicatedApps(da.data || []),
          cities: c.data && c.data.length ? c.data : cur.cities,
          newsSources: ns.data && ns.data.length ? ns.data : cur.newsSources,
          todos: to.data ? mergeI(cur.todos, to.data.map(r => ({ id: r.id, text: r.text, completed: r.completed, profile_type: r.profile_type, createdAt: new Date(r.created_at).getTime() })), 'id', 'createdAt') : cur.todos,
          isLoaded: true, syncStatus: 'idle'
        });
      } else { set({ isLoaded: true, syncStatus: 'idle' }); }
    } catch (e) { console.error('Load failed', e); set({ isLoaded: true, syncStatus: 'error' }); }
  },

  saveData: async (localOnly?: boolean) => {
    const state = get();
    if (!state.isLoaded) return;
    const LS_KEY = `bookmark-manager-data-${state.profileType}`;
    saveQueue = saveQueue.then(async () => {
      const cur = get();
      try {
        localStorage.setItem(LS_KEY, JSON.stringify({ bookmarks: cur.bookmarks, folders: cur.folders, panels: cur.panels, tabs: cur.tabs, dedicatedApps: cur.dedicatedApps, cities: cur.cities, newsSources: cur.newsSources, todos: cur.todos, settings: cur.settings }));
        const { data: { user } } = await supabase.auth.getUser();
        if (user && !localOnly) {
          set({ syncStatus: 'syncing' });
          const pt = cur.profileType;
          const up = (table: string, rows: any[]) => rows.length ? supabase.from(table).upsert(rows, { onConflict: 'id' }) : Promise.resolve();
          await Promise.all([
            up('bookmarks', cur.bookmarks.map(x => bookmarkToDb(x, user.id, pt))),
            up('folders', cur.folders.map(x => folderToDb(x, user.id, pt))),
            up('panels', cur.panels.map(p => ({ ...p, user_id: user.id, profile_type: pt, settings: p.settings || {} }))),
            up('tabs', cur.tabs.map(x => tabToDb(x, user.id, pt))),
            up('todos', cur.todos.map(x => todoToDb(x, user.id, pt))),
            up('cities', cur.cities.map(c => ({ ...c, user_id: user.id }))),
            up('news_sources', cur.newsSources.map(s => ({ ...s, user_id: user.id }))),
          ]);
          set({ syncStatus: 'idle', lastSaved: Date.now() });
        }
      } catch (e) { console.error('Save failed', e); set({ syncStatus: 'error' }); }
    });
  },

  syncWithSupabase: async () => { await get().saveData(); await get().loadData(true); },

  subscribeToRealtime: () => {
    let channel: any = null;
    let cancelled = false;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user || cancelled) return;
      const pt = get().profileType;

      channel = supabase.channel(`changes-${user.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'bookmarks', filter: `user_id=eq.${user.id}` }, (p) => {
          if (p.new && (p.new as any).profile_type === pt) {
            const n = dbToBookmark(p.new);
            const s = get();
            const ex = s.bookmarks.find(b => b.id === n.id);
            if (!ex || n.updatedAt > ex.updatedAt) set({ bookmarks: [n, ...s.bookmarks.filter(b => b.id !== n.id)] });
          } else if (p.eventType === 'DELETE' && p.old) {
            set((s) => ({ bookmarks: s.bookmarks.filter(b => b.id !== (p.old as any).id) }));
          }
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'folders', filter: `user_id=eq.${user.id}` }, (p) => {
          if (p.new && (p.new as any).profile_type === pt) {
            const n = dbToFolder(p.new);
            const s = get();
            const ex = s.folders.find(f => f.id === n.id);
            if (!ex || (n.updatedAt || 0) > (ex.updatedAt || 0)) set({ folders: [...s.folders.filter(f => f.id !== n.id), n] });
          } else if (p.eventType === 'DELETE' && p.old) {
            set((s) => ({ folders: s.folders.filter(f => f.id !== (p.old as any).id) }));
          }
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'todos', filter: `user_id=eq.${user.id}` }, (p) => {
          if (p.new && (p.new as any).profile_type === pt) {
            const row = p.new as any;
            const n: Todo = { id: row.id, text: row.text, completed: row.completed, profile_type: row.profile_type, createdAt: new Date(row.created_at).getTime() };
            const s = get();
            const ex = s.todos.find(t => t.id === n.id);
            if (!ex || n.createdAt > ex.createdAt) set({ todos: [n, ...s.todos.filter(t => t.id !== n.id)] });
          } else if (p.eventType === 'DELETE' && p.old) {
            set((s) => ({ todos: s.todos.filter(t => t.id !== (p.old as any).id) }));
          }
        })
        .subscribe();
    });

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  },

  signOut: async () => {
    const pt = get().profileType;
    await supabase.auth.signOut();
    localStorage.removeItem(`bookmark-manager-data-${pt}`);
    set({ bookmarks: [], folders: [], tabs: DEFAULT_TABS, isLoaded: false });
    window.location.href = '/';
  },

  clearAllBookmarks: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    set({ syncStatus: 'syncing' });
    const { error } = await supabase.from('bookmarks').delete().eq('user_id', user.id).eq('profile_type', get().profileType);
    if (!error) set({ bookmarks: [] });
    set({ syncStatus: 'idle' });
  },
}));
