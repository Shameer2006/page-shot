import React from 'react';
import {createRoot} from 'react-dom/client';
import {Router} from './landing/Router';
import './index.css';

interface BoundaryState {
  hasError: boolean;
  message: string;
}

class RootErrorBoundary extends React.Component<
  {children: React.ReactNode},
  BoundaryState
> {
  state: BoundaryState = {hasError: false, message: ''};

  static getDerivedStateFromError(error: Error): BoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error while loading the page.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            maxWidth: 520,
            margin: '48px auto',
            padding: 24,
            background: '#FDF8EC',
            color: '#2B2B2B',
            border: '3px solid #2B2B2B',
            borderRadius: 16,
            fontFamily: "'Patrick Hand', 'Comic Sans MS', sans-serif",
            textAlign: 'center',
          }}>
          <h1 style={{fontSize: 28, color: '#1D4ED8', marginBottom: 8}}>
            Oops — the notebook slipped!
          </h1>
          <p style={{fontSize: 16, marginBottom: 16}}>{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 22px',
              borderRadius: 12,
              background: '#1D4ED8',
              color: '#FFFFFF',
              border: '2px solid #152047',
              fontSize: 18,
              fontWeight: 'bold',
              cursor: 'pointer',
            }}>
            Reload page
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

const root = createRoot(document.getElementById('root')!);
root.render(
  <RootErrorBoundary>
    <Router />
  </RootErrorBoundary>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration failure should never break gameplay.
    });
  });
}
