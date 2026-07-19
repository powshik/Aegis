import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import { ToastProvider } from "./context/ToastContext.tsx";
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>,
);

// Register AEGIS Service Worker for PWA capabilities
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js")
      .then((reg) => {
        console.log("[AEGIS] Service Worker registered successfully: ", reg.scope);
      })
      .catch((err) => {
        console.error("[AEGIS] Service Worker registration failure: ", err);
      });
  });
}

