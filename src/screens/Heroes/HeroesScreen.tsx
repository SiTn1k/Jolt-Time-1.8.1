import React, { useState } from 'react';
import { Sword, Shield, Heart, Zap, Star, Plus, ChevronUp } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useUser } from '../../store/context/UserContext';
import { Card } from '../../ui/components/Card';
import { Button } from '../../ui/components/Button';
import { Badge } from '../../ui/components/Badge';
import { Header } from '../../ui/components/Header';
import { HERO_TEMPLATES, RARITIES } from '../../constants/gameData';
import { Hero } from '../../store/context/UserContext';

type SortBy = 'level' | 'rarity' | 'name';
type RarityKey = keyof typeof RARITIES;

export function HeroesScreen() {
  const { t } = useTranslation();
  const { progress, heroes } = useUser();
  const [sortBy, setSortBy] = useState<SortBy>('level');
  const [selectedHero, setSelectedHero] = useState<Hero | null>(null);

  const sortedHeroes = [...heroes].sort((a, b) => {
    switch (sortBy) {
      case 'level':
        return b.level - a.level;
      case 'rarity': {
        const order = { legendary: 4, epic: 3, rare: 2, common: 1 };
        return order[b.rarity as RarityKey] - order[a.rarity as RarityKey];
      }
      default:
        return 0;
    }
  });

  if (selectedHero) {
    return (
      <HeroDetail
        hero={selectedHero}
        onBack={() => setSelectedHero(null)}
      />
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <Header coins={progress?.coins ?? 0} gems={progress?.gems ?? 0} />

      <div className="px-4 py-6 max-w-lg mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gradient mb-1">{t('screens.heroes.title')}</h1>
          <p className="text-slate-400 text-sm">{t('screens.heroes.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <SortButton
            label={t('screens.heroes.level')}
            active={sortBy === 'level'}
            onClick={() => setSortBy('level')}
          />
          <SortButton
            label="Рiдкiсть"
            active={sortBy === 'rarity'}
            onClick={() => setSortBy('rarity')}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {sortedHeroes.map(hero => (
            <HeroCard
              key={hero.id}
              hero={hero}
              onClick={() => setSelectedHero(hero)}
            />
          ))}

          {heroes.length < 6 && (
            <Card
              variant="glass"
              className="flex flex-col items-center justify-center min-h-[200px] border-dashed border-slate-600/50"
            >
              <Plus className="w-8 h-8 text-slate-500 mb-2" />
              <p className="text-sm text-slate-500">Розблокувати героя</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function SortButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm transition-all ${
        active
          ? 'bg-primary-500/20 text-primary-400 border border-primary-500/50'
          : 'bg-slate-700/50 text-slate-400 border border-slate-600/30'
      }`}
    >
      {label}
    </button>
  );
}

function HeroCard({ hero, onClick }: { hero: Hero; onClick: () => void }) {
  const { t } = useTranslation();
  const template = HERO_TEMPLATES.find(h => h.id === hero.hero_template_id);

  if (!template) return null;

  const rarity = hero.rarity as RarityKey;

  return (
    <Card
      variant="elevated"
      padding="sm"
      onClick={onClick}
      className={`relative overflow-hidden border-l-4 ${
        rarity === 'legendary' ? 'border-l-rarity-legendary' :
        rarity === 'epic' ? 'border-l-rarity-epic' :
        rarity === 'rare' ? 'border-l-rarity-rare' :
        'border-l-rarity-common'
      }`}
    >
      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <Badge variant={rarity} size="sm">
            {t(`screens.heroes.rarity.${rarity}`)}
          </Badge>
          <div className="flex items-center gap-1 text-white">
            <Star className="w-3 h-3 text-primary-400" />
            <span className="text-xs font-bold">{hero.level}</span>
          </div>
        </div>

        <div className="w-full h-24 bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl mb-3 flex items-center justify-center">
          <span className="text-4xl">🏛️</span>
        </div>

        <h3 className="text-sm font-bold text-white truncate">
          {t(template.nameKey)}
        </h3>

        <div className="grid grid-cols-2 gap-1 mt-2">
          <StatMini icon={<Sword className="w-3 h-3" />} value={template.baseStats.attack} />
          <StatMini icon={<Shield className="w-3 h-3" />} value={template.baseStats.defense} />
        </div>

        {hero.assigned_to_expedition && (
          <div className="absolute top-2 right-2 w-2 h-2 bg-secondary-400 rounded-full animate-pulse" />
        )}
      </div>
    </Card>
  );
}

function StatMini({ icon, value }: { icon: React.ReactNode; value: number }) {
  return (
    <div className="flex items-center gap-1 text-slate-400">
      {icon}
      <span className="text-xs">{value}</span>
    </div>
  );
}

function HeroDetail({ hero, onBack }: { hero: Hero; onBack: () => void }) {
  const { t } = useTranslation();
  const { progress } = useUser();
  const template = HERO_TEMPLATES.find(h => h.id === hero.hero_template_id);

  if (!template) return null;

  const rarity = hero.rarity as RarityKey;
  const upgradeCost = hero.level * 100;

  return (
    <div className="min-h-screen pb-24">
      <Header coins={progress?.coins ?? 0} gems={progress?.gems ?? 0} />

      <div className="px-4 py-6 max-w-lg mx-auto">
        <button onClick={onBack} className="text-slate-400 mb-4 flex items-center gap-1">
          ← Назад
        </button>

        <Card variant="elevated" className="mb-4">
          <div className="text-center">
            <Badge variant={rarity} className="mb-3">
              {t(`screens.heroes.rarity.${rarity}`)}
            </Badge>

            <div className="w-32 h-32 mx-auto bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <span className="text-6xl">🏛️</span>
            </div>

            <h2 className="text-2xl font-bold text-white mb-1">{t(template.nameKey)}</h2>
            <p className="text-sm text-slate-400 mb-4">{template.era}</p>

            <div className="flex items-center justify-center gap-2 mb-4">
              <Star className="w-5 h-5 text-primary-400" />
              <span className="text-lg font-bold text-white">{t('screens.heroes.level')} {hero.level}</span>
            </div>
          </div>
        </Card>

        <Card className="mb-4">
          <h3 className="text-lg font-bold text-white mb-4">Статистика</h3>

          <div className="space-y-3">
            <StatRow
              icon={<Sword className="w-5 h-5 text-red-400" />}
              label={t('screens.heroes.attack')}
              value={template.baseStats.attack + hero.level * 2}
            />
            <StatRow
              icon={<Shield className="w-5 h-5 text-blue-400" />}
              label={t('screens.heroes.defense')}
              value={template.baseStats.defense + hero.level * 2}
            />
            <StatRow
              icon={<Heart className="w-5 h-5 text-green-400" />}
              label={t('screens.heroes.health')}
              value={template.baseStats.health + hero.level * 5}
            />
            <StatRow
              icon={<Zap className="w-5 h-5 text-yellow-400" />}
              label={t('screens.heroes.speed')}
              value={template.baseStats.speed}
            />
          </div>
        </Card>

        <Button variant="primary" fullWidth leftIcon={<ChevronUp className="w-5 h-5" />}>
          {t('screens.heroes.upgrade')} ({upgradeCost} {t('common.coins')})
        </Button>
      </div>
    </div>
  );
}

function StatRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl">
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-slate-300">{label}</span>
      </div>
      <span className="text-xl font-bold text-white">{value}</span>
    </div>
  );
}
