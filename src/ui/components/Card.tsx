import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'glass';
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
  children,
  className = '',
  variant = 'default',
  onClick,
  padding = 'md',
}: CardProps) {
  const baseClasses = 'rounded-2xl border transition-all duration-200';

  const variantClasses = {
    default: 'bg-slate-800/80 backdrop-blur-sm border-slate-700/50 shadow-xl',
    elevated: 'bg-slate-800/95 backdrop-blur-md border-slate-600/50 shadow-2xl',
    glass: 'bg-slate-800/40 backdrop-blur-xl border-slate-700/30',
  };

  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  const cursorClass = onClick ? 'cursor-pointer hover:border-slate-600/70 active:scale-[0.98]' : '';

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${paddingClasses[padding]} ${cursorClass} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
