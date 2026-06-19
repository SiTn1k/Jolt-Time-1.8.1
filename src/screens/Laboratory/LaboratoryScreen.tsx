import React, { useState } from 'react';
import { FlaskConical, Sparkles, Package, ArrowUp, Clock, Lock, CheckCircle } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useUser } from '../../store/context/UserContext';
import { Card, CardHeader } from '../../ui/components/Card';
import { Button } from '../../ui/components/Button';
import { Badge } from '../../ui/components/Badge';
import { Header } from '../../ui/components/Header';
import { ProgressBar } from '../../ui/components/ProgressBar';

type LabTab = 'research' | 'crafting' | 'upgrades';

const UPGRADES = [
  { id: 'exp_speed', nameKey: 'laboratory.upgrades.expSpeed', level: 1, maxLevel: 10, cost: 500, effect: '+5% швидкiсть експедицiй' },
  { id: 'exp_rewards', nameKey: 'laboratory.upgrades.expRewards', level: 0, maxLevel: 10, cost: 750, effect: '+10% нагороди' },
  { id: 'hero_exp', nameKey: 'laboratory.upgrades.heroExp', level: 2, maxLevel: 10, cost: 300, effect: '+8% досвiд героїв' },
  { id: 'artifact_luck', nameKey: 'laboratory.upgrades.artifactLuck', level: 0, maxLevel: 5, cost: 1000, effect: '+5% удача артефактiв' },
];

const RESEARCHES = [
  { id: 'ancient_techniques', nameKey: 'laboratory.research.ancient', progress: 75, duration: 120, completed: false },
  { id: 'hero_synergy', nameKey: 'laboratory.research.synergy', progress: 0, duration: 300, completed: false },
];

export function LaboratoryScreen() {
  const { t } = useTranslation();
  const { progress } = useUser();
  const [activeTab, setActiveTab] = useState<LabTab>('research');

  return (
    <div className="min-h-screen pb-24">
      <Header coins={progress?.coins ?? 0} gems={progress?.gems ?? 0} />

      <div className="px-4 py-6 max-w-lg mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gradient mb-1">{t('screens.laboratory.title')}</h1>
          <p className="text-slate-400 text-sm">{t('screens.laboratory.subtitle')}</p>
        </div>

        <div className="flex gap-2 mb-6">
          <TabButton
            label={t('screens.laboratory.research')}
            active={activeTab === 'research'}
            icon={<FlaskConical className="w-4 h-4" />}
            onClick={() => setActiveTab('research')}
          />
          <TabButton
            label={t('screens.laboratory.crafting')}
            active={activeTab === 'crafting'}
            icon={<Package className="w-4 h-4" />}
            onClick={() => setActiveTab('crafting')}
          />
          <TabButton
            label={t('screens.laboratory.upgrades')}
            active={activeTab === 'upgrades'}
            icon={<ArrowUp className="w-4 h-4" />}
            onClick={() => setActiveTab('upgrades')}
          />
        </div>

        {activeTab === 'research' && <ResearchSection />}
        {activeTab === 'crafting' && <CraftingSection />}
        {activeTab === 'upgrades' && <UpgradesSection />}
      </div>
    </div>
  );
}

function TabButton({ label, active, icon, onClick }: {
  label: string;
  active: boolean;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
        active
          ? 'bg-primary-500/20 text-primary-400 border border-primary-500/50'
          : 'bg-slate-700/50 text-slate-400 border border-slate-600/30'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function ResearchSection() {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold text-white">{t('screens.laboratory.researchInProgress')}</h2>
        <Clock className="w-5 h-5 text-slate-400" />
      </div>

      {RESEARCHES.map(research => (
        <Card key={research.id} variant="elevated" className="border-accent-500/30">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-white">{t(research.nameKey)}</h3>
              <p className="text-sm text-slate-400">Килькiсть: {research.duration}хв</p>
            </div>
            {research.progress > 0 && research.progress < 100 && (
              <div className="flex items-center gap-1 text-accent-400">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span className="text-sm font-medium">Активно</span>
              </div>
            )}
          </div>

          <ProgressBar value={research.progress} max={100} color="accent" />
        </Card>
      ))}

      <Card variant="glass" className="border-dashed border-slate-600/50">
        <div className="text-center py-6">
          <Lock className="w-8 h-8 mx-auto text-slate-500 mb-2" />
          <p className="text-sm text-slate-400">Бiльше дослiджень вiдкриються на наступних рiвнях</p>
        </div>
      </Card>
    </div>
  );
}

function CraftingSection() {
  const { t } = useTranslation();
  const { progress } = useUser();

  const craftableItems = [
    { id: 'basic_artifact', name: 'Артефакт', cost: 1000, rarity: 'common' },
    { id: 'rare_artifact', name: 'Рiдкiсний артефакт', cost: 2500, rarity: 'rare' },
  ];

  return (
    <div className="space-y-4">
      <CardHeader title={t('screens.laboratory.craftArtifact')} />

      {craftableItems.map(item => (
        <Card key={item.id} padding="md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                <Package className="w-6 h-6 text-slate-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{item.name}</h3>
                <Badge variant={item.rarity as 'common' | 'rare'} size="sm">
                  {item.rarity}
                </Badge>
              </div>
            </div>

            <Button
              size="sm"
              variant={(progress?.coins ?? 0) >= item.cost ? 'primary' : 'secondary'}
              disabled={(progress?.coins ?? 0) < item.cost}
            >
              {item.cost}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

function UpgradesSection() {
  const { t } = useTranslation();
  const { progress } = useUser();

  return (
    <div className="space-y-4">
      <CardHeader title={t('screens.laboratory.availableUpgrades')} />

      {UPGRADES.map(upgrade => {
        const canAfford = (progress?.coins ?? 0) >= upgrade.cost * (upgrade.level + 1);
        const isMaxed = upgrade.level >= upgrade.maxLevel;

        return (
          <Card key={upgrade.id} padding="md">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-base font-bold text-white">{t(upgrade.nameKey)}</h3>
                <p className="text-sm text-accent-400">{upgrade.effect}</p>
              </div>
              <Badge variant={isMaxed ? 'legendary' : 'default'}>
                {upgrade.level}/{upgrade.maxLevel}
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-400">
                Вартiсть: <span className="text-primary-400 font-medium">{upgrade.cost * (upgrade.level + 1)}</span>
              </div>

              {isMaxed ? (
                <div className="flex items-center gap-1 text-primary-400">
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm">Максимум</span>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant={canAfford ? 'primary' : 'secondary'}
                  disabled={!canAfford}
                  leftIcon={<ArrowUp className="w-4 h-4" />}
                >
                  {t('screens.heroes.upgrade')}
                </Button>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
