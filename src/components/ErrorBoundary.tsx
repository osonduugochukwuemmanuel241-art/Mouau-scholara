import React from 'react';
import { toUserFriendlyError } from '../lib/firebase';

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
      message: toUserFriendlyError(
        error,
        'Something went wrong while loading this page. Please reload to continue.'
      ),
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#EEF8F1]/60 dark:bg-[#0B120E] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#121C16] border border-[#D4ECDC] dark:border-[#24342B] rounded-2xl p-6 sm:p-7 shadow-[0_12px_32px_rgba(15,23,42,0.06)] space-y-4">
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Application Error
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors"
            >
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
