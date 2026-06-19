import React, { useState, useEffect } from 'react';
import { GraduationCap, Compass, Users, FlaskConical, Building2, Gem } from 'lucide-react';
import { GameProvider } from './store/context/GameContext';
import { UserProvider } from './store/context/UserContext';
import { EarlyGameProvider, useEarlyGame } from './store/context/EarlyGameContext';
import { MainScreen } from './screens/EarlyGame/MainScreen';
import { AcademyScreen } from './screens/Academy/AcademyScreen';
import { ExpeditionsScreen } from './screens/Expeditions/ExpeditionsScreen';
import { HeroesScreen } from './screens/Heroes/HeroesScreen';
import { LaboratoryScreen } from './screens/Laboratory/LaboratoryScreen';
import { MuseumScreen } from './screens/Museum/MuseumScreen';
import { TreasuryScreen } from './screens/Treasury/TreasuryScreen';
import { TransitionEventModal } from './screens/Modals/TransitionEventModal';
import { TabBar } from './ui/components/TabBar';

export type GamePhase = 'early' | 'academy';

type AcademyTab = 'academy' | 'expeditions' | 'heroes' | 'laboratory' | 'museum' | 'treasury';

const ACADEMY_TABS: { id: AcademyTab; icon: React.ElementType; labelKey: string }[] = [
  { id: 'academy', icon: GraduationCap, labelKey: 'academy' },
  { id: 'expeditions', icon: Compass, labelKey: 'expeditions' },
  { id: 'heroes', icon: Users, labelKey: 'heroes' },
  { id: 'laboratory', icon: FlaskConical, labelKey: 'laboratory' },
  { id: 'museum', icon: Building2, labelKey: 'museum' },
  { id: 'treasury', icon: Gem, labelKey: 'treasury' },
];

function GameShell() {
  const { academyUnlocked, isLoading } = useEarlyGame();
  const [showAcademy, setShowAcademy] = useState(false);
  const [activeTab, setActiveTab] = useState<AcademyTab>('academy');
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  // Pop the transition modal the first time Academy becomes available.
  useEffect(() => {
    if (academyUnlocked && !showUnlockModal) {
      setShowUnlockModal(true);
    }
  }, [academyUnlocked, showUnlockModal]);

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center animate-pulse">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <p className="text-slate-300">Завантаження...</p>
        </div>
      </div>
    );
  }

  const renderAcademyScreen = () => {
    switch (activeTab) {
      case 'academy': return <AcademyScreen />;
      case 'expeditions': return <ExpeditionsScreen />;
      case 'heroes': return <HeroesScreen />;
      case 'laboratory': return <LaboratoryScreen />;
      case 'museum': return <MuseumScreen />;
      case 'treasury': return <TreasuryScreen />;
      default: return <AcademyScreen />;
    }
  };

  return (
    <div className="h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden relative">
      {/* Primary Jolt-Time surface (never replaced by Academy) */}
      <MainScreen />

      {/* Academy overlay — late-game expansion, only after unlock */}
      {showAcademy && academyUnlocked && (
        <div className="absolute inset-0 z-30 bg-slate-900 overflow-y-auto">
          <button
            onClick={() => setShowAcademy(false)}
            className="fixed top-4 left-4 z-50 px-3 py-2 bg-slate-700/80 rounded-lg flex items-center gap-2"
          >
            <span className="text-sm text-slate-300">← Jolt Time</span>
          </button>

          <div className="pb-28">
            {renderAcademyScreen()}
          </div>

          <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-amber-500/30 z-40">
            <div className="flex justify-center gap-1 max-w-lg mx-auto px-2 py-2">
              {ACADEMY_TABS.map(({ id, icon: Icon, labelKey }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex flex-col items-center py-1.5 px-2 rounded-lg transition-all ${
                    activeTab === id
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[9px] mt-0.5">{labelKey}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating entry button to Academy (when unlocked, not currently viewing) */}
      {academyUnlocked && !showAcademy && (
        <button
          onClick={() => setShowAcademy(true)}
          className="fixed top-4 right-4 z-50 px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg shadow-lg shadow-amber-500/30 flex items-center gap-2"
        >
          <GraduationCap className="w-4 h-4 text-white" />
          <span className="text-sm font-bold text-white">Академія</span>
        </button>
      )}

      {/* Early-game bottom navigation (hidden while Academy overlay is open) */}
      {!showAcademy && <TabBar phase="early" />}

      <TransitionEventModal
        isOpen={showUnlockModal}
        onClose={() => setShowUnlockModal(false)}
        onEnterAcademy={() => {
          setShowUnlockModal(false);
          setShowAcademy(true);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <UserProvider>
        <EarlyGameProvider>
          <GameShell />
        </EarlyGameProvider>
      </UserProvider>
    </GameProvider>
  );
}
