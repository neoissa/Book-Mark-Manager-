import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Settings, ExternalLink, Globe, AlertCircle, Trash2, RefreshCw } from 'lucide-react';

export function DedicatedApp() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { dedicatedApps, addDedicatedApp, updateDedicatedApp, deleteDedicatedApp } = useStore();

  const currentApp = dedicatedApps.find(a => a.id === id);
  const isNew = !id || !currentApp;

  const [isEditing, setIsEditing] = useState(isNew);
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeBlocked, setIframeBlocked] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (currentApp) {
      setUrl(currentApp.url);
      setName(currentApp.name);
      setIsEditing(false);
      setIframeLoading(true);
      setIframeBlocked(false);
    } else {
      setUrl('');
      setName('');
      setIsEditing(true);
    }
  }, [currentApp, id]);

  const handleIframeLoad = () => {
    setIframeLoading(false);
    // Try to detect X-Frame-Options block: blocked iframes load but have empty/inaccessible content
    try {
      const doc = iframeRef.current?.contentDocument;
      if (doc && doc.title === '' && doc.body?.innerHTML === '') {
        setIframeBlocked(true);
      }
    } catch {
      // SecurityError means cross-origin — that's fine, it loaded successfully
    }
  };

  const handleIframeError = () => {
    setIframeLoading(false);
    setIframeBlocked(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    let finalUrl = url.trim();
    if (finalUrl && !finalUrl.startsWith('http')) {
      finalUrl = 'https://' + finalUrl;
    }

    if (isNew) {
      const newId = crypto.randomUUID();
      addDedicatedApp({ id: newId, url: finalUrl, name: name.trim() || 'My App' });
      navigate(`/app/${newId}`);
    } else if (currentApp) {
      updateDedicatedApp(currentApp.id, { url: finalUrl, name: name.trim() || 'My App' });
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (currentApp) {
      deleteDedicatedApp(currentApp.id);
      navigate('/');
    }
  };

  if (isEditing) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-neutral-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <Globe size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-neutral-900">{isNew ? 'Add Dedicated App' : 'Edit Dedicated App'}</h2>
              <p className="text-sm text-neutral-500">Embed your favorite web app directly in the dashboard.</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-6">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-amber-800">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold mb-1">Note about embedding</p>
                <p>Some websites (like Google, GitHub, or banking sites) block being embedded in other pages for security reasons. If your app doesn't load, it might not support embedding. Try removing the sandbox attribute if it's a trusted site, but some sites will still block it via X-Frame-Options.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">App Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Notion, Excalidraw, Linear"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">App URL</label>
                <input
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex justify-between gap-3 pt-4 border-t border-neutral-100">
              {!isNew ? (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Trash2 size={16} />
                  Remove App
                </button>
              ) : <div></div>}
              <div className="flex gap-3">
                {!isNew && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
                >
                  Save App
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (!currentApp) return null;

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
      <div className="p-3 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Globe size={18} className="text-indigo-600" />
          <h2 className="font-semibold text-neutral-800">{currentApp.name}</h2>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={currentApp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-neutral-500 hover:text-indigo-600 px-3 py-1.5 rounded-md hover:bg-indigo-50 transition-colors flex items-center gap-1.5"
          >
            <ExternalLink size={14} />
            Open in new tab
          </a>
          <div className="w-px h-4 bg-neutral-200 mx-1"></div>
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-neutral-500 hover:text-neutral-900 px-3 py-1.5 rounded-md hover:bg-neutral-100 transition-colors flex items-center gap-1.5"
          >
            <Settings size={14} />
            Settings
          </button>
        </div>
      </div>

      <div className="flex-1 bg-neutral-100 dark:bg-neutral-800 relative">
        {iframeLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-neutral-50 dark:bg-neutral-900 z-10">
            <RefreshCw size={28} className="animate-spin text-indigo-400" />
            <p className="text-sm text-neutral-400 font-medium">Loading {currentApp.name}...</p>
          </div>
        )}
        {iframeBlocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-neutral-50 dark:bg-neutral-900 z-10 px-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center">
              <AlertCircle size={28} className="text-amber-500" />
            </div>
            <div>
              <h3 className="font-bold text-neutral-800 dark:text-neutral-100 mb-1">Can't embed this site</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                <strong>{currentApp.name}</strong> blocks embedding for security reasons (X-Frame-Options). You can still open it in a new tab.
              </p>
            </div>
            <a
              href={currentApp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
            >
              <ExternalLink size={15} />
              Open in New Tab
            </a>
          </div>
        )}
        <iframe
          ref={iframeRef}
          src={currentApp.url}
          title={currentApp.name}
          className="absolute inset-0 w-full h-full border-none"
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          onLoad={handleIframeLoad}
          onError={handleIframeError}
        />
      </div>
    </div>
  );
}
