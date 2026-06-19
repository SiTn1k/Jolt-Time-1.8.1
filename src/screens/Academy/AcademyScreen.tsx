import type { ReactNode } from 'react';
import { Trophy, Star, Sparkles, TrendingUp, Clock, Users, Package } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useUser } from '../../store/context/UserContext';
import { useGame } from '../../store/context/GameContext';
import { Card, CardHeader } from '../../ui/components/Card';
import { ProgressBar } from '../../ui/components/ProgressBar';
import { Button } from '../../ui/components/Button';
import { Badge } from '../../ui/components/Badge';
import { Header } from '../../ui/components/Header';
import { LEVEL_EXPERIENCE_REQUIREMENTS } from '../../constants/gameData';

export function AcademyScreen() {
  const { t } = useTranslation();
  const { progress, heroes, artifacts, expedition } = useUser();
  const { openModal } = useGame();

  const level = progress?.level ?? 1;
  const currentExp = progress?.experience ?? 0;
  const nextLevelExp = LEVEL_EXPERIENCE_REQUIREMENTS[level] ?? level * 1000;
  const prevLevelExp = LEVEL_EXPERIENCE_REQUIREMENTS[level - 1] ?? 0;

  const showPrestige = progress && progress.level >= 30 && progress.prestige_count < 2;

  return (
    <div className="min-h-screen pb-24">
      <Header
        coins={progress?.coins ?? 0}
        gems={progress?.gems ?? 0}
      />

      <div className="px-4 py-6 max-w-lg mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gradient mb-1">{t('screens.academy.title')}</h1>
          <p className="text-slate-400 text-sm">{t('screens.academy.subtitle')}</p>
        </div>

        <Card variant="elevated" className="mb-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent pointer-events-none" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-glow-primary">
                  <span className="text-3xl font-bold text-white">{level}</span>
                </div>
                <div>
                  <p className="text-sm text-slate-400">{t('screens.academy.currentLevel')}</p>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-primary-400" />
                    {progress?.prestige && progress.prestige > 0 && (
                      <Badge variant="legendary" size="sm">
                        x{progress.prestige}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              {showPrestige && (
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<Sparkles className="w-4 h-4" />}
                  onClick={() => openModal('prestige')}
                >
                  {t('screens.academy.prestigeButton')}
                </Button>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">{t('screens.academy.nextLevel')}</span>
                <span className="text-white font-medium">
                  {formatNumber(currentExp - prevLevelExp)} / {formatNumber(nextLevelExp - prevLevelExp)}
                </span>
              </div>
              <ProgressBar value={currentExp - prevLevelExp} max={nextLevelExp - prevLevelExp} />
            </div>
          </div>
        </Card>

        <Card className="mb-6">
          <CardHeader
            title={t('screens.academy.statsTitle')}
            action={<TrendingUp className="w-5 h-5 text-primary-400" />}
          />

          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={<Clock className="w-5 h-5" />}
              label={t('screens.academy.totalExpeditions')}
              value={expedition?.completion_count ?? 0}
            />
            <StatCard
              icon={<Users className="w-5 h-5" />}
              label={t('screens.academy.heroesUnlocked')}
              value={heroes.length}
            />
            <StatCard
              icon={<Package className="w-5 h-5" />}
              label={t('screens.academy.artifactsCollected')}
              value={artifacts.filter(a => !a.is_donated).length}
            />
            <StatCard
              icon={<Trophy className="w-5 h-5" />}
              label={t('screens.academy.museumReputation')}
              value={0}
            />
          </div>
        </Card>

        {showPrestige && (
          <Card variant="glass" className="border-primary-500/30 bg-primary-500/10">
            <div className="text-center">
              <Sparkles className="w-8 h-8 mx-auto text-primary-400 mb-2 animate-float" />
              <p className="text-primary-300 font-medium mb-3">{t('screens.academy.prestigeAvailable')}</p>
              <Button
                variant="primary"
                fullWidth
                onClick={() => openModal('prestige')}
              >
                {t('screens.academy.prestigeButton')}
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <div className="bg-slate-700/50 rounded-xl p-3 flex items-center gap-3">
      <div className="text-slate-400">{icon}</div>
      <div>
        <p className="text-xl font-bold text-white">{value}</p>
        <p className="text-xs text-slate-400">{label}</p>
      </div>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}
