/**
 * FILE: web/src/components/ErrorBoundary.tsx
 * WHAT: Catches React rendering errors per page and shows a recovery card.
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[trufynd] UI error', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="container-x flex min-h-[70vh] items-center justify-center py-16">
        <div className="card max-w-lg p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-risk-soft text-risk">
            <ShieldAlert size={24} />
          </span>
          <h1 className="display mt-4 text-2xl font-semibold">Something went wrong on this page.</h1>
          <p className="mt-2 text-[12px] leading-6 text-muted">
            The rest of Trufynd is still available. Reload the page or return home — no data was lost.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button type="button" onClick={() => window.location.reload()} className="btn-primary">
              <RefreshCw size={14} /> Reload page
            </button>
            <a href="/" className="btn-outline">Go home</a>
          </div>
        </div>
      </div>
    );
  }
}
