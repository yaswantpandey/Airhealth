'use client';

import React from 'react';

interface State {
  hasError: boolean;
  isChunkError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, isChunkError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    const isChunkError =
      error?.name === 'ChunkLoadError' ||
      /ChunkLoadError|Loading chunk/i.test(error?.message || '');
    return {
      hasError: true,
      isChunkError,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-16 max-w-lg rounded-xl border border-rose-200 bg-white p-6 text-slate-900 shadow-xs dark:border-rose-900/60 dark:bg-[#131C26] dark:text-slate-100">
          <h2 className="text-lg font-semibold">
            {this.state.isChunkError ? 'App updated — reload required' : 'Something went wrong'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {this.state.isChunkError
              ? 'A newer version of AirWise is available. Reload the page to fetch the latest view.'
              : 'AirWise encountered a recoverable display error. You can retry or reload to restore your cached AQI dashboard.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Reload page
            </button>
            {!this.state.isChunkError && (
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, isChunkError: false, message: '' })}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                Try again
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
