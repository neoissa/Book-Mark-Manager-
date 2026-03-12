import React, { useState } from 'react';
import { useStore } from '../store';
import { useSearchParams } from 'react-router-dom';
import { Search, Folder, Tag, Star, Clock, MoreVertical, ExternalLink, Trash2, Edit2, Copy, Check, Plus, ChevronRight, ChevronDown, FolderPlus, Grid, List as ListIcon, Filter, ArrowUpDown } from 'lucide-react';
import { cn } from '../utils';
import { formatDistanceToNow } from 'date-fns';
import { FolderModal } from '../components/FolderModal';
import { parseBookmarksHTML } from '../utils/bookmarkImporter';
import { DownloadCloud } from 'lucide-react';

export function BookmarkManager() {
  const { bookmarks, folders, searchQuery, deleteBookmark, updateBookmark, openBookmarkModal, deleteFolder, addFolder } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedFolderId = searchParams.get('folder');

  const setSelectedFolderId = (id: string | null) => {
    if (id) {
      setSearchParams({ folder: id });
    } else {
      setSearchParams({});
    }
  };

  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'alpha' | 'most-used'>('newest');

  const [isOrganizing, setIsOrganizing] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { importBookmarks } = useStore();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const toggleFolder = (folderId: string) => {
    const next = new Set(expandedFolders);
    if (next.has(folderId)) next.delete(folderId);
    else next.add(folderId);
    setExpandedFolders(next);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const html = event.target?.result as string;
      const { bookmarks, folders } = parseBookmarksHTML(html);
      importBookmarks(bookmarks, folders);
    };
    reader.readAsText(file);
  };

  const handleAiOrganize = async () => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      alert('Gemini API key not configured. Add GEMINI_API_KEY to your .env file.');
      return;
    }
    if (bookmarks.length === 0) {
      alert('No bookmarks to organize.');
      return;
    }
    setIsOrganizing(true);
    try {
      const bookmarkList = bookmarks.slice(0, 50).map(b => `- ID:${b.id} | Title:${b.title} | URL:${b.url}`).join('\n');
      const folderList = folders.map(f => `- ID:${f.id} | Name:${f.name}`).join('\n') || 'No folders yet';

      const prompt = `You are a bookmark organizer. Given these bookmarks and existing folders, suggest tags for each bookmark.

Existing folders:
${folderList}

Bookmarks to organize:
${bookmarkList}

For each bookmark, suggest 2-4 relevant tags (lowercase, hyphenated if needed).
Respond ONLY with valid JSON array:
[{"id": "bookmark-id", "tags": ["tag1", "tag2"]}]`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.2, maxOutputTokens: 2000 }
          })
        }
      );
      if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const suggestions: { id: string; tags: string[] }[] = JSON.parse(jsonMatch[0]);
        let updatedCount = 0;
        suggestions.forEach(({ id, tags }) => {
          const bookmark = bookmarks.find(b => b.id === id);
          if (bookmark && tags?.length > 0) {
            const merged = Array.from(new Set([...bookmark.tags, ...tags]));
            updateBookmark(id, { tags: merged });
            updatedCount++;
          }
        });
        alert(`AI Organization complete! Tagged ${updatedCount} bookmark${updatedCount !== 1 ? 's' : ''}.`);
      } else {
        alert('AI could not parse the bookmarks. Please try again.');
      }
    } catch (err) {
      console.error('AI organize error:', err);
      alert('Failed to organize bookmarks. Please check your API key and try again.');
    } finally {
      setIsOrganizing(false);
    }
  };

  const filteredBookmarks = bookmarks.filter(b => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesFolder = selectedFolderId ? b.folder === selectedFolderId : true;
    const matchesTag = selectedTag ? b.tags.includes(selectedTag) : true;
    const matchesFavorite = showFavoritesOnly ? b.favorite : true;

    return matchesSearch && matchesFolder && matchesTag && matchesFavorite;
  });

  const handleCopy = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const sortedBookmarks = [...filteredBookmarks].sort((a, b) => {
    if (sortBy === 'newest') return b.createdAt - a.createdAt;
    if (sortBy === 'oldest') return a.createdAt - b.createdAt;
    if (sortBy === 'alpha') return a.title.localeCompare(b.title);
    if (sortBy === 'most-used') return (b.openCount || 0) - (a.openCount || 0);
    return 0;
  });

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 max-w-7xl mx-auto">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-64 shrink-0 space-y-6">
        <div className="space-y-4">
          <h3 className="text-[10px] font-bold text-neutral-400 uppercase tracking-[0.2em] mb-4 px-3">Quick Access</h3>
          <div className="space-y-1.5">
            <button
              onClick={() => { setSelectedFolderId(null); setSelectedTag(null); setShowFavoritesOnly(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all",
                !selectedFolderId && !selectedTag && !showFavoritesOnly
                  ? "bg-primary text-white shadow-lg shadow-primary/25"
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              )}
            >
              <Clock size={18} />
              All Content
            </button>
            <button
              onClick={() => { setSelectedFolderId(null); setSelectedTag(null); setShowFavoritesOnly(true); }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all",
                showFavoritesOnly
                  ? "bg-amber-500 text-white shadow-lg shadow-amber-500/25"
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              )}
            >
              <Star size={18} className={showFavoritesOnly ? "fill-white" : ""} />
              Favorites
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3 px-2 flex items-center justify-between">
            Folders
            <button
              onClick={() => setIsFolderModalOpen(true)}
              className="hover:text-indigo-600 transition-colors"
            >
              <Plus size={14} />
            </button>
          </h3>
          <div className="space-y-1">
            {buildFolderTree(folders).map(folder => (
              <FolderTreeItem
                key={folder.id}
                folder={folder}
                selectedFolder={selectedFolderId}
                onSelect={setSelectedFolderId}
                onDelete={deleteFolder}
                expandedFolders={expandedFolders}
                onToggle={toggleFolder}
                bookmarkCount={bookmarks.filter(b => b.folder === folder.id).length}
              />
            ))}
            {folders.length === 0 && (
              <div className="px-3 py-2 text-sm text-neutral-400 italic">No folders yet</div>
            )}
          </div>
        </div>
      </aside>

      {/* Main List */}
      <main className="flex-1 min-w-0 bg-white/50 backdrop-blur-sm rounded-3xl border border-neutral-200/60 shadow-premium overflow-hidden flex flex-col h-[calc(100vh-8rem)]">
        <div className="px-6 py-5 border-b border-neutral-100/80 bg-white/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
              {showFavoritesOnly ? 'Favorites' : selectedFolderId ? folders.find(f => f.id === selectedFolderId)?.name : 'All Bookmarks'}
              <span className="text-sm font-medium text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
                {filteredBookmarks.length}
              </span>
            </h2>
            <p className="text-xs text-neutral-500 mt-1 uppercase tracking-wider font-semibold">
              {selectedTag ? `#${selectedTag}` : 'Organize your digital life'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImport}
              accept=".html"
              className="hidden"
            />
            <div className="flex p-1 bg-neutral-100 rounded-xl">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-white px-3 py-2 rounded-lg transition-all"
                title="Import HTML Bookmarks"
              >
                <DownloadCloud size={16} />
                <span className="hidden lg:inline">Import</span>
              </button>
              <button
                onClick={handleAiOrganize}
                disabled={isOrganizing}
                className="flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover hover:bg-white px-3 py-2 rounded-lg transition-all disabled:opacity-50"
              >
                <Star size={16} className={cn("fill-primary/20", isOrganizing && "animate-pulse")} />
                <span>{isOrganizing ? 'AI Organizing...' : 'AI Organize'}</span>
              </button>
            </div>

            <div className="h-8 w-[1px] bg-neutral-200 mx-1 hidden sm:block" />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'alpha' | 'most-used')}
              className="text-sm font-semibold text-neutral-600 bg-neutral-100 hover:bg-neutral-200 px-4 py-2 rounded-xl outline-none transition-all border-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="alpha">A-Z</option>
              <option value="most-used">Most Used</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {sortedBookmarks.map(bookmark => (
            <div
              key={bookmark.id}
              className="group flex items-start gap-4 p-5 rounded-2xl border border-neutral-100/80 hover:border-primary/30 hover:shadow-premium transition-all bg-white relative"
            >
              <button
                onClick={() => updateBookmark(bookmark.id, { favorite: !bookmark.favorite })}
                className={cn(
                  "mt-1 shrink-0 transition-all transform hover:scale-110",
                  bookmark.favorite ? "text-amber-500" : "text-neutral-300 hover:text-amber-400"
                )}
              >
                <Star size={20} className={bookmark.favorite ? "fill-amber-500" : ""} />
              </button>

              <div className="flex-1 min-w-0">
                <a
                  href={bookmark.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-lg font-bold text-neutral-900 hover:text-primary transition-colors mb-1"
                >
                  <span className="truncate">{bookmark.title}</span>
                  <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-all -translate-y-1 group-hover:translate-y-0" />
                </a>

                <p className="text-xs font-medium text-neutral-400 truncate mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-200" />
                  {new URL(bookmark.url).hostname}
                </p>

                {bookmark.description && (
                  <p className="text-sm text-neutral-600 mb-4 line-clamp-2 leading-relaxed">
                    {bookmark.description}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-neutral-50/50">
                  <div className="flex items-center gap-2 flex-wrap">
                    {bookmark.tags.slice(0, 4).map(tag => (
                      <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100/80 text-[10px] font-bold text-neutral-500 uppercase tracking-wider hover:bg-primary-light hover:text-primary transition-colors cursor-default">
                        <Tag size={10} />
                        {tag}
                      </span>
                    ))}
                    {bookmark.tags.length > 4 && (
                      <span className="text-[10px] font-bold text-neutral-400 capitalize">+{bookmark.tags.length - 4} more</span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Clock size={12} />
                    {formatDistanceToNow(bookmark.createdAt, { addSuffix: true })}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                <button
                  onClick={() => handleCopy(bookmark.url, bookmark.id)}
                  className="p-2 text-neutral-400 hover:text-primary hover:bg-primary-light rounded-xl transition-all"
                  title="Copy URL"
                >
                  {copiedId === bookmark.id ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} />}
                </button>
                <button
                  onClick={() => openBookmarkModal(bookmark)}
                  className="p-2 text-neutral-400 hover:text-primary hover:bg-primary-light rounded-xl transition-all"
                  title="Edit"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => deleteBookmark(bookmark.id)}
                  className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}

          {filteredBookmarks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
              <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mb-4">
                <Search size={24} className="text-neutral-300" />
              </div>
              <p className="text-lg font-medium text-neutral-600">No bookmarks found</p>
              <p className="text-sm mt-1">Try adjusting your filters or search query.</p>
            </div>
          )}
        </div>
      </main>

      <FolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
      />
    </div>
  );
}

interface TreeFolder {
  id: string;
  name: string;
  parentId: string | null;
  children: TreeFolder[];
}

function buildFolderTree(folders: any[], parentId: string | null = null): TreeFolder[] {
  return folders
    .filter(f => f.parentId === parentId)
    .map(f => ({ ...f, children: buildFolderTree(folders, f.id) }));
}

interface FolderTreeItemProps {
  folder: TreeFolder;
  selectedFolder: string | null;
  onSelect: (id: string | null) => void;
  onDelete: (id: string) => void;
  expandedFolders: Set<string>;
  onToggle: (id: string) => void;
  bookmarkCount: number;
  level?: number;
  key?: string | number;
}

function FolderTreeItem({
  folder,
  selectedFolder,
  onSelect,
  onDelete,
  expandedFolders,
  onToggle,
  bookmarkCount,
  level = 0
}: FolderTreeItemProps) {
  const isExpanded = expandedFolders.has(folder.id);
  const hasChildren = folder.children.length > 0;
  const { bookmarks } = useStore();

  return (
    <div className="space-y-1">
      <div className="group relative">
        <button
          onClick={() => onSelect(folder.id)}
          className={cn(
            "w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-bold transition-all pr-12 relative group/item",
            selectedFolder === folder.id
              ? "bg-primary-light text-primary"
              : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
          )}
          style={{ paddingLeft: `${(level * 16) + 12}px` }}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggle(folder.id);
              }}
              className="p-0.5 hover:bg-white rounded transition-colors"
            >
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          ) : (
            <div className="w-[18px]" />
          )}
          <Folder size={16} className={cn("transition-colors", selectedFolder === folder.id ? "text-primary " : "text-neutral-300 group-hover/item:text-neutral-400")} />
          <span className="truncate flex-1 text-left">{folder.name}</span>
          <span className="text-[10px] font-bold text-neutral-400 bg-neutral-100/50 px-2 py-0.5 rounded-full">
            {bookmarkCount}
          </span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            if (window.confirm(`Are you sure you want to delete the folder "${folder.name}"? Bookmarks inside will be moved to "All Bookmarks".`)) {
              onDelete(folder.id);
              if (selectedFolder === folder.id) onSelect(null);
            }
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-neutral-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-red-50"
          title="Delete Folder"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {isExpanded && hasChildren && (
        <div className="space-y-1">
          {folder.children.map(child => (
            <FolderTreeItem
              key={child.id}
              folder={child}
              selectedFolder={selectedFolder}
              onSelect={onSelect}
              onDelete={onDelete}
              expandedFolders={expandedFolders}
              onToggle={onToggle}
              bookmarkCount={bookmarks.filter(b => b.folder === child.id).length}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
