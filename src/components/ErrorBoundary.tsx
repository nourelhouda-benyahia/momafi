import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#111317] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#1A1D24] border border-[#E2DFD9] dark:border-slate-800 rounded-xl p-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-[#B84A27] text-sm font-semibold">
              <AlertTriangle className="w-5 h-5" />
              <span>Application Notice</span>
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#181B20] dark:text-white">
              Something interrupted Momafi
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#181B20] dark:bg-[#B84A27] hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
