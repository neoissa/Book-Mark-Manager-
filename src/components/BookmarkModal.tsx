import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import { useStore, Bookmark } from '../store';

interface BookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookmarkToEdit?: Bookmark;
}

export function BookmarkModal({ isOpen, onClose, bookmarkToEdit }: BookmarkModalProps) {
  const { addBookmark, updateBookmark, folders } = useStore();

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [folder, setFolder] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      if (bookmarkToEdit) {
        setTitle(bookmarkToEdit.title);
        setUrl(bookmarkToEdit.url);
        setDescription(bookmarkToEdit.description);
        setFolder(bookmarkToEdit.folder || '');
        setTagsInput(bookmarkToEdit.tags.join(', '));
      } else {
        setTitle('');
        setUrl('');
        setDescription('');
        setFolder('');
        setTagsInput('');
      }
    }
  }, [isOpen, bookmarkToEdit]);

  if (!isOpen) return null;

  const handleAutoSummarize = async () => {
    if (!url) return;
    setIsSummarizing(true);
    setError(null);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        setError('Gemini API key not configured. Add VITE_GEMINI_API_KEY to your .env file.');
        return;
      }
      const prompt = `You are a bookmark assistant. Given this URL: "${url}", provide:
1. A concise 1-2 sentence description of what this website/page is about and why someone might save it.
2. 3-5 relevant tags (comma-separated, lowercase, no spaces in individual tags).

Respond in this exact JSON format:
{"description": "...", "tags": "tag1, tag2, tag3"}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 200 }
          })
        }
      );
      if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.description) setDescription(parsed.description);
        if (parsed.tags) setTagsInput(parsed.tags);
      } else {
        // Fallback: use raw text as description
        setDescription(text.trim());
      }
    } catch (err) {
      console.error('AI summarize error:', err);
      setError('Failed to generate summary. Please try again.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const tags = tagsInput.split(',').map(t => t.trim()).filter(t => t.length > 0);

    if (bookmarkToEdit) {
      updateBookmark(bookmarkToEdit.id, {
        title,
        url,
        description,
        folder: folder || null,
        tags,
      });
    } else {
      const prevCount = useStore.getState().bookmarks.length;
      addBookmark({
        id: crypto.randomUUID(),
        title,
        url,
        description,
        folder: folder || null,
        tags,
        favorite: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      const nextCount = useStore.getState().bookmarks.length;

      if (nextCount === prevCount) {
        setError('This URL is already saved in your bookmarks.');
        return;
      }
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2rem] shadow-premium-hover w-full max-w-md overflow-hidden border border-neutral-100/50 transition-all scale-in duration-300">
        <div className="flex items-center justify-between px-6 py-5 border-b border-neutral-50">
          <h2 className="text-xl font-bold text-neutral-900">
            {bookmarkToEdit ? 'Edit Bookmark' : 'Add Bookmark'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-xl transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest ml-1">URL</label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-4 py-3 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white outline-none transition-all text-neutral-900 font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest ml-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give it a name..."
              className="w-full px-4 py-3 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white outline-none transition-all text-neutral-900 font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest ml-1">Description</label>
              <button
                type="button"
                onClick={handleAutoSummarize}
                disabled={!url || isSummarizing}
                className="flex items-center gap-1.5 text-[10px] font-bold text-primary hover:text-primary-hover disabled:opacity-50 transition-colors uppercase tracking-widest"
              >
                <Sparkles size={12} className={isSummarizing ? "animate-pulse" : ""} />
                {isSummarizing ? 'AI Summarizing...' : 'AI Summarize'}
              </button>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this about?"
              rows={3}
              className="w-full px-4 py-3 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white outline-none transition-all resize-none text-neutral-900 font-medium leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest ml-1">Folder</label>
              <select
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white outline-none transition-all text-neutral-900 font-medium appearance-none"
              >
                <option value="">No Folder</option>
                {folders.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest ml-1">Tags</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="tech, news..."
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-100 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white outline-none transition-all text-neutral-900 font-medium"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-sm font-bold text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-3 text-sm font-bold text-white bg-primary hover:bg-primary-hover rounded-2xl transition-all shadow-lg shadow-primary/25 active:scale-95"
            >
              {bookmarkToEdit ? 'Save Changes' : 'Add Bookmark'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
