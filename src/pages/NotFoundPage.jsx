import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16 text-center">
      <div className="glass-panel w-full rounded-3xl p-10">
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-cyan-400">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">Page Not Found</h1>
        <p className="mt-3 text-sm text-slate-400">
          The route you requested does not exist on TECHNEST. Return to the homepage or explore
          our projects.
        </p>
        <Link to="/" className="neon-button mt-6">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
