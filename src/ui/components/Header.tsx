import { Coins, Gem, HelpCircle } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

interface HeaderProps {
  coins?: number;
  gems?: number;
  showHelp?: boolean;
  onHelpClick?: () => void;
}

export function Header({ coins = 0, gems = 0, showHelp = false, onHelpClick }: HeaderProps) {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-700/50 safe-area-top">
      <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-600/50">
            <Coins className="w-4 h-4 text-primary-400" />
            <span className="text-sm font-semibold text-white">{formatNumber(coins)}</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-600/50">
            <Gem className="w-4 h-4 text-secondary-400" />
            <span className="text-sm font-semibold text-white">{formatNumber(gems)}</span>
          </div>
        </div>
        {showHelp && (
          <button
            onClick={onHelpClick}
            className="btn-icon p-2 rounded-full"
            aria-label={t('common.help', 'Help')}
          >
            <HelpCircle className="w-5 h-5 text-slate-400" />
          </button>
        )}
      </div>
    </header>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}
