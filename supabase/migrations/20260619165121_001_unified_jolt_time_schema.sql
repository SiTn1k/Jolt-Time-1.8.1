-- Unified Jolt Time Database Schema
-- Supports both Early Game (Phase 1) and Academy Timeline (Phase 2)

-- Users table (shared between phases)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT UNIQUE,
  username VARCHAR(255),
  language VARCHAR(10) DEFAULT 'uk',
  current_phase VARCHAR(20) DEFAULT 'early',
  academy_unlocked BOOLEAN DEFAULT false,
  prestige_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_active_at TIMESTAMPTZ DEFAULT now()
);

-- Early Game Progression (Phase 1)
CREATE TABLE early_game_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  energy BIGINT DEFAULT 1000,
  max_energy BIGINT DEFAULT 1000,
  energy_per_tap INTEGER DEFAULT 1,
  energy_regen INTEGER DEFAULT 1,
  passive_income INTEGER DEFAULT 0,
  coins BIGINT DEFAULT 0,
  level INTEGER DEFAULT 1,
  total_taps BIGINT DEFAULT 0,
  total_coins_earned BIGINT DEFAULT 0,
  coins_multiplier DECIMAL(10,2) DEFAULT 1.0,
  energy_multiplier DECIMAL(10,2) DEFAULT 1.0,
  upgrades JSONB DEFAULT '[]',
  last_update TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Academy Progression (Phase 2)
CREATE TABLE academy_progression (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  level INTEGER DEFAULT 1,
  experience BIGINT DEFAULT 0,
  academy_prestige INTEGER DEFAULT 0,
  coins BIGINT DEFAULT 0,
  gems INTEGER DEFAULT 10,
  last_level_up_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Heroes Collection (Phase 2)
CREATE TABLE heroes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  hero_template_id VARCHAR(100) NOT NULL,
  level INTEGER DEFAULT 1,
  experience BIGINT DEFAULT 0,
  rarity VARCHAR(50) DEFAULT 'common',
  assigned_to_expedition BOOLEAN DEFAULT false,
  unlocked_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Artifacts Collection (Phase 2)
CREATE TABLE artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  artifact_template_id VARCHAR(100) NOT NULL,
  rarity VARCHAR(50) DEFAULT 'common',
  equipped_to_hero_id UUID REFERENCES heroes(id) ON DELETE SET NULL,
  is_donated BOOLEAN DEFAULT false,
  obtained_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Expedition Progress (Phase 2)
CREATE TABLE expedition_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  current_expedition_id VARCHAR(100),
  progress_percentage INTEGER DEFAULT 0,
  completion_count INTEGER DEFAULT 0,
  assigned_heroes TEXT[] DEFAULT '{}',
  started_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  last_expedition_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Museum Reputation (Phase 2)
CREATE TABLE museum_reputation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  reputation_points INTEGER DEFAULT 0,
  tier VARCHAR(50) DEFAULT 'novice',
  exhibits_unlocked TEXT[] DEFAULT '{}',
  last_donation_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE early_game_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE academy_progression ENABLE ROW LEVEL SECURITY;
ALTER TABLE heroes ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE expedition_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE museum_reputation ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "select_own_users" ON users FOR SELECT
  TO authenticated USING (auth.uid() = id);
CREATE POLICY "insert_own_users" ON users FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "update_own_users" ON users FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- RLS Policies for early_game_progress
CREATE POLICY "select_own_early_game" ON early_game_progress FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_early_game" ON early_game_progress FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_early_game" ON early_game_progress FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for academy_progression
CREATE POLICY "select_own_progression" ON academy_progression FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_progression" ON academy_progression FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_progression" ON academy_progression FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for heroes
CREATE POLICY "select_own_heroes" ON heroes FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_heroes" ON heroes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_heroes" ON heroes FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_heroes" ON heroes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for artifacts
CREATE POLICY "select_own_artifacts" ON artifacts FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_artifacts" ON artifacts FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_artifacts" ON artifacts FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_artifacts" ON artifacts FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- RLS Policies for expedition_progress
CREATE POLICY "select_own_expedition" ON expedition_progress FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_expedition" ON expedition_progress FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_expedition" ON expedition_progress FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- RLS Policies for museum_reputation
CREATE POLICY "select_own_museum" ON museum_reputation FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_museum" ON museum_reputation FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_museum" ON museum_reputation FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX idx_early_game_user_id ON early_game_progress(user_id);
CREATE INDEX idx_heroes_user_id ON heroes(user_id);
CREATE INDEX idx_artifacts_user_id ON artifacts(user_id);