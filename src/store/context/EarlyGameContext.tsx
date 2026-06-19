import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  EARLY_GAME_CONFIG,
  UPGRADES,
  LEVEL_REQUIREMENTS,
  MILESTONES,
  PRESTIGE_BONUSES,
  ACADEMY_UNLOCK,
  Milestone,
} from '../../constants/earlyGame';

export interface UpgradeLevel {
  upgradeId: string;
  level: number;
}

export interface EarlyGameProgress {
  energy: number;
  maxEnergy: number;
  energyPerTap: number;
  energyRegen: number;
  passiveIncome: number;
  coins: bigint;
  level: number;
  totalTaps: bigint;
  totalCoinsEarned: bigint;
  upgrades: UpgradeLevel[];
  prestigeCount: number;
  unlockedEpochsCount: number;
  coinsMultiplier: number;
  energyMultiplier: number;
  lastUpdate: string;
}

interface EarlyGameState {
  progress: EarlyGameProgress | null;
  isLoading: boolean;
  error: string | null;
  canPrestige: boolean;
  academyUnlocked: boolean;
}

interface EarlyGameContextType extends EarlyGameState {
  tap: () => void;
  buyUpgrade: (upgradeId: string) => boolean;
  prestige: () => void;
  regenerateEnergy: () => void;
  collectPassiveIncome: () => void;
  calculateUpgradeCost: (upgradeId: string) => number;
  getUpgradeLevel: (upgradeId: string) => number;
  calculateCoinsPerTap: () => number;
  calculateNextLevelRequirement: () => number;
  checkMilestones: () => Milestone | null;
}

const EarlyGameContext = createContext<EarlyGameContextType | undefined>(undefined);

export function EarlyGameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EarlyGameState>({
    progress: null,
    isLoading: true,
    error: null,
    canPrestige: false,
    academyUnlocked: false,
  });

  const energyRegenRef = useRef<NodeJS.Timeout | null>(null);
  const passiveIncomeRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (state.progress && !state.isLoading) {
      if (energyRegenRef.current) clearInterval(energyRegenRef.current);
      if (passiveIncomeRef.current) clearInterval(passiveIncomeRef.current);

      energyRegenRef.current = setInterval(() => {
        setState(prev => {
          if (!prev.progress) return prev;
          const regenAmount = prev.progress.energyRegen || EARLY_GAME_CONFIG.ENERGY_REGEN_RATE;
          const newEnergy = Math.min(
            prev.progress.energy + regenAmount,
            prev.progress.maxEnergy
          );
          return {
            ...prev,
            progress: { ...prev.progress, energy: newEnergy },
          };
        });
      }, EARLY_GAME_CONFIG.ENERGY_REGEN_INTERVAL_MS);

      passiveIncomeRef.current = setInterval(() => {
        setState(prev => {
          if (!prev.progress || prev.progress.passiveIncome <= 0) return prev;
          const income = BigInt(prev.progress.passiveIncome);
          return {
            ...prev,
            progress: {
              ...prev.progress,
              coins: prev.progress.coins + income,
              totalCoinsEarned: prev.progress.totalCoinsEarned + income,
            },
          };
        });
      }, 1000);
    }

    return () => {
      if (energyRegenRef.current) clearInterval(energyRegenRef.current);
      if (passiveIncomeRef.current) clearInterval(passiveIncomeRef.current);
    };
  }, [state.progress?.maxEnergy, state.isLoading]);

  const tap = useCallback(() => {
    if (!state.progress || state.progress.energy < state.progress.energyPerTap) return;

    setState(prev => {
      if (!prev.progress) return prev;

      const energyUsed = prev.progress.energyPerTap;
      const coinsEarned = BigInt(Math.ceil(energyUsed * prev.progress.coinsMultiplier));
      const newTotalTaps = prev.progress.totalTaps + 1n;

      const xpGained = energyUsed;
      const currentLevelXp = LEVEL_REQUIREMENTS[prev.progress.level - 1] || 100;

      let newLevel = prev.progress.level;
      let remainingXp = xpGained;

      while (remainingXp > currentLevelXp && newLevel < EARLY_GAME_CONFIG.MAX_LEVEL) {
        remainingXp -= currentLevelXp;
        newLevel++;
      }

      const canPrestigeAt = MILESTONES.find(m => m.unlockPrestige);
      const canPrestige = canPrestigeAt ? newLevel >= canPrestigeAt.level : false;
      const academyUnlocked =
        prev.progress.prestigeCount >= ACADEMY_UNLOCK.PRESTIGE_REQUIRED
        && prev.progress.unlockedEpochsCount >= ACADEMY_UNLOCK.UNLOCKED_EPOCHS_REQUIRED;

      return {
        ...prev,
        progress: {
          ...prev.progress,
          energy: Math.max(0, prev.progress.energy - energyUsed),
          coins: prev.progress.coins + coinsEarned,
          totalCoinsEarned: prev.progress.totalCoinsEarned + coinsEarned,
          totalTaps: newTotalTaps,
          level: newLevel,
        },
        canPrestige,
        academyUnlocked,
      };
    });
  }, [state.progress]);

  const getUpgradeLevel = useCallback((upgradeId: string): number => {
    if (!state.progress) return 0;
    const upgrade = state.progress.upgrades.find(u => u.upgradeId === upgradeId);
    return upgrade?.level || 0;
  }, [state.progress]);

  const calculateUpgradeCost = useCallback((upgradeId: string): number => {
    const upgradeConfig = UPGRADES.find(u => u.id === upgradeId);
    if (!upgradeConfig) return Infinity;

    const currentLevel = getUpgradeLevel(upgradeId);
    if (currentLevel >= upgradeConfig.maxLevel) return Infinity;

    return Math.floor(
      upgradeConfig.baseCost * Math.pow(upgradeConfig.costMultiplier, currentLevel)
    );
  }, [getUpgradeLevel]);

  const buyUpgrade = useCallback((upgradeId: string): boolean => {
    if (!state.progress) return false;

    const upgradeConfig = UPGRADES.find(u => u.id === upgradeId);
    if (!upgradeConfig) return false;

    const cost = calculateUpgradeCost(upgradeId);
    if (state.progress.coins < BigInt(cost)) return false;

    const currentLevel = getUpgradeLevel(upgradeId);
    if (currentLevel >= upgradeConfig.maxLevel) return false;

    setState(prev => {
      if (!prev.progress) return prev;

      const newUpgrades = [...prev.progress.upgrades];
      const existingIndex = newUpgrades.findIndex(u => u.upgradeId === upgradeId);

      if (existingIndex >= 0) {
        newUpgrades[existingIndex] = { upgradeId, level: currentLevel + 1 };
      } else {
        newUpgrades.push({ upgradeId, level: 1 });
      }

      let newMaxEnergy = prev.progress.maxEnergy;
      let newEnergyPerTap = prev.progress.energyPerTap;
      let newPassiveIncome = prev.progress.passiveIncome;
      let newEnergyRegen = prev.progress.energyRegen;

      if (upgradeConfig.effect.maxEnergy) {
        newMaxEnergy += upgradeConfig.effect.maxEnergy;
      }
      if (upgradeConfig.effect.energyPerTap) {
        newEnergyPerTap += upgradeConfig.effect.energyPerTap;
      }
      if (upgradeConfig.effect.passiveIncome) {
        newPassiveIncome += upgradeConfig.effect.passiveIncome;
      }
      if (upgradeConfig.effect.energyRegen) {
        newEnergyRegen += upgradeConfig.effect.energyRegen;
      }

      return {
        ...prev,
        progress: {
          ...prev.progress,
          coins: prev.progress.coins - BigInt(cost),
          maxEnergy: newMaxEnergy,
          energyPerTap: newEnergyPerTap,
          passiveIncome: newPassiveIncome,
          energyRegen: newEnergyRegen,
          upgrades: newUpgrades,
        },
      };
    });

    return true;
  }, [state.progress, calculateUpgradeCost, getUpgradeLevel]);

  const prestige = useCallback(() => {
    if (!state.progress || !state.canPrestige) return;

    const nextPrestigeCount = state.progress.prestigeCount + 1;
    const prestigeBonus = PRESTIGE_BONUSES.find(b => b.prestige === nextPrestigeCount);

    setState(prev => {
      if (!prev.progress) return prev;

      return {
        ...prev,
        progress: {
          ...prev.progress,
          energy: Math.floor(prev.progress.energy * (prestigeBonus?.energyMultiplier || 1.1)),
          energyPerTap: Math.max(1, Math.floor(prev.progress.energyPerTap * (prestigeBonus?.energyMultiplier || 1.1))),
          coinsMultiplier: prestigeBonus?.coinsMultiplier || prev.progress.coinsMultiplier,
          energyMultiplier: prestigeBonus?.energyMultiplier || prev.progress.energyMultiplier,
          level: 1,
          prestigeCount: nextPrestigeCount,
          upgrades: [],
          energyRegen: EARLY_GAME_CONFIG.ENERGY_REGEN_RATE,
        },
        academyUnlocked:
          nextPrestigeCount >= ACADEMY_UNLOCK.PRESTIGE_REQUIRED
          && prev.progress.unlockedEpochsCount >= ACADEMY_UNLOCK.UNLOCKED_EPOCHS_REQUIRED,
        canPrestige: false,
      };
    });
  }, [state.progress, state.canPrestige]);

  const regenerateEnergy = useCallback(() => {
    setState(prev => {
      if (!prev.progress) return prev;
      const newEnergy = Math.min(
        prev.progress.energy + EARLY_GAME_CONFIG.ENERGY_REGEN_RATE,
        prev.progress.maxEnergy
      );
      return {
        ...prev,
        progress: { ...prev.progress, energy: newEnergy },
      };
    });
  }, []);

  const collectPassiveIncome = useCallback(() => {
    if (!state.progress || state.progress.passiveIncome <= 0) return;

    setState(prev => {
      if (!prev.progress) return prev;
      const income = BigInt(prev.progress.passiveIncome);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          coins: prev.progress.coins + income,
          totalCoinsEarned: prev.progress.totalCoinsEarned + income,
        },
      };
    });
  }, [state.progress]);

  const calculateCoinsPerTap = useCallback((): number => {
    if (!state.progress) return 1;
    return Math.ceil(state.progress.energyPerTap * state.progress.coinsMultiplier);
  }, [state.progress]);

  const calculateNextLevelRequirement = useCallback((): number => {
    if (!state.progress) return LEVEL_REQUIREMENTS[0];
    return LEVEL_REQUIREMENTS[state.progress.level] || LEVEL_REQUIREMENTS[LEVEL_REQUIREMENTS.length - 1];
  }, [state.progress]);

  const checkMilestones = useCallback(() => {
    if (!state.progress) return null;
    return MILESTONES.find(m => m.level === state.progress?.level) || null;
  }, [state.progress]);

  useEffect(() => {
    const initProgress: EarlyGameProgress = {
      energy: EARLY_GAME_CONFIG.INITIAL_ENERGY,
      maxEnergy: EARLY_GAME_CONFIG.INITIAL_MAX_ENERGY,
      energyPerTap: EARLY_GAME_CONFIG.INITIAL_ENERGY_PER_TAP,
      energyRegen: EARLY_GAME_CONFIG.ENERGY_REGEN_RATE,
      passiveIncome: EARLY_GAME_CONFIG.INITIAL_PASSIVE_INCOME,
      coins: 0n,
      level: 1,
      totalTaps: 0n,
      totalCoinsEarned: 0n,
      upgrades: [],
      prestigeCount: 0,
      unlockedEpochsCount: 1,
      coinsMultiplier: 1.0,
      energyMultiplier: 1.0,
      lastUpdate: new Date().toISOString(),
    };

    setState({
      progress: initProgress,
      isLoading: false,
      error: null,
      canPrestige: false,
      academyUnlocked: false,
    });
  }, []);

  return (
    <EarlyGameContext.Provider
      value={{
        ...state,
        tap,
        buyUpgrade,
        prestige,
        regenerateEnergy,
        collectPassiveIncome,
        calculateUpgradeCost,
        getUpgradeLevel,
        calculateCoinsPerTap,
        calculateNextLevelRequirement,
        checkMilestones,
      }}
    >
      {children}
    </EarlyGameContext.Provider>
  );
}

export function useEarlyGame() {
  const context = useContext(EarlyGameContext);
  if (context === undefined) {
    throw new Error('useEarlyGame must be used within an EarlyGameProvider');
  }
  return context;
}
