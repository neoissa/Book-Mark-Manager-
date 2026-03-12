import * as React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorBoundaryProps {
    children: React.ReactNode;
    name?: string;
    fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = {
            hasError: false
        };
    }

    public static getDerivedStateFromError(_: Error): ErrorBoundaryState {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error(`Uncaught error in ${this.props.name || 'Component'}:`, error, info);
    }

    public render() {
        if (this.state.hasError) {
            return this.props.fallback || (
                <div className="flex flex-col items-center justify-center p-6 text-center h-full bg-red-50 dark:bg-red-950/20 rounded-xl">
                    <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
                    <h3 className="text-sm font-semibold text-red-900 dark:text-red-200">Panel Error</h3>
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1 max-w-[200px]">Something went wrong loading this section.</p>
                </div>
            );
        }

        return this.props.children;
    }
}
