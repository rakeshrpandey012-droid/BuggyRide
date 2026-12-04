import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { BuggyRideProvider } from './context/BuggyRideContext';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected UI error' };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('BuggyRide encountered an unrecoverable UI error.', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#090D16] text-white p-6 text-center">
          <div className="max-w-md space-y-4 p-6 rounded-2xl bg-[#111827] border border-red-500/30 shadow-2xl">
            <h1 className="text-xl font-bold text-emerald-400">BuggyRide Recovery Mode</h1>
            <p className="text-xs text-gray-300 font-mono break-words">{this.state.errorMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <SmoothScrollProvider>
        <BuggyRideProvider>
          <App />
        </BuggyRideProvider>
      </SmoothScrollProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

// Register Service Worker for Offline PWA Support
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(error => {
      console.error('BuggyRide could not register its offline service worker.', error);
    });
  });
}
