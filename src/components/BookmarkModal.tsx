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
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        setError('Gemini API key not configured. Add GEMINI_API_KEY to your .env file.');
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
        if (parsed.tags && !tagsInput) setTagsInput(parsed.tags);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-transparent dark:border-neutral-800 transition-colors">
        <div className="flex items-center justify-between p-4 border-b border-neutral-100 dark:border-neutral-800">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            {bookmarkToEdit ? 'Edit Bookmark' : 'Add Bookmark'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 text-red-600 dark:text-red-400 px-3 py-2 rounded-lg text-xs font-medium">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">URL *</label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-neutral-900 dark:text-neutral-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Website Title"
              className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-neutral-900 dark:text-neutral-100"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">Description</label>
              <button
                type="button"
                onClick={handleAutoSummarize}
                disabled={!url || isSummarizing}
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Sparkles size={12} className={isSummarizing ? "animate-pulse" : ""} />
                {isSummarizing ? 'Summarizing...' : 'Auto-Summarize'}
              </button>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description..."
              rows={3}
              className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none text-neutral-900 dark:text-neutral-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Folder</label>
              <select
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-neutral-900 dark:text-neutral-100"
              >
                <option value="">None</option>
                {folders.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Tags</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="react, tutorial, web"
                className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-neutral-900 dark:text-neutral-100"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
            >
              {bookmarkToEdit ? 'Save Changes' : 'Add Bookmark'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
