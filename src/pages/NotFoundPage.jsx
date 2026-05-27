import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-primary-50/20 to-slate-100 dark:from-slate-950 dark:via-primary-950/10 dark:to-slate-900 p-4">
      <div className="text-center animate-slide-up max-w-md">
        <div className="text-8xl mb-6">🗺️</div>
        <h1 className="font-display text-6xl font-extrabold text-slate-800 dark:text-white mb-4">404</h1>
        <h2 className="font-display text-2xl font-bold text-slate-700 dark:text-slate-200 mb-4">Page Not Found</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-10">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary px-8">🏠 Go Home</Link>
          <Link to="/dashboard" className="btn-secondary px-8">📊 Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
