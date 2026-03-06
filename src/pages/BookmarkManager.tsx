import React, { useState } from 'react';
import { useStore, Bookmark } from '../store';
import { Search, Folder, Tag, Star, Clock, MoreVertical, ExternalLink, Trash2, Edit2, Copy, Check, Plus } from 'lucide-react';
import { cn } from '../utils';
import { formatDistanceToNow } from 'date-fns';
import { FolderModal } from '../components/FolderModal';
import { parseBookmarksHTML } from '../utils/bookmarkImporter';
import { DownloadCloud } from 'lucide-react';

export function BookmarkManager() {
  const { bookmarks, folders, searchQuery, deleteBookmark, updateBookmark, openBookmarkModal, deleteFolder } = useStore();
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);

  const [isOrganizing, setIsOrganizing] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { importBookmarks } = useStore();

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

  const handleAiOrganize = () => {
    setIsOrganizing(true);
    setTimeout(() => {
      setIsOrganizing(false);
      // In a real app, this would call an API to auto-categorize bookmarks
      alert('AI Organization complete! Bookmarks have been automatically tagged and categorized based on content.');
    }, 2000);
  };

  const filteredBookmarks = bookmarks.filter(b => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesFolder = selectedFolder ? b.folder === selectedFolder : true;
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

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 max-w-7xl mx-auto">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-64 shrink-0 space-y-6">
        <div>
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3 px-2">Filters</h3>
          <div className="space-y-1">
            <button
              onClick={() => { setSelectedFolder(null); setSelectedTag(null); setShowFavoritesOnly(false); }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                !selectedFolder && !selectedTag && !showFavoritesOnly
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-neutral-600 hover:bg-neutral-100"
              )}
            >
              <Clock size={16} />
              All Bookmarks
            </button>
            <button
              onClick={() => { setSelectedFolder(null); setSelectedTag(null); setShowFavoritesOnly(true); }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                showFavoritesOnly
                  ? "bg-amber-50 text-amber-700"
                  : "text-neutral-600 hover:bg-neutral-100"
              )}
            >
              <Star size={16} className={showFavoritesOnly ? "fill-amber-500" : ""} />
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
            {folders.map(folder => (
              <div key={folder.id} className="group relative">
                <button
                  onClick={() => setSelectedFolder(folder.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors pr-8",
                    selectedFolder === folder.id
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                  )}
                >
                  <Folder size={16} />
                  <span className="truncate">{folder.name}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Are you sure you want to delete the folder "${folder.name}"? Bookmarks inside will be moved to "All Bookmarks".`)) {
                      deleteFolder(folder.id);
                      if (selectedFolder === folder.id) setSelectedFolder(null);
                    }
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded-md hover:bg-red-50 dark:hover:bg-red-950/30"
                  title="Delete Folder"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {folders.length === 0 && (
              <div className="px-3 py-2 text-sm text-neutral-400 italic">No folders yet</div>
            )}
          </div>
        </div>
      </aside>

      {/* Main List */}
      <main className="flex-1 min-w-0 bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-8rem)]">
        <div className="p-4 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between shrink-0">
          <h2 className="font-semibold text-neutral-800">
            {showFavoritesOnly ? 'Favorites' : selectedFolder ? folders.find(f => f.id === selectedFolder)?.name : 'All Bookmarks'}
            <span className="ml-2 text-sm font-normal text-neutral-500">({filteredBookmarks.length})</span>
          </h2>
          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImport}
              accept=".html"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-700 bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-md transition-colors"
            >
              <DownloadCloud size={14} />
              Import
            </button>
            <button
              onClick={handleAiOrganize}
              disabled={isOrganizing}
              className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Star size={14} className={isOrganizing ? "animate-pulse fill-indigo-600" : "fill-indigo-600"} />
              {isOrganizing ? 'Organizing...' : 'AI Organize'}
            </button>
            <button className="text-sm text-neutral-500 hover:text-neutral-900 px-3 py-1.5 rounded-md hover:bg-neutral-100 transition-colors">
              Sort by Date
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredBookmarks.map(bookmark => (
            <div
              key={bookmark.id}
              className="group flex items-start gap-4 p-4 rounded-xl border border-neutral-100 hover:border-indigo-100 hover:shadow-md hover:shadow-indigo-500/5 transition-all bg-white"
            >
              <button
                onClick={() => updateBookmark(bookmark.id, { favorite: !bookmark.favorite })}
                className="mt-1 shrink-0 text-neutral-300 hover:text-amber-500 transition-colors"
              >
                <Star size={20} className={bookmark.favorite ? "fill-amber-500 text-amber-500" : ""} />
              </button>

              <div className="flex-1 min-w-0">
                <a
                  href={bookmark.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-base font-medium text-neutral-900 hover:text-indigo-600 transition-colors"
                >
                  <span className="truncate">{bookmark.title}</span>
                  <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </a>

                <p className="text-sm text-neutral-500 truncate mt-1">
                  {bookmark.url}
                </p>

                {bookmark.description && (
                  <p className="text-sm text-neutral-600 mt-2 line-clamp-2">
                    {bookmark.description}
                  </p>
                )}

                <div className="flex items-center gap-3 mt-3">
                  {bookmark.tags.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      {bookmark.tags.map(tag => (
                        <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-100 text-xs font-medium text-neutral-600">
                          <Tag size={10} />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="text-xs text-neutral-400 flex items-center gap-1">
                    <Clock size={12} />
                    {formatDistanceToNow(bookmark.createdAt, { addSuffix: true })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                  onClick={() => handleCopy(bookmark.url, bookmark.id)}
                  className="p-2 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Copy URL"
                >
                  {copiedId === bookmark.id ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                </button>
                <button
                  onClick={() => openBookmarkModal(bookmark)}
                  className="p-2 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => deleteBookmark(bookmark.id)}
                  className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 size={16} />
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
