import React, { useRef } from 'react';
import { X, Download, Upload, Moon, Sun, Monitor, RefreshCw } from 'lucide-react';
import { useStore } from '../store';
import { cn } from '../utils';

interface SettingsDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SettingsDrawer({ isOpen, onClose }: SettingsDrawerProps) {
    const { settings, setSettings, saveData, loadData } = useStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleExport = () => {
        const state = useStore.getState();
        const data = {
            bookmarks: state.bookmarks,
            folders: state.folders,
            panels: state.panels,
            tabs: state.tabs,
            dedicatedApps: state.dedicatedApps,
            cities: state.cities,
            newsSources: state.newsSources,
            settings: state.settings,
            todos: state.todos
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bookmark-manager-snapshot-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);
                const state = useStore.getState();

                // Manual batch update to ensure everything syncs
                useStore.setState({
                    ...data,
                    isLoaded: true
                });

                await state.saveData();
                alert('Snapshot restored successfully!');
                window.location.reload(); // Reload to ensure all components reflect the new state
            } catch (err) {
                console.error('Failed to restore snapshot', err);
                alert('Invalid snapshot file.');
            }
        };
        reader.readAsText(file);
    };

    return (
        <>
            <div
                className={cn(
                    "fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] transition-opacity duration-300",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={onClose}
            />

            <div className={cn(
                "fixed right-0 top-0 h-full w-full max-w-sm bg-white dark:bg-neutral-900 shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out flex flex-col border-l dark:border-neutral-800 transition-colors",
                isOpen ? "translate-x-0" : "translate-x-full"
            )}>
                <div className="p-6 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">Settings</h2>
                    <button onClick={onClose} className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-neutral-400 dark:text-neutral-500">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                    {/* Appearance Section */}
                    <section className="space-y-4">
                        <h3 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">Appearance</h3>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { id: 'light' as const, icon: Sun, label: 'Light' },
                                { id: 'dark' as const, icon: Moon, label: 'Dark' },
                                { id: 'system' as const, icon: Monitor, label: 'System' }
                            ].map((theme) => (
                                <button
                                    key={theme.id}
                                    onClick={() => setSettings({ theme: theme.id })}
                                    className={cn(
                                        "flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                                        settings?.theme === theme.id
                                            ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
                                            : "border-neutral-100 dark:border-neutral-800 hover:border-neutral-200 dark:hover:border-neutral-700 text-neutral-500"
                                    )}
                                >
                                    <theme.icon size={20} />
                                    <span className="text-[10px] font-bold uppercase">{theme.label}</span>
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Backup & Restore Section */}
                    <section className="space-y-4">
                        <h3 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">Backup & Restore</h3>
                        <div className="space-y-3">
                            <button
                                onClick={handleExport}
                                className="w-full flex items-center gap-3 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 hover:border-indigo-200 dark:hover:border-indigo-500/50 bg-white dark:bg-neutral-800/50 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all text-left group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Download size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">Export Snapshot</p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Download all your data as JSON</p>
                                </div>
                            </button>

                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImport}
                                accept=".json"
                                className="hidden"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full flex items-center gap-3 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 hover:border-indigo-200 dark:hover:border-indigo-500/50 bg-white dark:bg-neutral-800/50 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all text-left group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Upload size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">Restore Snapshot</p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Upload and replace current state</p>
                                </div>
                            </button>
                        </div>
                    </section>

                    {/* Sync Section */}
                    <section className="space-y-4">
                        <h3 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">Cloud Sync</h3>
                        <button
                            onClick={() => saveData()}
                            className="w-full flex items-center gap-3 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 hover:border-indigo-200 dark:hover:border-indigo-500/50 bg-white dark:bg-neutral-800/50 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all text-left group"
                        >
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:rotate-180 transition-transform duration-500">
                                <RefreshCw size={20} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100">Force Sync</p>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400">Manually push state to Supabase</p>
                            </div>
                        </button>
                    </section>
                </div>

                <div className="p-6 border-t border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-black/20">
                    <p className="text-[10px] text-center font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-widest">
                        Book-Mark Manager v1.2.0 • Phase 4
                    </p>
                </div>
            </div>
        </>
    );
}
