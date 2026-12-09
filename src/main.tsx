import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#14080c] px-6 text-center text-[#fbf4ec]">
          <p className="font-script text-3xl text-[#edd29f]">For Saba</p>
          <p className="mt-3 max-w-md font-display text-xl text-[#f3e6d7]">
            Something interrupted this page. Please refresh to reopen your letter.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-[44px] cursor-pointer rounded-full border border-[#dfb977]/50 bg-[#a81833] px-6 py-2.5 font-sans-ui text-sm font-medium text-[#fbf4ec]"
          >
            Reload Letter
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
