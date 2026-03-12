import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Globe, Star, X, Command, ExternalLink } from 'lucide-react';
import { useStore, Bookmark } from '../store';
import { cn } from '../utils';

export function GlobalSearch() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const { bookmarks, openBookmarkModal } = useStore();
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(true);
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 10);
            setSelectedIndex(0);
        }
    }, [isOpen]);

    const filteredResults = useMemo(() => {
        if (query.trim() === '') return [];
        const q = query.toLowerCase();
        return bookmarks.filter(b =>
            b.title.toLowerCase().includes(q) ||
            b.url.toLowerCase().includes(q) ||
            b.tags.some(t => t.toLowerCase().includes(q))
        ).slice(0, 20);
    }, [query, bookmarks]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredResults.length));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev - 1 + filteredResults.length) % Math.max(1, filteredResults.length));
        } else if (e.key === 'Enter') {
            const selected = filteredResults[selectedIndex];
            if (selected) {
                window.open(selected.url, '_blank');
                setIsOpen(false);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
            <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

            <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-4 border-b border-neutral-100 flex items-center gap-3">
                    <Search className="text-neutral-400" size={20} />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Search bookmarks, apps, or tags..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="flex-1 bg-transparent border-none outline-none text-neutral-900 placeholder:text-neutral-400 text-lg"
                    />
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-neutral-100 border border-neutral-200">
                        <Command size={12} className="text-neutral-500" />
                        <span className="text-[10px] font-bold text-neutral-500 tracking-tighter">K</span>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-neutral-100 rounded-md transition-colors text-neutral-400">
                        <X size={20} />
                    </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto p-2">
                    {query.trim() === '' ? (
                        <div className="py-12 text-center text-neutral-400">
                            <Search size={40} className="mx-auto mb-3 opacity-20" />
                            <p className="text-sm">Start typing to search your library...</p>
                        </div>
                    ) : filteredResults.length === 0 ? (
                        <div className="py-12 text-center text-neutral-400">
                            <p className="text-sm">No results found for "{query}"</p>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {filteredResults.map((bookmark, index) => (
                                <div
                                    key={bookmark.id}
                                    className={cn(
                                        "flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all",
                                        selectedIndex === index ? "bg-indigo-50 border border-indigo-100 shadow-sm" : "border border-transparent hover:bg-neutral-50"
                                    )}
                                    onMouseEnter={() => setSelectedIndex(index)}
                                    onClick={() => {
                                        window.open(bookmark.url, '_blank');
                                        setIsOpen(false);
                                    }}
                                >
                                    <div className="w-10 h-10 bg-white rounded-lg border border-neutral-200 flex items-center justify-center shadow-sm shrink-0">
                                        <img
                                            src={`https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=64`}
                                            alt=""
                                            className="w-5 h-5 object-contain"
                                            onError={(e) => (e.currentTarget.src = 'https://www.google.com/s2/favicons?domain=google.com&sz=64')}
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h4 className="text-sm font-semibold text-neutral-900 truncate">{bookmark.title}</h4>
                                        <p className="text-xs text-neutral-500 truncate">{bookmark.url}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {bookmark.tags.map(tag => (
                                            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-500 font-medium">#{tag}</span>
                                        ))}
                                        <ExternalLink size={14} className={cn(selectedIndex === index ? "text-indigo-400" : "text-neutral-300")} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="p-3 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500 font-medium">
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1.5"><span className="px-1 py-0.5 rounded border border-neutral-300 bg-white shadow-sm">↑↓</span> Navigate</span>
                        <span className="flex items-center gap-1.5"><span className="px-1 py-0.5 rounded border border-neutral-300 bg-white shadow-sm">Enter</span> Open</span>
                        <span className="flex items-center gap-1.5"><span className="px-1 py-0.5 rounded border border-neutral-300 bg-white shadow-sm">Esc</span> Close</span>
                    </div>
                    <div>
                        Showing {filteredResults.length} of {bookmarks.length} bookmarks
                    </div>
                </div>
            </div>
        </div>
    );
}
