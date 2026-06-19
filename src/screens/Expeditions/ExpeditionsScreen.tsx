import { useMemo } from 'react';
import { Clock, Users, Coins, Gem, Star, CheckCircle } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useUser } from '../../store/context/UserContext';
import { Card } from '../../ui/components/Card';
import { Button } from '../../ui/components/Button';
import { Badge } from '../../ui/components/Badge';
import { Header } from '../../ui/components/Header';
import { EXPEDITION_TEMPLATES, HERO_TEMPLATES } from '../../constants/gameData';

type ExpeditionTemplate = (typeof EXPEDITION_TEMPLATES)[number];

export function ExpeditionsScreen() {
  const { t } = useTranslation();
  const { progress, expedition, heroes } = useUser();

  const isExpeditionActive = expedition?.current_expedition_id && expedition.ends_at && new Date(expedition.ends_at) > new Date();
  const currentExpedition = expedition?.current_expedition_id
    ? EXPEDITION_TEMPLATES.find(e => e.id === expedition.current_expedition_id)
    : null;

  const expeditionProgress = useMemo(() => {
    if (!expedition?.started_at || !expedition?.ends_at) return 0;
    const start = new Date(expedition.started_at).getTime();
    const end = new Date(expedition.ends_at).getTime();
    const now = Date.now();
    return Math.min(Math.max(((now - start) / (end - start)) * 100, 0), 100);
  }, [expedition]);

  const timeRemaining = useMemo(() => {
    if (!expedition?.ends_at) return null;
    const end = new Date(expedition.ends_at).getTime();
    const now = Date.now();
    const diff = end - now;
    if (diff <= 0) return null;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}г ${minutes}хв`;
  }, [expedition]);

  return (
    <div className="min-h-screen pb-24">
      <Header coins={progress?.coins ?? 0} gems={progress?.gems ?? 0} />

      <div className="px-4 py-6 max-w-lg mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gradient mb-1">{t('screens.expeditions.title')}</h1>
          <p className="text-slate-400 text-sm">{t('screens.expeditions.subtitle')}</p>
        </div>

        {isExpeditionActive && currentExpedition && (
          <ActiveExpeditionCard
            expedition={currentExpedition}
            progress={expeditionProgress}
            timeRemaining={timeRemaining}
            heroes={expedition?.assigned_heroes ?? []}
          />
        )}

        {!isExpeditionActive && expedition?.ends_at && new Date(expedition.ends_at) <= new Date() && currentExpedition && (
          <CompletedExpeditionCard expedition={currentExpedition} />
        )}

        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white mb-3">{t('screens.expeditions.available')}</h2>
          <div className="space-y-3">
            {EXPEDITION_TEMPLATES.map(exp => (
              <ExpeditionCard
                key={exp.id}
                expedition={exp}
                availableHeroes={heroes.filter(h => !h.assigned_to_expedition).length}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ActiveExpeditionCard({ expedition, progress, timeRemaining, heroes }: {
  expedition: ExpeditionTemplate;
  progress: number;
  timeRemaining: string | null;
  heroes: string[];
}) {
  const { t } = useTranslation();
  const heroTemplates = heroes.map(h => HERO_TEMPLATES.find(ht => ht.id === h)).filter(Boolean);

  return (
    <Card variant="elevated" className="mb-6 border-secondary-500/30 bg-gradient-to-br from-secondary-500/10 to-transparent">
      <div className="flex items-center justify-between mb-3">
        <Badge variant="rare">{t('screens.expeditions.inProgress')}</Badge>
        <div className="flex items-center gap-1 text-secondary-400">
          <Clock className="w-4 h-4" />
          <span className="text-sm font-medium">{timeRemaining}</span>
        </div>
      </div>

      <h3 className="text-lg font-bold text-white mb-2">{t(`expeditions.names.${expedition.id}`)}</h3>

      <div className="h-3 bg-slate-700/80 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-gradient-to-r from-secondary-500 to-secondary-400 rounded-full transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Users className="w-4 h-4" />
        <span>{heroTemplates.map(h => h?.nameKey ? t(h.nameKey) : h).join(', ')}</span>
      </div>
    </Card>
  );
}

function CompletedExpeditionCard({ expedition }: { expedition: ExpeditionTemplate }) {
  const { t } = useTranslation();

  return (
    <Card variant="elevated" className="mb-6 border-primary-500/30 bg-gradient-to-br from-primary-500/10 to-transparent">
      <div className="flex items-center justify-between mb-3">
        <Badge variant="legendary">{t('screens.expeditions.completed')}</Badge>
        <CheckCircle className="w-6 h-6 text-primary-400" />
      </div>

      <h3 className="text-lg font-bold text-white mb-3">{t(`expeditions.names.${expedition.id}`)}</h3>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-1 text-primary-300">
          <Coins className="w-4 h-4" />
          <span className="font-semibold">{expedition.rewards.coins}</span>
        </div>
        <div className="flex items-center gap-1 text-secondary-300">
          <Gem className="w-4 h-4" />
          <span className="font-semibold">{expedition.rewards.gems}</span>
        </div>
        <div className="flex items-center gap-1 text-accent-300">
          <Star className="w-4 h-4" />
          <span className="font-semibold">{expedition.rewards.experience}</span>
        </div>
      </div>

      <Button variant="primary" fullWidth>
        {t('screens.expeditions.claimRewards')}
      </Button>
    </Card>
  );
}

function ExpeditionCard({ expedition, availableHeroes }: {
  expedition: ExpeditionTemplate;
  availableHeroes: number;
}) {
  const { t } = useTranslation();
  const canStart = availableHeroes >= expedition.heroesRequired;

  return (
    <Card padding="md">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-base font-bold text-white">{t(`expeditions.names.${expedition.id}`)}</h3>
          <p className="text-sm text-slate-400">{expedition.location}</p>
        </div>
        <DifficultyBadge difficulty={expedition.difficulty} />
      </div>

      <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          <span>{formatDuration(expedition.durationMinutes)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          <span className={availableHeroes < expedition.heroesRequired ? 'text-red-400' : ''}>
            {expedition.heroesRequired} {t('screens.expeditions.heroesRequired')}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-primary-300">
            <Coins className="w-4 h-4" />
            <span className="font-medium">{expedition.rewards.coins}</span>
          </div>
          <div className="flex items-center gap-1 text-secondary-300">
            <Gem className="w-4 h-4" />
            <span className="font-medium">{expedition.rewards.gems}</span>
          </div>
        </div>

        <Button
          size="sm"
          variant={canStart ? 'primary' : 'secondary'}
          disabled={!canStart}
        >
          {t('screens.expeditions.startExpedition')}
        </Button>
      </div>
    </Card>
  );
}

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const { t } = useTranslation();

  const variantMap: Record<string, 'common' | 'rare' | 'epic' | 'legendary'> = {
    novice: 'common',
    intermediate: 'rare',
    advanced: 'epic',
    master: 'legendary',
  };

  return (
    <Badge variant={variantMap[difficulty] ?? 'common'} size="sm">
      {t(`screens.expeditions.difficulty.${difficulty}`)}
    </Badge>
  );
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}хв`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}г ${mins}хв` : `${hours}г`;
}
