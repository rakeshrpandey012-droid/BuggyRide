import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'Unexpected UI error' };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('BuggyRide encountered an unrecoverable UI error.', error, errorInfo);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#090D16] p-6 text-center text-white">
        <section className="max-w-md space-y-4 rounded-2xl border border-red-500/30 bg-[#111827] p-6 shadow-2xl">
          <h1 className="text-xl font-bold text-emerald-400">BuggyRide Recovery Mode</h1>
          <p className="break-words font-mono text-xs text-gray-300">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cursor-pointer rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            Reload App
          </button>
        </section>
      </div>
    );
  }
}
