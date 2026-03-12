import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Bookmark, Mail, Lock, LogIn, UserPlus, Eye, EyeOff, RefreshCw } from 'lucide-react';

interface LoginPageProps {
    onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
    const [mode, setMode] = useState<'login' | 'register' | 'magic' | 'reset'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            setMessage({ type: 'error', text: error.message });
        } else {
            onLogin();
        }
        setLoading(false);
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
            setMessage({ type: 'error', text: error.message });
        } else {
            setMessage({ type: 'success', text: 'Account created! Check your email to confirm, then log in.' });
        }
        setLoading(false);
    };

    const handleMagicLink = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        const { error } = await supabase.auth.signInWithOtp({ email });
        if (error) {
            setMessage({ type: 'error', text: error.message });
        } else {
            setMessage({ type: 'success', text: 'Magic link sent! Check your email to log in.' });
        }
        setLoading(false);
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin
        });
        if (error) {
            setMessage({ type: 'error', text: error.message });
        } else {
            setMessage({ type: 'success', text: 'Password reset email sent! Check your inbox.' });
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-indigo-950 px-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-600/30 mb-4">
                        <Bookmark size={28} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Book-Mark Manager</h1>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Your personal cross-device dashboard</p>
                </div>

                {/* Card */}
                <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl p-8">
                    {/* Mode selector */}
                    <div className="flex rounded-xl border border-neutral-200 dark:border-neutral-800 p-1 mb-6 gap-1 overflow-x-auto scrollbar-hide">
                        {(['login', 'register', 'magic', 'reset'] as const).map(m => (
                            <button
                                key={m}
                                onClick={() => { setMode(m); setMessage(null); }}
                                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${mode === m
                                    ? 'bg-indigo-600 text-white shadow-sm'
                                    : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
                                    }`}
                            >
                                {m === 'login' ? 'Login' : m === 'register' ? 'Register' : m === 'magic' ? 'Magic Link' : 'Reset'}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={
                        mode === 'login' ? handleLogin :
                            mode === 'register' ? handleRegister :
                                mode === 'magic' ? handleMagicLink :
                                    handleReset
                    } className="space-y-4">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Email</label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all text-sm"
                                />
                            </div>
                        </div>

                        {/* Password (not for magic link or reset) */}
                        {mode !== 'magic' && mode !== 'reset' && (
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Password</label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Message */}
                        {message && (
                            <div className={`text-sm px-4 py-3 rounded-xl font-medium ${message.type === 'error'
                                ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                }`}>
                                {message.text}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm shadow-indigo-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : mode === 'login' ? (
                                <><LogIn size={16} /> Sign In</>
                            ) : mode === 'register' ? (
                                <><UserPlus size={16} /> Create Account</>
                            ) : mode === 'magic' ? (
                                <><Mail size={16} /> Send Magic Link</>
                            ) : (
                                <><RefreshCw size={16} /> Send Reset Email</>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-xs text-neutral-400 mt-6">
                        Your data is private and synced across all your devices via Supabase.
                    </p>
                </div>

                <div className="text-center mt-4">
                    <p className="text-xs text-neutral-400">
                        Sign in to sync your bookmarks across all devices.
                    </p>
                </div>
            </div>
        </div>
    );
}
