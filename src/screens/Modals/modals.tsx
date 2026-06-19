import { Star, Coins, Gem, Sparkles } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useGame } from '../../store/context/GameContext';
import { Modal } from '../../ui/components/Modal';
import { Button } from '../../ui/components/Button';
import { Badge } from '../../ui/components/Badge';

export function LevelUpModal() {
  const { t } = useTranslation();
  const { currentModal, modalData, closeModal } = useGame();

  if (currentModal !== 'levelUp') return null;

  const level = modalData?.level ?? 1;
  const rewards = modalData?.rewards ?? { coins: 100, gems: 5 };

  return (
    <Modal isOpen={true} onClose={closeModal} size="md">
      <div className="text-center py-4">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-glow-primary animate-scale-in">
          <Star className="w-10 h-10 text-white" />
        </div>

        <h2 className="text-2xl font-bold text-white mb-2">{t('modals.levelUp.title')}</h2>
        <p className="text-slate-300 mb-4">{t('modals.levelUp.description')} {level}</p>

        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="flex items-center gap-2 px-4 py-2 bg-primary-500/20 rounded-xl">
            <Coins className="w-5 h-5 text-primary-400" />
            <span className="text-lg font-bold text-white">{rewards.coins}</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-secondary-500/20 rounded-xl">
            <Gem className="w-5 h-5 text-secondary-400" />
            <span className="text-lg font-bold text-white">{rewards.gems}</span>
          </div>
        </div>

        <Button variant="primary" fullWidth onClick={closeModal}>
          {t('modals.levelUp.claim')}
        </Button>
      </div>
    </Modal>
  );
}

export function ArtifactObtainedModal() {
  const { t } = useTranslation();
  const { currentModal, closeModal } = useGame();

  if (currentModal !== 'artifactObtained') return null;

  return (
    <Modal isOpen={true} onClose={closeModal} size="md">
      <div className="text-center py-4">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center shadow-glow-accent animate-scale-in">
          <span className="text-4xl">🏺</span>
        </div>

        <Badge variant="legendary" className="mb-3">Legendary</Badge>

        <h2 className="text-2xl font-bold text-white mb-2">{t('modals.artifactObtained.title')}</h2>
        <p className="text-slate-300 mb-6">{t('modals.artifactObtained.description')}</p>

        <Button variant="primary" fullWidth onClick={closeModal}>
          {t('common.confirm')}
        </Button>
      </div>
    </Modal>
  );
}

export function HeroUnlockedModal() {
  const { t } = useTranslation();
  const { currentModal, closeModal } = useGame();

  if (currentModal !== 'heroUnlocked') return null;

  return (
    <Modal isOpen={true} onClose={closeModal} size="md">
      <div className="text-center py-4">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-secondary-400 to-secondary-600 flex items-center justify-center shadow-glow-secondary animate-scale-in">
          <span className="text-4xl">⚔️</span>
        </div>

        <h2 className="text-2xl font-bold text-white mb-2">{t('modals.heroUnlocked.title')}</h2>
        <p className="text-slate-300 mb-6">{t('modals.heroUnlocked.description')}</p>

        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={closeModal}>
            {t('common.close')}
          </Button>
          <Button variant="primary" fullWidth onClick={closeModal}>
            {t('modals.heroUnlocked.viewHero')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function PrestigeModal() {
  const { t } = useTranslation();
  const { currentModal, closeModal } = useGame();

  if (currentModal !== 'prestige') return null;

  return (
    <Modal isOpen={true} onClose={closeModal} size="md" title={t('modals.prestige.title')}>
      <div className="py-2">
        <p className="text-slate-300 mb-4">{t('modals.prestige.description')}</p>

        <div className="bg-slate-700/50 rounded-xl p-4 mb-4">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-400" />
            {t('modals.prestige.bonuses')}
          </h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
              +10% до всіх нагород
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
              +1 слот героїв
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400" />
              Розблокування нових експедицій
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-400 mb-4">{t('modals.prestige.warning')}</p>

        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={closeModal}>
            {t('common.cancel')}
          </Button>
          <Button variant="primary" fullWidth onClick={closeModal}>
            {t('modals.prestige.confirm')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
