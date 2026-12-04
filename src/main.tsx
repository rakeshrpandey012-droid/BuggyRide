import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { BuggyRideProvider } from './context/BuggyRideContext';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { ErrorBoundary } from './components/ErrorBoundary';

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
    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .catch((error) => {
        console.error(
          'BuggyRide could not register its offline service worker.',
          error
        );
      });
  });
}