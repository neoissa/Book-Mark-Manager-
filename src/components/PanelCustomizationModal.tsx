import React from 'react';
import { X, Check } from 'lucide-react';
import { useStore, Panel } from '../store';
import { cn } from '../utils';

interface PanelCustomizationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AVAILABLE_PANELS = [
    { type: 'bookmarks', title: 'Recent Bookmarks' },
    { type: 'weather', title: 'Weather' },
    { type: 'news', title: 'News Feed' },
    { type: 'clock', title: 'World Clock' },
    { type: 'notes', title: 'Quick Notes' },
    { type: 'add-bookmark', title: 'Save Link' },
    { type: 'google-sites', title: 'Google Apps' },
    { type: 'work-bookmarks', title: 'Work Links' },
    { type: 'most-used', title: 'Most Used' },
    { type: 'prayer-times', title: 'Prayer Times' },
    { type: 'todo', title: 'Tasks' },
    { type: 'favicon-grid', title: 'Quick Access Grid' }
];

export function PanelCustomizationModal({ isOpen, onClose }: PanelCustomizationModalProps) {
    const { panels, setPanels } = useStore();

    if (!isOpen) return null;

    const togglePanel = (type: string, title: string) => {
        const isEnabled = panels.some(p => p.type === type);

        if (isEnabled) {
            setPanels(panels.filter(p => p.type !== type));
        } else {
            const maxOrder = panels.length > 0 ? Math.max(...panels.map(p => p.order)) : -1;
            const newPanel: Panel = {
                id: crypto.randomUUID(),
                type: type as Panel['type'],
                title,
                order: maxOrder + 1,
                size: 'small',
                settings: {}
            };
            setPanels([...panels, newPanel]);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-neutral-200 dark:border-neutral-800 transition-colors">
                <div className="flex items-center justify-between p-4 border-b border-neutral-100 dark:border-neutral-800">
                    <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                        Customize Dashboard
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-4 max-h-[60vh] overflow-y-auto">
                    <div className="grid grid-cols-1 gap-2">
                        {AVAILABLE_PANELS.map((panel) => {
                            const isEnabled = panels.some(p => p.type === panel.type);

                            return (
                                <button
                                    key={panel.type}
                                    onClick={() => togglePanel(panel.type, panel.title)}
                                    className={cn(
                                        "flex items-center justify-between p-3 rounded-xl border transition-all text-left",
                                        isEnabled
                                            ? "bg-indigo-50 border-indigo-200 dark:bg-indigo-900/20 dark:border-indigo-800"
                                            : "bg-white border-neutral-200 hover:border-neutral-300 dark:bg-neutral-800 dark:border-neutral-700 dark:hover:border-neutral-600"
                                    )}
                                >
                                    <div className="flex flex-col">
                                        <span className={cn(
                                            "text-sm font-medium",
                                            isEnabled ? "text-indigo-900 dark:text-indigo-100" : "text-neutral-700 dark:text-neutral-300"
                                        )}>
                                            {panel.title}
                                        </span>
                                        <span className="text-xs text-neutral-500 dark:text-neutral-500">
                                            {panel.type.replace('-', ' ')}
                                        </span>
                                    </div>
                                    <div className={cn(
                                        "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                        isEnabled
                                            ? "bg-indigo-600 border-indigo-600 text-white"
                                            : "border-neutral-200 dark:border-neutral-700"
                                    )}>
                                        {isEnabled && <Check size={14} strokeWidth={3} />}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="p-4 bg-neutral-50 dark:bg-neutral-800/50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}
