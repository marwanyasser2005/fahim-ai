import '@/lib/legacyStorage';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './styles/tokens.css';
import './styles/learning-os.css';
import './styles/chat.css';
import './styles/editorial.css';
import './styles/exam.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProductAccessProvider } from '@/contexts/ProductAccessContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ProductAccessProvider>
        <App />
      </ProductAccessProvider>
    </AuthProvider>
  </StrictMode>
);

if (import.meta.env.PROD) void import('@/lib/telemetry').then(({ startWebVitalsTelemetry }) => startWebVitalsTelemetry());

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' });
    void navigator.serviceWorker.ready.then(async (registration) => {
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (connection?.saveData || document.documentElement.dataset.lowBandwidth === 'true') return;
      // Load the exam tools once, then hand every file this page used to the worker.
      await Promise.all([import('@/pages/exam/ExamHub'), import('@/pages/exam/ExamRun'), import('@/pages/exam/ExamMock'), import('@/pages/exam/ExamPlan'), import('@/pages/exam/ExamReport'), import('@/pages/exam/ExamMistakes'), import('@/pages/exam/PaperMaker')]);
      const urls = performance.getEntriesByType('resource').map((entry) => new URL(entry.name)).filter((url) => url.origin === location.origin && url.pathname.startsWith('/assets/')).map((url) => url.pathname);
      registration.active?.postMessage({ type: 'precache', urls: [...new Set(urls)] });
    }).catch(() => undefined);
  });
}
