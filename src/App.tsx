import React, { useState, useEffect, useRef } from 'react';
import { Plus, Download, Upload, Trash2, ExternalLink, Bookmark as BookmarkIcon, ArrowUp, ArrowDown, Clock, Type, Search, Folder, Globe, Copy, CheckSquare, Square, Edit2, X, Check, Cloud, ChevronDown, ChevronRight, FolderPlus } from 'lucide-react';

interface Bookmark {
  id: string;
  name: string;
  url: string;
  description: string;
  category: string;
  createdAt: number;
}

type SortField = 'name' | 'createdAt';
type SortOrder = 'asc' | 'desc';

const FolderNode: React.FC<{ 
  node: any; 
  level: number; 
  selectedCategory: string | null; 
  setSelectedCategory: (c: string | null) => void; 
  handleDeleteCategory: (c: string) => void; 
}> = ({ 
  node, 
  level, 
  selectedCategory, 
  setSelectedCategory, 
  handleDeleteCategory 
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const childrenNodes = Object.values(node.children) as any[];
  const hasChildren = childrenNodes.length > 0;

  return (
    <div>
      <div 
        className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer group ${
          selectedCategory === node.path 
            ? 'bg-indigo-50 text-indigo-700' 
            : 'text-neutral-700 hover:bg-neutral-100'
        }`}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={() => setSelectedCategory(node.path)}
      >
        <div className="flex items-center gap-1.5 truncate pr-2">
          {hasChildren ? (
            <button 
              onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
              className="p-0.5 hover:bg-neutral-200 rounded text-neutral-500"
            >
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          ) : (
            <span className="w-5"></span>
          )}
          <Folder size={14} className={selectedCategory === node.path ? 'text-indigo-600' : 'text-neutral-400'} />
          <span className="truncate">{node.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-neutral-100 text-neutral-600 py-0.5 px-2 rounded-full text-xs">
            {node.totalCount}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteCategory(node.path);
            }}
            className="text-neutral-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
            title="Delete folder"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      {isExpanded && hasChildren && (
        <div className="mt-0.5 space-y-0.5">
          {childrenNodes.map((child) => (
            <FolderNode 
              key={child.path}
              node={child}
              level={level + 1}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              handleDeleteCategory={handleDeleteCategory}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Uncategorized');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBookmarks, setSelectedBookmarks] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [editingBookmarkId, setEditingBookmarkId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Bookmark>>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [folders, setFolders] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bookmarksRef = useRef(bookmarks);
  const foldersRef = useRef(folders);

  // Keep ref in sync with state for the interval
  useEffect(() => {
    bookmarksRef.current = bookmarks;
  }, [bookmarks]);

  useEffect(() => {
    foldersRef.current = folders;
  }, [folders]);

  // Load from cloud storage on mount
  useEffect(() => {
    fetch('/api/bookmarks')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setBookmarks(data);
          setFolders([]);
        } else if (data && typeof data === 'object') {
          setBookmarks(data.bookmarks || []);
          setFolders(data.folders || []);
        }
        setIsLoaded(true);
      })
      .catch(err => {
        console.error('Failed to load bookmarks from cloud', err);
        setLoadError(true);
      });
  }, []);

  const saveToCloud = async (dataToSave: { bookmarks: Bookmark[], folders: string[] }) => {
    if (loadError) return; // Prevent saving if we failed to load (prevents data wipe)
    
    setIsSaving(true);
    try {
      const res = await fetch('/api/bookmarks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave)
      });
      if (!res.ok) throw new Error('Server returned ' + res.status);
      setLastSaved(new Date());
    } catch (err) {
      console.error('Failed to save bookmarks to cloud', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Save to cloud storage whenever bookmarks change
  useEffect(() => {
    if (!isLoaded) return;
    saveToCloud({ bookmarks, folders });
  }, [bookmarks, folders, isLoaded]);

  // Auto-save every 30 seconds as a fallback
  useEffect(() => {
    if (!isLoaded) return;
    const interval = setInterval(() => {
      saveToCloud({ bookmarks: bookmarksRef.current, folders: foldersRef.current });
    }, 30000);
    return () => clearInterval(interval);
  }, [isLoaded]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !url) return;

    let finalUrl = url;
    if (!/^https?:\/\//i.test(url)) {
      finalUrl = 'https://' + url;
    }

    const newBookmark: Bookmark = {
      id: crypto.randomUUID(),
      name,
      url: finalUrl,
      description,
      category: category || 'Uncategorized',
      createdAt: Date.now(),
    };

    setBookmarks([newBookmark, ...bookmarks]);
    setName('');
    setUrl('');
    setDescription('');
    setCategory('Uncategorized');
  };

  const handleDelete = (id: string) => {
    setBookmarks(bookmarks.filter(b => b.id !== id));
    if (selectedBookmarks.has(id)) {
      const newSelected = new Set(selectedBookmarks);
      newSelected.delete(id);
      setSelectedBookmarks(newSelected);
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedBookmarks.size} bookmarks?`)) {
      setBookmarks(bookmarks.filter(b => !selectedBookmarks.has(b.id)));
      setSelectedBookmarks(new Set());
      setIsSelectionMode(false);
    }
  };

  const handleDeleteCategory = (catToDelete: string) => {
    if (window.confirm(`Are you sure you want to delete the folder "${catToDelete}" and all its contents?`)) {
      setBookmarks(bookmarks.filter(b => b.category !== catToDelete && !b.category.startsWith(catToDelete + '/')));
      setFolders(folders.filter(f => f !== catToDelete && !f.startsWith(catToDelete + '/')));
      if (selectedCategory === catToDelete || selectedCategory?.startsWith(catToDelete + '/')) {
        setSelectedCategory(null);
      }
    }
  };

  const handleCreateFolder = () => {
    const name = prompt('Enter new folder name:');
    if (!name) return;
    
    const newPath = selectedCategory && selectedCategory !== 'Uncategorized' 
      ? `${selectedCategory}/${name}` 
      : name;
      
    if (!folders.includes(newPath)) {
      setFolders([...folders, newPath]);
      setSelectedCategory(newPath);
    }
  };

  const handleDuplicate = (bookmark: Bookmark) => {
    const newBookmark = {
      ...bookmark,
      id: crypto.randomUUID(),
      name: `${bookmark.name} (Copy)`,
      createdAt: Date.now()
    };
    setBookmarks([newBookmark, ...bookmarks]);
  };

  const handleMoveCategory = (id: string, newCategory: string) => {
    setBookmarks(bookmarks.map(b => b.id === id ? { ...b, category: newCategory } : b));
  };

  const startEditing = (bookmark: Bookmark) => {
    setEditingBookmarkId(bookmark.id);
    setEditForm({
      name: bookmark.name,
      url: bookmark.url,
      description: bookmark.description,
      category: bookmark.category
    });
  };

  const cancelEditing = () => {
    setEditingBookmarkId(null);
    setEditForm({});
  };

  const saveEditing = (id: string) => {
    if (!editForm.name || !editForm.url) return;
    
    let finalUrl = editForm.url;
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'https://' + finalUrl;
    }

    setBookmarks(bookmarks.map(b => b.id === id ? {
      ...b,
      name: editForm.name!,
      url: finalUrl,
      description: editForm.description || '',
      category: editForm.category || 'Uncategorized'
    } : b));
    
    setEditingBookmarkId(null);
    setEditForm({});
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedBookmarks);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedBookmarks(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedBookmarks.size === sortedBookmarks.length) {
      setSelectedBookmarks(new Set());
    } else {
      setSelectedBookmarks(new Set(sortedBookmarks.map(b => b.id)));
    }
  };

  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return '';
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(bookmarks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'bookmarks.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      
      try {
        // Try parsing as JSON first
        if (file.name.endsWith('.json')) {
          const imported = JSON.parse(content);
          if (Array.isArray(imported)) {
            const validBookmarks = imported.filter(item => item.name && item.url);
            const processedBookmarks = validBookmarks.map(b => ({
              id: b.id || crypto.randomUUID(),
              name: b.name,
              url: b.url,
              description: b.description || '',
              category: b.category || 'Imported',
              createdAt: b.createdAt || Date.now()
            }));
            
            setBookmarks(prev => {
              const combined = [...processedBookmarks, ...prev];
              return Array.from(new Map(combined.map(item => [item.id, item])).values());
            });
          }
        } else if (file.name.endsWith('.html') || content.includes('NETSCAPE-Bookmark-file-1')) {
          // Parse Netscape HTML format
          const parser = new DOMParser();
          const doc = parser.parseFromString(content, 'text/html');
          const newBookmarks: Bookmark[] = [];
          
          const processDL = (dl: Element, currentCategory: string) => {
            const dts = dl.children;
            for (let i = 0; i < dts.length; i++) {
              const dt = dts[i];
              if (dt.tagName === 'DT') {
                const h3 = dt.querySelector('h3');
                const a = dt.querySelector('a');
                const nestedDl = dt.querySelector('dl');
                
                if (h3 && nestedDl) {
                  processDL(nestedDl, h3.textContent || currentCategory);
                } else if (a) {
                  newBookmarks.push({
                    id: crypto.randomUUID(),
                    name: a.textContent || a.href,
                    url: a.href,
                    description: '',
                    category: currentCategory || 'Imported',
                    createdAt: parseInt(a.getAttribute('add_date') || '0') * 1000 || Date.now()
                  });
                }
              }
            }
          };

          const rootDl = doc.querySelector('dl');
          if (rootDl) {
            processDL(rootDl, 'Imported');
          } else {
            // Fallback for raw links
            const links = doc.querySelectorAll('a');
            links.forEach(a => {
              newBookmarks.push({
                id: crypto.randomUUID(),
                name: a.textContent || a.href,
                url: a.href,
                description: '',
                category: 'Imported',
                createdAt: Date.now()
              });
            });
          }
          
          setBookmarks(prev => {
            const combined = [...newBookmarks, ...prev];
            return Array.from(new Map(combined.map(item => [item.url, item])).values()); // Deduplicate by URL for HTML imports
          });
        } else {
          alert('Unsupported file format. Please upload a .json or .html bookmark file.');
        }
      } catch (err) {
        console.error(err);
        alert('Failed to parse the file.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const filteredBookmarks = bookmarks.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory 
      ? b.category === selectedCategory || b.category.startsWith(selectedCategory + '/')
      : true;
    return matchesSearch && matchesCategory;
  });

  const sortedBookmarks = [...filteredBookmarks].sort((a, b) => {
    if (sortField === 'name') {
      return sortOrder === 'asc' 
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    } else {
      return sortOrder === 'asc'
        ? a.createdAt - b.createdAt
        : b.createdAt - a.createdAt;
    }
  });

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const allCategories = Array.from(new Set([
    ...bookmarks.map(b => b.category || 'Uncategorized'),
    ...folders
  ])).filter(Boolean).sort();

  const tree = { name: 'Root', path: '', children: {} as any, directCount: 0, totalCount: 0 };
  
  allCategories.forEach(path => {
    const parts = path.split('/');
    let current = tree;
    let currentPath = '';
    
    parts.forEach((part) => {
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      if (!current.children[part]) {
        current.children[part] = { 
          name: part, 
          path: currentPath, 
          children: {},
          directCount: 0,
          totalCount: 0
        };
      }
      current = current.children[part];
    });
  });

  // Calculate direct counts
  bookmarks.forEach(b => {
    const path = b.category || 'Uncategorized';
    const parts = path.split('/');
    let current = tree;
    parts.forEach(part => {
      if (current.children[part]) {
        current = current.children[part];
      }
    });
    current.directCount = (current.directCount || 0) + 1;
  });

  // Calculate total counts recursively
  const calculateCounts = (node: any) => {
    let count = node.directCount || 0;
    Object.values(node.children).forEach((child: any) => {
      count += calculateCounts(child);
    });
    node.totalCount = count;
    return count;
  };
  calculateCounts(tree);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans">
      <div className="max-w-6xl mx-auto p-6">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-4 border-b border-neutral-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-sm">
              <BookmarkIcon size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Bookmark Manager</h1>
              <div className="flex items-center gap-1.5 text-xs text-neutral-500 mt-0.5 h-4">
                {loadError ? (
                  <span className="text-red-500">Failed to connect to cloud</span>
                ) : isSaving ? (
                  <>
                    <Cloud size={12} className="animate-pulse" />
                    <span>Saving to cloud...</span>
                  </>
                ) : lastSaved ? (
                  <>
                    <Check size={12} className="text-emerald-500" />
                    <span>Saved {lastSaved.toLocaleTimeString()}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>
          
          <div className="flex-1 max-w-md mx-auto md:mx-4 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-neutral-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bookmarks..."
              className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow bg-white"
            />
          </div>

          <div className="flex items-center gap-3">
            <input 
              type="file" 
              accept=".json,.html" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImportFile}
            />
            <button 
              onClick={handleImportClick}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors shadow-sm"
            >
              <Upload size={16} />
              Import
            </button>
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors shadow-sm"
            >
              <Download size={16} />
              Export
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar / Categories */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-200">
              <div className="flex items-center justify-between mb-3 px-2">
                <h2 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">Folders</h2>
                <button 
                  onClick={handleCreateFolder}
                  className="p-1 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                  title="New Folder"
                >
                  <FolderPlus size={16} />
                </button>
              </div>
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedCategory === null 
                        ? 'bg-indigo-50 text-indigo-700' 
                        : 'text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Folder size={16} className={selectedCategory === null ? 'text-indigo-600' : 'text-neutral-400'} />
                      All Bookmarks
                    </div>
                    <span className="bg-neutral-100 text-neutral-600 py-0.5 px-2 rounded-full text-xs">
                      {bookmarks.length}
                    </span>
                  </button>
                </li>
                {Object.values(tree.children).map((child: any) => (
                  <li key={child.path}>
                    <FolderNode 
                      node={child}
                      level={0}
                      selectedCategory={selectedCategory}
                      setSelectedCategory={setSelectedCategory}
                      handleDeleteCategory={handleDeleteCategory}
                    />
                  </li>
                ))}
              </ul>
            </div>

            {/* Form Section */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-neutral-200 sticky top-6">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                <Plus size={18} className="text-indigo-600" />
                Add Bookmark
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-1">Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow text-sm"
                    placeholder="e.g. Google"
                  />
                </div>
                <div>
                  <label htmlFor="url" className="block text-sm font-medium text-neutral-700 mb-1">URL</label>
                  <input
                    id="url"
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow text-sm"
                    placeholder="e.g. google.com"
                  />
                </div>
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-neutral-700 mb-1">Category</label>
                  <input
                    id="category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow text-sm"
                    placeholder="e.g. Work, Personal"
                    list="category-options"
                  />
                  <datalist id="category-options">
                    {allCategories.map(cat => <option key={cat} value={cat} />)}
                  </datalist>
                </div>
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-neutral-700 mb-1">Description</label>
                  <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow resize-none text-sm"
                    placeholder="Optional description..."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-sm flex justify-center items-center gap-2 text-sm"
                >
                  <Plus size={18} />
                  Save Bookmark
                </button>
              </form>
            </div>
          </div>

          {/* List Section */}
          <div className="lg:col-span-3 space-y-4">
            {filteredBookmarks.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white p-3 rounded-2xl shadow-sm border border-neutral-200 gap-3">
                <div className="flex items-center gap-3 px-2">
                  <button
                    onClick={() => {
                      setIsSelectionMode(!isSelectionMode);
                      if (isSelectionMode) setSelectedBookmarks(new Set());
                    }}
                    className={`text-sm font-medium transition-colors ${isSelectionMode ? 'text-indigo-600' : 'text-neutral-500 hover:text-neutral-700'}`}
                  >
                    {isSelectionMode ? 'Cancel Selection' : 'Select'}
                  </button>
                  {isSelectionMode && (
                    <>
                      <button onClick={toggleSelectAll} className="text-neutral-500 hover:text-neutral-700" title="Select All">
                        {selectedBookmarks.size === sortedBookmarks.length ? <CheckSquare size={18} /> : <Square size={18} />}
                      </button>
                      {selectedBookmarks.size > 0 && (
                        <button onClick={handleBulkDelete} className="text-red-600 hover:text-red-700 flex items-center gap-1 text-sm font-medium">
                          <Trash2 size={16} />
                          Delete ({selectedBookmarks.size})
                        </button>
                      )}
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-neutral-500 hidden sm:inline-block">Sort by:</span>
                  <button
                    onClick={() => toggleSort('name')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      sortField === 'name' 
                        ? 'bg-indigo-50 text-indigo-700' 
                        : 'text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    <Type size={14} />
                    <span>Name</span>
                    {sortField === 'name' && (
                      sortOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                    )}
                  </button>
                  <button
                    onClick={() => toggleSort('createdAt')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      sortField === 'createdAt' 
                        ? 'bg-indigo-50 text-indigo-700' 
                        : 'text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    <Clock size={14} />
                    <span>Date</span>
                    {sortField === 'createdAt' && (
                      sortOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                    )}
                  </button>
                </div>
              </div>
            )}

            {filteredBookmarks.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-neutral-200 border-dashed text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-neutral-100 text-neutral-400 mb-4">
                  <Search size={24} />
                </div>
                <h3 className="text-lg font-medium text-neutral-900 mb-1">No bookmarks found</h3>
                <p className="text-neutral-500">Try adjusting your search or category filter.</p>
              </div>
            ) : (
              sortedBookmarks.map((bookmark) => {
                const domain = getDomain(bookmark.url);
                return (
                <div 
                  key={bookmark.id} 
                  className={`bg-white p-4 rounded-2xl shadow-sm border transition-all group flex items-start gap-4 ${
                    selectedBookmarks.has(bookmark.id) ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-neutral-200 hover:shadow-md'
                  }`}
                  onClick={() => isSelectionMode && toggleSelection(bookmark.id)}
                >
                  {isSelectionMode && (
                    <div className="pt-1">
                      <input 
                        type="checkbox" 
                        checked={selectedBookmarks.has(bookmark.id)}
                        onChange={() => toggleSelection(bookmark.id)}
                        className="w-4 h-4 text-indigo-600 rounded border-neutral-300 focus:ring-indigo-500 cursor-pointer"
                      />
                    </div>
                  )}
                  
                  <div className="flex-shrink-0 pt-1">
                    {domain ? (
                      <img 
                        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`} 
                        alt="" 
                        className="w-8 h-8 rounded-lg bg-neutral-50 object-cover border border-neutral-100"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div className={`w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-400 border border-neutral-200 ${domain ? 'hidden' : ''}`}>
                      <Globe size={16} />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    {editingBookmarkId === bookmark.id ? (
                      <div className="space-y-3 pr-2">
                        <div>
                          <label className="block text-xs font-medium text-neutral-500 mb-1">Name</label>
                          <input
                            type="text"
                            value={editForm.name || ''}
                            onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                            className="w-full px-2 py-1.5 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            autoFocus
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-neutral-500 mb-1">URL</label>
                          <input
                            type="text"
                            value={editForm.url || ''}
                            onChange={(e) => setEditForm({...editForm, url: e.target.value})}
                            className="w-full px-2 py-1.5 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-neutral-500 mb-1">Category</label>
                          <input
                            type="text"
                            value={editForm.category || ''}
                            onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                            className="w-full px-2 py-1.5 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                            list="edit-category-options"
                          />
                          <datalist id="edit-category-options">
                            {allCategories.map(cat => <option key={cat} value={cat} />)}
                          </datalist>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-neutral-500 mb-1">Description</label>
                          <textarea
                            value={editForm.description || ''}
                            onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                            rows={2}
                            className="w-full px-2 py-1.5 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
                          />
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); saveEditing(bookmark.id); }}
                            className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors"
                          >
                            <Check size={14} />
                            Save
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); cancelEditing(); }}
                            className="flex items-center gap-1 px-3 py-1.5 bg-neutral-100 text-neutral-700 text-sm font-medium rounded-md hover:bg-neutral-200 transition-colors"
                          >
                            <X size={14} />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-base font-medium text-neutral-900 truncate">
                            {bookmark.name}
                          </h3>
                          <a 
                            href={bookmark.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-neutral-400 hover:text-indigo-600 transition-colors ml-1"
                            title="Open link"
                            onClick={(e) => isSelectionMode && e.preventDefault()}
                          >
                            <ExternalLink size={14} />
                          </a>
                        </div>
                        <a 
                          href={bookmark.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-indigo-600 hover:underline truncate block mb-2"
                          onClick={(e) => isSelectionMode && e.preventDefault()}
                        >
                          {bookmark.url}
                        </a>
                        {bookmark.description && (
                          <p className="text-sm text-neutral-600 line-clamp-2 mb-3">
                            {bookmark.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <select
                            value={bookmark.category}
                            onChange={(e) => handleMoveCategory(bookmark.id, e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs font-medium bg-neutral-100 text-neutral-600 border-none rounded py-1 pl-2 pr-6 focus:ring-0 cursor-pointer hover:bg-neutral-200 transition-colors appearance-none"
                            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.2rem center', backgroundSize: '1.2em 1.2em', backgroundRepeat: 'no-repeat' }}
                          >
                            {allCategories.map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {editingBookmarkId !== bookmark.id && (
                    <div className="flex flex-col sm:flex-row items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); startEditing(bookmark); }}
                        className="p-2 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit bookmark"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDuplicate(bookmark); }}
                        className="p-2 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Duplicate bookmark"
                      >
                        <Copy size={16} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(bookmark.id); }}
                        className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete bookmark"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              )})
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
