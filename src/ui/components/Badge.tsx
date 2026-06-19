import React from 'react';

type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | Rarity;
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className = '',
}: BadgeProps) {
  const baseClasses = 'inline-flex items-center font-medium rounded-full border';

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  const variantClasses = {
    default: 'bg-slate-700/80 text-slate-300 border-slate-600/50',
    common: 'bg-rarity-common/20 text-rarity-common border-rarity-common/50',
    rare: 'bg-rarity-rare/20 text-rarity-rare border-rarity-rare/50',
    epic: 'bg-rarity-epic/20 text-rarity-epic border-rarity-epic/50',
    legendary: 'bg-rarity-legendary/20 text-rarity-legendary border-rarity-legendary/50 animate-pulse-glow',
  };

  return (
    <span className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
}
