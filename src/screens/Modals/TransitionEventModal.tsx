import React from 'react';
import { Sparkles, Compass, Users, Building2, Star } from 'lucide-react';
import { Button } from '../../ui/components/Button';

interface TransitionEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnterAcademy: () => void;
}

export function TransitionEventModal({ isOpen, onClose, onEnterAcademy }: TransitionEventModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900/50">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
      </div>

      <div className="relative min-h-screen flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md text-center animate-slide-up">
          <div className="mb-6">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.6)] animate-float">
              <Star className="w-12 h-12 text-white" />
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/20 rounded-full border border-amber-500/30 mb-4">
              <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
              <span className="text-amber-300 font-medium">Друге перевтiлення завершено</span>
            </div>

            <h1 className="text-3xl font-bold text-white mb-3">
              Академiя Часу Вiдкрита
            </h1>

            <p className="text-slate-300 leading-relaxed">
              Вашi дослiдження змiнили саму тканину часу. Тепер ви можете дослiджувати iсторiю України через Академiю Часу.
            </p>
          </div>

          <div className="mb-8">
            <h2 className="text-lg font-semibold text-white mb-4">Новi можливостi</h2>

            <div className="space-y-3">
              <FeatureCard
                icon={<Star className="w-6 h-6 text-amber-400" />}
                title="Академiя Часу - нова система прогресу"
              />
              <FeatureCard
                icon={<Compass className="w-6 h-6 text-blue-400" />}
                title="Розширенi експедицiї крiзь час"
              />
              <FeatureCard
                icon={<Users className="w-6 h-6 text-purple-400" />}
                title="Герої рiзних епох"
              />
              <FeatureCard
                icon={<Building2 className="w-6 h-6 text-emerald-400" />}
                title="Музей iсторичних артефактiв"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={onClose}>
              Продовжити гру
            </Button>
            <Button variant="primary" fullWidth onClick={onEnterAcademy}>
              Вiдкрити Академiю
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-slate-800/60 backdrop-blur-sm rounded-xl border border-slate-700/50">
      <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center">
        {icon}
      </div>
      <p className="text-white text-left">{title}</p>
    </div>
  );
}
