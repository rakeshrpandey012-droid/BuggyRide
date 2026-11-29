import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { BuggyRideProvider } from './context/BuggyRideContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BuggyRideProvider>
      <App />
    </BuggyRideProvider>
  </React.StrictMode>
);

// Register Service Worker for Offline PWA Support
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.log('SW registration error:', err);
    });
  });
}

