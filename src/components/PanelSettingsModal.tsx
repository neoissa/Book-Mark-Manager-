import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Layout } from 'lucide-react';
import { useStore, Panel } from '../store';
import { cn } from '../utils';

interface PanelSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    panel: Panel;
}

export function PanelSettingsModal({ isOpen, onClose, panel }: PanelSettingsModalProps) {
    const { setPanels, panels } = useStore();
    const [title, setTitle] = useState(panel.title);
    const [size, setSize] = useState(panel.size || 'small');

    useEffect(() => {
        if (isOpen) {
            setTitle(panel.title);
            setSize(panel.size || 'small');
        }
    }, [isOpen, panel.id, panel.title, panel.size]);

    if (!isOpen) return null;

    const handleSave = () => {
        const newPanels = panels.map(p =>
            p.id === panel.id ? { ...p, title, size } : p
        );
        setPanels(newPanels);
        onClose();
    };

    const handleDelete = () => {
        if (window.confirm(`Are you sure you want to remove the "${panel.title}" panel?`)) {
            const newPanels = panels.filter(p => p.id !== panel.id);
            setPanels(newPanels);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm" onClick={onClose} />

            <div className="relative w-full max-w-md bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border dark:border-neutral-800 transition-colors">
                <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/50 dark:bg-black/20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                            <Layout size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Panel Settings</h2>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 uppercase font-bold tracking-widest">{panel.type}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-full transition-colors text-neutral-400 dark:text-neutral-500">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">Display Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-4 py-3 rounded-2xl border-none bg-neutral-100 dark:bg-neutral-800 focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium text-neutral-900 dark:text-neutral-100"
                            placeholder="e.g. My Favorites"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">Panel Width</label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { id: 'small' as const, label: '1 Col' },
                                { id: 'medium' as const, label: '2 Col' },
                                { id: 'large' as const, label: '3 Col' }
                            ].map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => setSize(s.id)}
                                    className={cn(
                                        "py-3 rounded-xl border-2 transition-all text-xs font-black uppercase tracking-wider",
                                        size === s.id
                                            ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
                                            : "border-neutral-100 dark:border-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-700 text-neutral-400 dark:text-neutral-500"
                                    )}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-neutral-50 dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
                    <button
                        onClick={handleDelete}
                        className="flex items-center gap-2 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-2xl transition-all text-sm font-bold"
                    >
                        <Trash2 size={18} />
                        Remove
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={onClose}
                            className="px-6 py-3 text-sm font-bold text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-2xl transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-lg shadow-indigo-500/20 transition-all text-sm font-bold"
                        >
                            <Save size={18} />
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
