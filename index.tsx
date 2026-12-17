import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { I18nProvider } from './i18n';
import { AuthProvider } from './contexts/AuthContext';
import { AppDataProvider } from './contexts/AppDataContext';
import { UserDataProvider } from './contexts/UserDataContext';
import { FeatureProvider } from './contexts/FeatureContext';
import UpdatePrompt from './components/layout/UpdatePrompt';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

// Version Stamp for Debugging
console.log('%c AndanzasGO v1.0.16 - Live ', 'background: #008080; color: #fff; border-radius: 4px; padding: 4px;');

// Register Service Worker for PWA Offline support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('[PWA] Service Worker registered successfully:', reg.scope))
      .catch(err => console.error('[PWA] Service Worker registration failed:', err));
  });
}

root.render(
  <React.StrictMode>
    <I18nProvider>
      <AuthProvider>
        <FeatureProvider>
          <AppDataProvider>
            <UserDataProvider>
              <App />
              <UpdatePrompt />
            </UserDataProvider>
          </AppDataProvider>
        </FeatureProvider>
      </AuthProvider>
    </I18nProvider>
  </React.StrictMode>
);
