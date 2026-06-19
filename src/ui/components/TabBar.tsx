import React from 'react';
import { GraduationCap, Compass, Users, FlaskConical, Building2, Gem, Zap, TrendingUp } from 'lucide-react';
import { Screen } from '../../store/context/GameContext';
import { useGame } from '../../store/context/GameContext';
import { useTranslation } from '../../hooks/useTranslation';
import { GamePhase } from '../../App';

const earlyGameTabs: { id: Screen; icon: React.ElementType }[] = [
  { id: 'academy', icon: Zap },
  { id: 'heroes', icon: TrendingUp },
  { id: 'museum', icon: Building2 },
];

const academyTabs: { id: Screen; icon: React.ElementType }[] = [
  { id: 'academy', icon: GraduationCap },
  { id: 'expeditions', icon: Compass },
  { id: 'heroes', icon: Users },
  { id: 'laboratory', icon: FlaskConical },
  { id: 'museum', icon: Building2 },
  { id: 'treasury', icon: Gem },
];

interface TabBarProps {
  phase?: GamePhase;
}

export function TabBar({ phase = 'academy' }: TabBarProps) {
  const { currentScreen, navigateTo } = useGame();
  const { t } = useTranslation();

  const tabs = phase === 'early' ? earlyGameTabs : academyTabs;

  const getTabLabel = (id: Screen): string => {
    if (phase === 'early') {
      if (id === 'academy') return ' Tap';
      if (id === 'heroes') return 'Покращення';
      if (id === 'museum') return 'Рейтинг';
    }
    return t(`navigation.${id}`);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-700/50 safe-area-bottom z-50">
      <div className="flex justify-around items-center max-w-lg mx-auto">
        {tabs.map(({ id, icon: Icon }) => {
          const isActive = currentScreen === id;
          return (
            <button
              key={id}
              onClick={() => navigateTo(id)}
              className={`flex flex-col items-center justify-center py-2 px-3 min-w-[60px] transition-all duration-200 ${
                isActive
                  ? 'text-primary-400 scale-105'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <Icon
                className={`w-6 h-6 mb-1 ${
                  isActive ? 'drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]' : ''
                }`}
              />
              <span className="text-[10px] font-medium">{getTabLabel(id)}</span>
              {isActive && (
                <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary-500 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
