import { useState } from 'react';
import { Star, Award, Lock, CheckCircle, Package } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useUser } from '../../store/context/UserContext';
import { Card } from '../../ui/components/Card';
import { Badge } from '../../ui/components/Badge';
import { Header } from '../../ui/components/Header';
import { ProgressBar } from '../../ui/components/ProgressBar';
import { ARTIFACT_TEMPLATES, REPUTATION_TIERS } from '../../constants/gameData';

type MuseumTab = 'collection' | 'exhibits';

const EXHIBITS = [
  { id: 'tryplillan', name: 'Трипiльська культура', required: 5, unlocked: false, earned: 2 },
  { id: 'scythian', name: 'Скифська доба', required: 10, unlocked: false, earned: 3 },
  { id: 'kyivan', name: 'Київська Русь', required: 15, unlocked: false, earned: 1 },
  { id: 'cossack', name: 'Козацтво', required: 20, unlocked: false, earned: 4 },
];

export function MuseumScreen() {
  const { t } = useTranslation();
  const { progress, museum, artifacts } = useUser();
  const [activeTab, setActiveTab] = useState<MuseumTab>('collection');

  const reputation = museum?.reputation_points ?? 0;
  const currentTier = getCurrentTier(reputation);
  const nextTier = getNextTier(reputation);

  return (
    <div className="min-h-screen pb-24">
      <Header coins={progress?.coins ?? 0} gems={progress?.gems ?? 0} />

      <div className="px-4 py-6 max-w-lg mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gradient mb-1">{t('screens.museum.title')}</h1>
          <p className="text-slate-400 text-sm">{t('screens.museum.subtitle')}</p>
        </div>

        <Card variant="elevated" className="mb-6 border-primary-500/20">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Award className="w-6 h-6 text-primary-400" />
              <h3 className="text-lg font-bold text-white">{t('screens.museum.reputation')}</h3>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/20 rounded-full mb-3">
              <Star className="w-5 h-5 text-primary-400" />
              <span className="text-2xl font-bold text-white">{reputation}</span>
            </div>

            <Badge variant={currentTier as 'common' | 'rare' | 'epic' | 'legendary'} size="md">
              {t(`screens.museum.tier.${currentTier}`)}
            </Badge>

            {nextTier && (
              <>
                <div className="mt-4">
                  <p className="text-sm text-slate-400 mb-1">
                    {t('screens.museum.nextTier')}: {t(`screens.museum.tier.${nextTier.name}`)}
                  </p>
                  <ProgressBar value={reputation} max={nextTier.threshold} />
                </div>
              </>
            )}
          </div>
        </Card>

        <div className="flex gap-2 mb-4">
          <TabButton
            label={t('screens.museum.collection')}
            active={activeTab === 'collection'}
            onClick={() => setActiveTab('collection')}
          />
          <TabButton
            label={t('screens.museum.exhibits')}
            active={activeTab === 'exhibits'}
            onClick={() => setActiveTab('exhibits')}
          />
        </div>

        {activeTab === 'collection' && <CollectionSection artifacts={artifacts} />}
        {activeTab === 'exhibits' && <ExhibitsSection />}
      </div>
    </div>
  );
}

function TabButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
        active
          ? 'bg-primary-500/20 text-primary-400 border border-primary-500/50'
          : 'bg-slate-700/50 text-slate-400 border border-slate-600/30'
      }`}
    >
      {label}
    </button>
  );
}

function CollectionSection({ artifacts }: { artifacts: { artifact_template_id: string; rarity: string; is_donated: boolean }[] }) {
  const { t } = useTranslation();

  const ownedArtifacts = artifacts.filter(a => !a.is_donated);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-slate-400 mb-2">
        <span>{t('screens.museum.artifactsDonated')}: {artifacts.filter(a => a.is_donated).length}</span>
        <span>{t('screens.museum.exhibitsUnlocked')}: {EXHIBITS.filter(e => e.unlocked).length}</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {ownedArtifacts.length > 0 ? ownedArtifacts.map((artifact, index) => {
          const template = ARTIFACT_TEMPLATES.find(a => a.id === artifact.artifact_template_id);
          if (!template) return null;

          return (
            <Card key={index} padding="sm" className="text-center">
              <div className="w-full h-16 bg-gradient-to-br from-slate-700 to-slate-800 rounded-lg mb-2 flex items-center justify-center">
                <Package className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-xs text-white font-medium truncate">
                {t(template.nameKey)}
              </p>
              <Badge variant={artifact.rarity as 'common' | 'rare' | 'epic' | 'legendary'} size="sm" className="mt-1">
                {artifact.rarity}
              </Badge>
            </Card>
          );
        }) : (
          <Card variant="glass" className="col-span-3 flex flex-col items-center justify-center py-10">
            <Package className="w-10 h-10 text-slate-500 mb-2" />
            <p className="text-slate-400">Немає артефактiв</p>
            <p className="text-sm text-slate-500">Відкрийте їх в експедиціях</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function ExhibitsSection() {
  return (
    <div className="space-y-3">
      {EXHIBITS.map(exhibit => (
        <Card
          key={exhibit.id}
          variant={exhibit.unlocked ? 'elevated' : 'default'}
          className={exhibit.unlocked ? 'border-primary-500/30' : ''}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                exhibit.unlocked
                  ? 'bg-gradient-to-br from-primary-500/30 to-primary-600/20'
                  : 'bg-slate-700/50'
              }`}>
                {exhibit.unlocked ? (
                  <CheckCircle className="w-6 h-6 text-primary-400" />
                ) : (
                  <Lock className="w-6 h-6 text-slate-500" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-white">{exhibit.name}</h3>
                <p className="text-sm text-slate-400">
                  {exhibit.unlocked ? (
                    <span className="text-primary-400">Розблоковано</span>
                  ) : (
                    `${exhibit.earned}/${exhibit.required} артефактiв`
                  )}
                </p>
              </div>
            </div>

            <div className="text-right">
              <Badge variant={exhibit.unlocked ? 'legendary' : 'default'} size="sm">
                {exhibit.unlocked ? 'Активно' : `${exhibit.earned}/${exhibit.required}`}
              </Badge>
            </div>
          </div>

          {!exhibit.unlocked && (
            <div className="mt-3">
              <ProgressBar value={exhibit.earned} max={exhibit.required} />
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

function getCurrentTier(reputation: number): string {
  const tiers = Object.entries(REPUTATION_TIERS);
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (reputation >= tiers[i][1].threshold) {
      return tiers[i][0];
    }
  }
  return 'novice';
}

function getNextTier(reputation: number): { name: string; threshold: number } | null {
  const tiers = Object.entries(REPUTATION_TIERS);
  for (let i = 0; i < tiers.length; i++) {
    if (reputation < tiers[i][1].threshold) {
      return { name: tiers[i][0], threshold: tiers[i][1].threshold };
    }
  }
  return null;
}
