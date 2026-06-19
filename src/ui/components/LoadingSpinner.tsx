export function LoadingSpinner({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`${sizeClasses[size]} animate-spin`}>
        <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      </div>
    </div>
  );
}

export function LoadingOverlay({ message }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-sm">
      <LoadingSpinner size="lg" className="text-primary-400" />
      {message && (
        <p className="mt-4 text-slate-300 animate-pulse">{message}</p>
      )}
    </div>
  );
}

export function LoadingCard() {
  return (
    <div className="card p-4 animate-pulse">
      <div className="h-16 bg-slate-700/50 rounded-xl mb-3" />
      <div className="h-4 bg-slate-700/50 rounded w-3/4 mb-2" />
      <div className="h-4 bg-slate-700/50 rounded w-1/2" />
    </div>
  );
}
