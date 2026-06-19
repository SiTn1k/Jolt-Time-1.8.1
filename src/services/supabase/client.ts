import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Typed subset of the live database schema used by the app.
// The real Jolt-Time `game_progress` table carries prestige, epoch, energy,
// generators, and artifacts; Academy data lives in separate telegram_id-keyed tables.
export type Database = {
  public: {
    Tables: {
      // Core Jolt-Time game state (telegram_id keyed).
      game_progress: {
        Row: {
          telegram_id: number | null;
          level: number;
          academy_unlocked: boolean;
          prestige_level: number;
          prestige_points: number;
          epoch_id: string;
          unlocked_epochs: string[];
          energy: number;
          max_energy: number;
          tap_power: number;
          passive_xp_per_second: number;
          currency: number;
          last_saved_at: string;
          created_at: string;
        };
        Insert: {
          telegram_id?: number | null;
          level?: number;
          academy_unlocked?: boolean;
          prestige_level?: number;
          prestige_points?: number;
          epoch_id?: string;
          unlocked_epochs?: string[];
          energy?: number;
          max_energy?: number;
          tap_power?: number;
          passive_xp_per_second?: number;
          currency?: number;
        };
        Update: {
          level?: number;
          academy_unlocked?: boolean;
          prestige_level?: number;
          prestige_points?: number;
          epoch_id?: string;
          unlocked_epochs?: string[];
          energy?: number;
          max_energy?: number;
          tap_power?: number;
          passive_xp_per_second?: number;
          currency?: number;
          last_saved_at?: string;
        };
      };
      // Academy Late-Game Expansion tables (all telegram_id keyed).
      academy_progress: {
        Row: {
          id: string;
          telegram_id: number;
          level: number;
          experience: number;
          academy_prestige: number;
          museum_reputation: number;
          last_level_up_at: string;
          updated_at: string;
        };
        Insert: {
          telegram_id: number;
          level?: number;
          experience?: number;
          academy_prestige?: number;
          museum_reputation?: number;
        };
        Update: {
          level?: number;
          experience?: number;
          academy_prestige?: number;
          museum_reputation?: number;
          updated_at?: string;
        };
      };
      academy_heroes: {
        Row: {
          id: string;
          telegram_id: number;
          hero_template_id: string;
          level: number;
          experience: number;
          rarity: string;
          assigned_expedition_id: string | null;
          equipped_artifact_id: string | null;
          created_at: string;
        };
        Insert: {
          telegram_id: number;
          hero_template_id: string;
          level?: number;
          experience?: number;
          rarity?: string;
          assigned_expedition_id?: string | null;
          equipped_artifact_id?: string | null;
        };
        Update: {
          level?: number;
          experience?: number;
          rarity?: string;
          assigned_expedition_id?: string | null;
          equipped_artifact_id?: string | null;
        };
      };
      academy_expeditions: {
        Row: {
          id: string;
          telegram_id: number;
          expedition_template_id: string;
          status: string;
          assigned_hero_ids: string[];
          started_at: string;
          ends_at: string;
          completed_at: string | null;
          rewards_claimed: boolean;
          created_at: string;
        };
        Insert: {
          telegram_id: number;
          expedition_template_id: string;
          status?: string;
          assigned_hero_ids?: string[];
          started_at?: string;
          ends_at: string;
          completed_at?: string | null;
          rewards_claimed?: boolean;
        };
        Update: {
          status?: string;
          assigned_hero_ids?: string[];
          completed_at?: string | null;
          rewards_claimed?: boolean;
        };
      };
      academy_artifacts: {
        Row: {
          id: string;
          telegram_id: number;
          artifact_template_id: string;
          rarity: string;
          equipped_hero_id: string | null;
          is_donated: boolean;
          obtained_at: string;
          created_at: string;
        };
        Insert: {
          telegram_id: number;
          artifact_template_id: string;
          rarity?: string;
          equipped_hero_id?: string | null;
          is_donated?: boolean;
        };
        Update: {
          rarity?: string;
          equipped_hero_id?: string | null;
          is_donated?: boolean;
        };
      };
      academy_research: {
        Row: {
          id: string;
          telegram_id: number;
          research_id: string;
          level: number;
          started_at: string | null;
          completes_at: string | null;
          created_at: string;
        };
        Insert: {
          telegram_id: number;
          research_id: string;
          level?: number;
          started_at?: string | null;
          completes_at?: string | null;
        };
        Update: {
          level?: number;
          started_at?: string | null;
          completes_at?: string | null;
        };
      };
    };
  };
};
