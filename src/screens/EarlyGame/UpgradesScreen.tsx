import type { ReactNode } from 'react';
import { Zap, Sword, TrendingUp, Timer, ChevronUp, CheckCircle } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useEarlyGame } from '../../store/context/EarlyGameContext';
import { Card } from '../../ui/components/Card';
import { Button } from '../../ui/components/Button';
import { Badge } from '../../ui/components/Badge';
import { Header } from '../../ui/components/Header';
import { UPGRADES } from '../../constants/earlyGame';

const UPGRADE_ICONS: Record<string, ReactNode> = {
  energy_cap_1: <Zap className="w-6 h-6 text-yellow-400" />,
  tap_power_1: <Sword className="w-6 h-6 text-blue-400" />,
  passive_income_1: <TrendingUp className="w-6 h-6 text-purple-400" />,
  energy_regen_1: <Timer className="w-6 h-6 text-green-400" />,
};

export function UpgradesScreen() {
  const { t } = useTranslation();
  const { progress, buyUpgrade, getUpgradeLevel, calculateUpgradeCost } = useEarlyGame();

  if (!progress) return null;

  return (
    <div className="min-h-screen pb-24">
      <Header
        coins={Number(progress.coins)}
        gems={0}
      />

      <div className="px-4 py-6 max-w-lg mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gradient mb-1">Покращення</h1>
          <p className="text-slate-400 text-sm">Збiльш свою потужнiсть</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCard
            label="Енергiя за тап"
            value={progress.energyPerTap}
            icon={<Sword className="w-4 h-4" />}
          />
          <StatCard
            label="Макс. енергiя"
            value={Number(progress.maxEnergy)}
            icon={<Zap className="w-4 h-4" />}
          />
          <StatCard
            label="Пасивний дохiд"
            value={`${progress.passiveIncome}/с`}
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <StatCard
            label="Регенерацiя"
            value={`${progress.energyRegen}/с`}
            icon={<Timer className="w-4 h-4" />}
          />
        </div>

        <div className="space-y-3">
          {UPGRADES.map(upgrade => {
            const currentLevel = getUpgradeLevel(upgrade.id);
            const cost = calculateUpgradeCost(upgrade.id);
            const canAfford = progress.coins >= BigInt(cost);
            const isMaxed = currentLevel >= upgrade.maxLevel;

            return (
              <Card key={upgrade.id} padding="md">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-700/80 flex items-center justify-center">
                    {UPGRADE_ICONS[upgrade.id]}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-base font-bold text-white">
                        {t(upgrade.nameKey)}
                      </h3>
                      <Badge variant={isMaxed ? 'legendary' : 'default'} size="sm">
                        {currentLevel}/{upgrade.maxLevel}
                      </Badge>
                    </div>

                    <p className="text-sm text-slate-400 mb-2">
                      {t(upgrade.descriptionKey)}
                    </p>

                    <div className="text-xs text-accent-400">
                      +{upgrade.effect.maxEnergy || upgrade.effect.energyPerTap || upgrade.effect.passiveIncome || upgrade.effect.energyRegen} за рiвень
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-700/50 flex items-center justify-between">
                  <span className="text-sm">
                    {isMaxed ? (
                      <span className="text-primary-400 flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        Максимум
                      </span>
                    ) : (
                      <>
                        Вартiсть:{' '}
                        <span className={canAfford ? 'text-primary-400' : 'text-red-400'}>
                          {formatNumber(cost)}
                        </span>
                      </>
                    )}
                  </span>

                  <Button
                    size="sm"
                    variant={isMaxed ? 'ghost' : canAfford ? 'primary' : 'secondary'}
                    disabled={isMaxed || !canAfford}
                    leftIcon={isMaxed ? <CheckCircle className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                    onClick={() => buyUpgrade(upgrade.id)}
                  >
                    {isMaxed ? 'Макс' : 'Купити'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: ReactNode }) {
  return (
    <div className="bg-slate-800/60 rounded-xl p-3 flex items-center gap-2">
      <div className="text-slate-400">{icon}</div>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm font-bold text-white">{value}</p>
      </div>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toLocaleString();
}
