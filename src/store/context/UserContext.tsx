import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { supabase } from '../../services/supabase/client';
import { useTranslation } from '../../hooks/useTranslation';

export interface User {
  id: string;
  telegram_id: number | null;
  username: string | null;
  language: string;
  is_returning_player: boolean;
}

export interface AcademyProgress {
  level: number;
  experience: number;
  prestige: number;
  prestige_count: number;
  coins: number;
  gems: number;
}

export interface MuseumReputation {
  reputation_points: number;
  tier: string;
  exhibits_unlocked: string[];
}

export interface ExpeditionProgress {
  current_expedition_id: string | null;
  progress_percentage: number;
  completion_count: number;
  assigned_heroes: string[];
  started_at: string | null;
  ends_at: string | null;
}

export interface Hero {
  id: string;
  hero_template_id: string;
  level: number;
  experience: number;
  rarity: string;
  assigned_to_expedition: boolean;
}

export interface Artifact {
  id: string;
  artifact_template_id: string;
  rarity: string;
  equipped_to_hero_id: string | null;
  is_donated: boolean;
}

interface UserState {
  user: User | null;
  progress: AcademyProgress | null;
  museum: MuseumReputation | null;
  expedition: ExpeditionProgress | null;
  heroes: Hero[];
  artifacts: Artifact[];
  isLoading: boolean;
  error: string | null;
}

interface UserContextType extends UserState {
  initializeUser: () => Promise<void>;
  updateProgress: (updates: Partial<AcademyProgress>) => Promise<void>;
  addExperience: (amount: number) => Promise<void>;
  addCoins: (amount: number) => Promise<void>;
  addGems: (amount: number) => Promise<void>;
  spendCoins: (amount: number) => Promise<boolean>;
  spendGems: (amount: number) => Promise<boolean>;
  refreshHeroes: () => Promise<void>;
  refreshArtifacts: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const { language } = useTranslation();
  const [state, setState] = useState<UserState>({
    user: null,
    progress: null,
    museum: null,
    expedition: null,
    heroes: [],
    artifacts: [],
    isLoading: true,
    error: null,
  });

  const initializeUser = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const { data: { user: authUser } } = await supabase.auth.getUser();
      let userId = authUser?.id;

      if (!userId) {
        const demoUserId = crypto.randomUUID();

        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            id: demoUserId,
            language: language,
          })
          .select()
          .single();

        if (createError) throw createError;
        userId = newUser.id;
      }

      const { data: user } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      const { data: progress } = await supabase
        .from('academy_progression')
        .select('*')
        .eq('user_id', userId)
        .single();

      const { data: museum } = await supabase
        .from('museum_reputation')
        .select('*')
        .eq('user_id', userId)
        .single();

      const { data: expedition } = await supabase
        .from('expedition_progress')
        .select('*')
        .eq('user_id', userId)
        .single();

      const { data: heroes } = await supabase
        .from('heroes')
        .select('*')
        .eq('user_id', userId);

      const { data: artifacts } = await supabase
        .from('artifacts')
        .select('*')
        .eq('user_id', userId);

      setState({
        user: user || null,
        progress: progress || null,
        museum: museum || null,
        expedition: expedition || null,
        heroes: heroes || [],
        artifacts: artifacts || [],
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to initialize user',
      }));
    }
  }, [language]);

  const updateProgress = useCallback(async (updates: Partial<AcademyProgress>) => {
    if (!state.user || !state.progress) return;

    const { error } = await supabase
      .from('academy_progression')
      .update(updates)
      .eq('user_id', state.user.id);

    if (!error) {
      setState(prev => ({
        ...prev,
        progress: prev.progress ? { ...prev.progress, ...updates } : null,
      }));
    }
  }, [state.user, state.progress]);

  const addExperience = useCallback(async (amount: number) => {
    if (!state.progress) return;
    const newExp = state.progress.experience + amount;
    await updateProgress({ experience: newExp });
  }, [state.progress, updateProgress]);

  const addCoins = useCallback(async (amount: number) => {
    if (!state.progress) return;
    const newCoins = state.progress.coins + amount;
    await updateProgress({ coins: newCoins });
  }, [state.progress, updateProgress]);

  const addGems = useCallback(async (amount: number) => {
    if (!state.progress) return;
    const newGems = state.progress.gems + amount;
    await updateProgress({ gems: newGems });
  }, [state.progress, updateProgress]);

  const spendCoins = useCallback(async (amount: number): Promise<boolean> => {
    if (!state.progress || state.progress.coins < amount) return false;
    const newCoins = state.progress.coins - amount;
    await updateProgress({ coins: newCoins });
    return true;
  }, [state.progress, updateProgress]);

  const spendGems = useCallback(async (amount: number): Promise<boolean> => {
    if (!state.progress || state.progress.gems < amount) return false;
    const newGems = state.progress.gems - amount;
    await updateProgress({ gems: newGems });
    return true;
  }, [state.progress, updateProgress]);

  const refreshHeroes = useCallback(async () => {
    if (!state.user) return;
    const { data: heroes } = await supabase
      .from('heroes')
      .select('*')
      .eq('user_id', state.user.id);
    setState(prev => ({ ...prev, heroes: heroes || [] }));
  }, [state.user]);

  const refreshArtifacts = useCallback(async () => {
    if (!state.user) return;
    const { data: artifacts } = await supabase
      .from('artifacts')
      .select('*')
      .eq('user_id', state.user.id);
    setState(prev => ({ ...prev, artifacts: artifacts || [] }));
  }, [state.user]);

  useEffect(() => {
    initializeUser();
  }, [initializeUser]);

  return (
    <UserContext.Provider
      value={{
        ...state,
        initializeUser,
        updateProgress,
        addExperience,
        addCoins,
        addGems,
        spendCoins,
        spendGems,
        refreshHeroes,
        refreshArtifacts,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
