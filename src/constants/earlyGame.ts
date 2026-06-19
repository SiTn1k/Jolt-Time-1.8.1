// Early-game (Jolt-Time) tuning constants.
// The Academy Timeline (Phase 2) is gated behind prestige_level >= 2 AND currentEpoch >= 8.

export const EARLY_GAME_CONFIG = {
  INITIAL_ENERGY: 1000,
  INITIAL_MAX_ENERGY: 1000,
  INITIAL_ENERGY_PER_TAP: 1,
  ENERGY_REGEN_RATE: 1,
  ENERGY_REGEN_INTERVAL_MS: 1000,
  INITIAL_PASSIVE_INCOME: 0,
  MAX_LEVEL: 100,
} as const;

export interface UpgradeEffect {
  maxEnergy?: number;
  energyPerTap?: number;
  passiveIncome?: number;
  energyRegen?: number;
}

export interface UpgradeConfig {
  id: string;
  nameKey: string;
  descriptionKey: string;
  baseCost: number;
  costMultiplier: number;
  maxLevel: number;
  effect: UpgradeEffect;
}

export const UPGRADES: UpgradeConfig[] = [
  {
    id: 'energy_cap_1',
    nameKey: 'earlyGame.upgrades.energyCap1',
    descriptionKey: 'earlyGame.upgrades.energyCap1Desc',
    baseCost: 100,
    costMultiplier: 1.5,
    maxLevel: 50,
    effect: { maxEnergy: 100 },
  },
  {
    id: 'tap_power_1',
    nameKey: 'earlyGame.upgrades.tapPower1',
    descriptionKey: 'earlyGame.upgrades.tapPower1Desc',
    baseCost: 150,
    costMultiplier: 1.6,
    maxLevel: 50,
    effect: { energyPerTap: 1 },
  },
  {
    id: 'passive_income_1',
    nameKey: 'earlyGame.upgrades.passiveIncome1',
    descriptionKey: 'earlyGame.upgrades.passiveIncome1Desc',
    baseCost: 500,
    costMultiplier: 1.8,
    maxLevel: 30,
    effect: { passiveIncome: 1 },
  },
  {
    id: 'energy_regen_1',
    nameKey: 'earlyGame.upgrades.energyRegen1',
    descriptionKey: 'earlyGame.upgrades.energyRegen1Desc',
    baseCost: 250,
    costMultiplier: 1.7,
    maxLevel: 20,
    effect: { energyRegen: 1 },
  },
];

// XP required to advance FROM level N to N+1 (1-indexed by current level - 1).
export const LEVEL_REQUIREMENTS: number[] = [
  100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000,
  5000, 6200, 7600, 9200, 11000, 13000, 15200, 17600, 20200, 23000,
  26000, 29200, 32600, 36200, 40000, 44000, 48200, 52600, 57200, 62000,
];

export interface Milestone {
  level: number;
  title: string;
  reward: { coins: number };
  unlockPrestige?: boolean;
}

export const MILESTONES: Milestone[] = [
  { level: 10, title: 'Початкiвець', reward: { coins: 500 } },
  { level: 25, title: 'Дослiдник', reward: { coins: 2500 } },
  { level: 50, title: 'Майстер', reward: { coins: 10000 }, unlockPrestige: true },
  { level: 75, title: 'Легенда', reward: { coins: 50000 } },
];

export interface PrestigeBonus {
  prestige: number;
  coinsMultiplier: number;
  energyMultiplier: number;
}

export const PRESTIGE_BONUSES: PrestigeBonus[] = [
  { prestige: 1, coinsMultiplier: 1.5, energyMultiplier: 1.2 },
  { prestige: 2, coinsMultiplier: 2.0, energyMultiplier: 1.5 },
  { prestige: 3, coinsMultiplier: 3.0, energyMultiplier: 2.0 },
  { prestige: 4, coinsMultiplier: 4.5, energyMultiplier: 2.5 },
  { prestige: 5, coinsMultiplier: 6.0, energyMultiplier: 3.0 },
];

// Academy unlocks: prestige_level >= 2 AND at least 8 unlocked epochs.
export const ACADEMY_UNLOCK = {
  PRESTIGE_REQUIRED: 2,
  UNLOCKED_EPOCHS_REQUIRED: 8,
} as const;
