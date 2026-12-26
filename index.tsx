import {createRoot} from 'react-dom/client';
import {Router} from './landing/Router';
import './index.css';

const root = createRoot(document.getElementById('root')!);
root.render(<Router />);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration failure should never break gameplay.
    });
  });
}
