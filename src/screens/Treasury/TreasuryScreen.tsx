import { useState } from 'react';
import { Coins, Gem, Gift, Clock, CheckCircle, Sparkles, Crown, Star } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useUser } from '../../store/context/UserContext';
import { useGame } from '../../store/context/GameContext';
import { Card, CardHeader } from '../../ui/components/Card';
import { Button } from '../../ui/components/Button';
import { Header } from '../../ui/components/Header';

type TreasuryTab = 'resources' | 'daily' | 'shop';

const SHOP_PACKAGES = [
  { id: 'starter', name: 'Стартовий набiр', coins: 1000, gems: 10, price: 'Free', claimed: false },
  { id: 'explorer', name: 'Дослiдник', coins: 5000, gems: 50, price: '$4.99', claimed: false },
  { id: 'chronicler', name: 'Лiтописець', coins: 15000, gems: 150, price: '$9.99', claimed: false, bonus: true },
  { id: 'director', name: 'Директор', coins: 50000, gems: 500, price: '$19.99', claimed: false, bonus: true },
];

export function TreasuryScreen() {
  const { t } = useTranslation();
  const { progress } = useUser();
  const [activeTab, setActiveTab] = useState<TreasuryTab>('resources');
  const [dailyClaimed, setDailyClaimed] = useState(false);
  return (
    <div className="min-h-screen pb-24">
      <Header coins={progress?.coins ?? 0} gems={progress?.gems ?? 0} />

      <div className="px-4 py-6 max-w-lg mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gradient mb-1">{t('screens.treasury.title')}</h1>
          <p className="text-slate-400 text-sm">{t('screens.treasury.subtitle')}</p>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
          <TabButton
            label={t('screens.treasury.resources')}
            active={activeTab === 'resources'}
            onClick={() => setActiveTab('resources')}
          />
          <TabButton
            label={t('screens.treasury.dailyBonus')}
            active={activeTab === 'daily'}
            onClick={() => setActiveTab('daily')}
          />
          <TabButton
            label={t('screens.treasury.shop')}
            active={activeTab === 'shop'}
            onClick={() => setActiveTab('shop')}
          />
        </div>

        {activeTab === 'resources' && <ResourcesSection />}
        {activeTab === 'daily' && <DailyBonusSection claimed={dailyClaimed} onClaim={() => setDailyClaimed(true)} />}
        {activeTab === 'shop' && <ShopSection />}
      </div>
    </div>
  );
}

function TabButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex-shrink-0 py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
        active
          ? 'bg-primary-500/20 text-primary-400 border border-primary-500/50'
          : 'bg-slate-700/50 text-slate-400 border border-slate-600/30'
      }`}
    >
      {label}
    </button>
  );
}

function ResourcesSection() {
  const { t } = useTranslation();
  const { progress } = useUser();

  const resources = [
    {
      icon: <Coins className="w-8 h-8 text-primary-400" />,
      name: t('common.coins'),
      value: progress?.coins ?? 0,
      color: 'primary',
    },
    {
      icon: <Gem className="w-8 h-8 text-secondary-400" />,
      name: t('common.gems'),
      value: progress?.gems ?? 0,
      color: 'secondary',
    },
    {
      icon: <Star className="w-8 h-8 text-accent-400" />,
      name: t('common.experience'),
      value: progress?.experience ?? 0,
      color: 'accent',
    },
  ];

  return (
    <div className="space-y-4">
      <CardHeader title={t('screens.treasury.resources')} />

      {resources.map((resource, index) => (
        <Card key={index} variant="elevated" padding="md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl bg-${resource.color}-500/20 flex items-center justify-center`}>
                {resource.icon}
              </div>
              <div>
                <p className="text-sm text-slate-400">{resource.name}</p>
                <p className="text-2xl font-bold text-white">{formatNumber(resource.value)}</p>
              </div>
            </div>
          </div>
        </Card>
      ))}

      <Card variant="glass" className="border-dashed border-slate-600/50">
        <div className="text-center py-6">
          <Sparkles className="w-8 h-8 mx-auto text-slate-500 mb-2" />
          <p className="text-sm text-slate-400">Бiльше ресурсiв надходить з експедицiй</p>
        </div>
      </Card>
    </div>
  );
}

function DailyBonusSection({ claimed, onClaim }: { claimed: boolean; onClaim: () => void }) {
  const { t } = useTranslation();
  const { showNotification } = useGame();

  const handleClaim = () => {
    onClaim();
    showNotification(t('notifications.dailyBonusClaimed'), 'success');
  };

  const dailyStreak = 3;
  const rewards = [
    { day: 1, coins: 100, gems: 1, claimed: true },
    { day: 2, coins: 200, gems: 2, claimed: true },
    { day: 3, coins: 300, gems: 3, claimed: false },
    { day: 4, coins: 400, gems: 5, claimed: false },
    { day: 5, coins: 500, gems: 7, claimed: false },
    { day: 6, coins: 750, gems: 10, claimed: false },
    { day: 7, coins: 1000, gems: 15, claimed: false },
  ];

  return (
    <div className="space-y-4">
      <Card variant="elevated" className="border-primary-500/20">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Gift className="w-7 h-7 text-primary-400" />
            <h2 className="text-lg font-bold text-white">{t('screens.treasury.dailyBonus')}</h2>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700/50 rounded-full mb-4">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-300">Серiя: {dailyStreak} днiв</span>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-4">
            {rewards.map(reward => (
              <div
                key={reward.day}
                className={`text-center p-1.5 rounded-lg ${
                  reward.claimed
                    ? 'bg-primary-500/20'
                    : reward.day === dailyStreak
                    ? 'bg-accent-500/20 border border-accent-500/50'
                    : 'bg-slate-700/50'
                }`}
              >
                <span className="text-xs text-slate-400">{reward.day}</span>
                {reward.claimed && <CheckCircle className="w-3 h-3 mx-auto text-primary-400" />}
              </div>
            ))}
          </div>

          <Button
            variant="primary"
            fullWidth
            disabled={claimed}
            onClick={handleClaim}
            leftIcon={claimed ? <CheckCircle className="w-5 h-5" /> : <Gift className="w-5 h-5" />}
          >
            {claimed ? t('screens.treasury.claimed') : t('screens.treasury.claimDaily')}
          </Button>
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="text-sm font-medium text-white mb-3">Нагороди за 7-й день:</h3>
        <div className="flex items-center gap-3">
          <Coins className="w-5 h-5 text-primary-400" />
          <span className="text-white font-medium">1,000</span>
          <Gem className="w-5 h-5 text-secondary-400 ml-2" />
          <span className="text-white font-medium">15</span>
        </div>
      </Card>
    </div>
  );
}

function ShopSection() {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <CardHeader title={t('screens.treasury.packages')} />

      {SHOP_PACKAGES.map(pkg => (
        <Card
          key={pkg.id}
          variant={pkg.bonus ? 'elevated' : 'default'}
          className={pkg.bonus ? 'border-primary-500/30 bg-gradient-to-r from-primary-500/5 to-transparent' : ''}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                pkg.bonus
                  ? 'bg-gradient-to-br from-primary-500/30 to-primary-600/20'
                  : 'bg-slate-700/50'
              }`}>
                {pkg.bonus ? (
                  <Crown className="w-6 h-6 text-primary-400" />
                ) : (
                  <Gift className="w-6 h-6 text-slate-400" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-white">{pkg.name}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <span className="flex items-center gap-1">
                    <Coins className="w-3 h-3 text-primary-400" />
                    {formatNumber(pkg.coins)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Gem className="w-3 h-3 text-secondary-400" />
                    {pkg.gems}
                  </span>
                </div>
              </div>
            </div>

            <Button
              size="sm"
              variant={pkg.price === 'Free' ? 'primary' : 'secondary'}
            >
              {pkg.claimed ? <CheckCircle className="w-4 h-4" /> : pkg.price}
            </Button>
          </div>

          {pkg.bonus && (
            <div className="mt-3 pt-3 border-t border-slate-700/50">
              <p className="text-xs text-primary-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Бонус: ексклюзивний герой
              </p>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}
