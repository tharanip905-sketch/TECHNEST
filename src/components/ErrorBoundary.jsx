import { Component } from 'react';
import { RefreshCw, Home } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-4 py-16 text-center">
        <div className="glass-panel w-full rounded-3xl border border-cyan-500/25 p-8 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
            TECHNEST Recovery
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Something went wrong loading this view
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            A network hiccup or browser cache mismatch may have interrupted loading. Refresh the
            page or return to the TECHNEST homepage.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="neon-button text-xs"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reload Page</span>
            </button>
            <a href="/" className="neon-outline-button text-xs">
              <Home className="h-4 w-4" />
              <span>Back to Home</span>
            </a>
          </div>
        </div>
      </div>
    );
  }
}
