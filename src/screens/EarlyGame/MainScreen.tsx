import { useState, useRef, type MouseEvent, type TouchEvent } from 'react';
import { Zap, TrendingUp, Flame, Star, Sparkles } from 'lucide-react';
import { useEarlyGame } from '../../store/context/EarlyGameContext';
import { useGame } from '../../store/context/GameContext';
import { Card } from '../../ui/components/Card';
import { Button } from '../../ui/components/Button';
import { Badge } from '../../ui/components/Badge';
import { ProgressBar } from '../../ui/components/ProgressBar';

interface FloatingNumber {
  id: number;
  value: number;
  x: number;
  y: number;
}

export function MainScreen() {
  const {
    progress,
    tap,
    canPrestige,
    academyUnlocked,
    calculateCoinsPerTap,
  } = useEarlyGame();
  const { openModal, navigateTo } = useGame();
  const [floatingNumbers, setFloatingNumbers] = useState<FloatingNumber[]>([]);
  const tapAreaRef = useRef<HTMLDivElement>(null);
  const idCounter = useRef(0);

  if (!progress) return null;

  const handleTap = (e: MouseEvent | TouchEvent) => {
    tap();

    const rect = tapAreaRef.current?.getBoundingClientRect();
    if (!rect) return;

    let clientX: number, clientY: number;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const newNumber: FloatingNumber = {
      id: idCounter.current++,
      value: calculateCoinsPerTap(),
      x,
      y,
    };

    setFloatingNumbers(prev => [...prev, newNumber]);
    setTimeout(() => {
      setFloatingNumbers(prev => prev.filter(n => n.id !== newNumber.id));
    }, 1000);
  };

  return (
    <div className="min-h-screen pb-24 flex flex-col">
      <div className="px-4 py-6 max-w-lg mx-auto w-full flex-1 flex flex-col">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold text-gradient mb-1">Jolt Time</h1>
          <p className="text-slate-400 text-sm">Тапай, щоб здобувати енергiю</p>
        </div>

        <div className="flex justify-center gap-4 mb-6">
          <div className="flex items-center gap-2 bg-slate-800/80 px-4 py-2 rounded-full border border-slate-600/50">
            <Star className="w-5 h-5 text-primary-400" />
            <span className="text-lg font-bold text-white">{progress.level}</span>
          </div>
          {progress.prestigeCount > 0 && (
            <Badge variant="legendary" size="md">
              x{progress.prestigeCount}
            </Badge>
          )}
        </div>

        <Card variant="elevated" className="mb-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Zap className="w-8 h-8 text-primary-400" />
            <span className="text-4xl font-bold text-white">
              {formatBigInt(progress.coins)}
            </span>
          </div>
          <p className="text-sm text-slate-400">Монет зароблено</p>
        </Card>

        <div className="flex-1 flex flex-col items-center justify-center my-6">
          <div
            ref={tapAreaRef}
            onClick={handleTap}
            onTouchStart={handleTap}
            className="relative w-64 h-64 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 cursor-pointer select-none
                       shadow-glow-primary active:scale-95 transition-transform duration-100
                       flex items-center justify-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
            <Zap className="w-24 h-24 text-white drop-shadow-lg" />
            {floatingNumbers.map(num => (
              <div
                key={num.id}
                className="absolute pointer-events-none animate-float-up text-2xl font-bold text-primary-200"
                style={{
                  left: num.x,
                  top: num.y,
                }}
              >
                +{num.value}
              </div>
            ))}
          </div>

          <div className="mt-4 text-center">
            <p className="text-lg font-semibold text-white">{progress.energyPerTap} за тап</p>
            <p className="text-sm text-slate-400">Всього тапiв: {formatBigInt(progress.totalTaps)}</p>
          </div>
        </div>

        <Card className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-400" />
              <span className="text-white font-medium">Енергiя</span>
            </div>
            <span className="text-slate-300">
              {progress.energy.toLocaleString()} / {progress.maxEnergy.toLocaleString()}
            </span>
          </div>
          <ProgressBar value={progress.energy} max={progress.maxEnergy} />
        </Card>

        {progress.passiveIncome > 0 && (
          <Card variant="glass" className="mb-4 border-accent-500/30">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-accent-400" />
              <div>
                <p className="text-white font-medium">Пасивний дохiд</p>
                <p className="text-sm text-accent-300">+{progress.passiveIncome}/сек</p>
              </div>
            </div>
          </Card>
        )}

        {canPrestige && (
          <Button
            variant="primary"
            fullWidth
            leftIcon={<Sparkles className="w-5 h-5" />}
            onClick={() => openModal('transition')}
          >
            {academyUnlocked ? 'Вiдкрити Академiю' : 'Перевтiлитися'}
          </Button>
        )}

        <div className="mt-4 flex gap-2">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => navigateTo('heroes')}
          >
            Покращення
          </Button>
          <Button
            variant="ghost"
            fullWidth
            onClick={() => navigateTo('museum')}
          >
            Рейтинг
          </Button>
        </div>
      </div>
    </div>
  );
}

function formatBigInt(value: bigint): string {
  const num = Number(value);
  if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toLocaleString();
}
