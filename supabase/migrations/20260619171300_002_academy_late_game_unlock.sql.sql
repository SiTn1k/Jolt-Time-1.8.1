-- Academy Late-Game Expansion
-- Adds ONLY an academy_unlocked flag to the core game_progress table.
-- All Academy data lives in separate tables keyed by telegram_id (matching game_progress),
-- so Academy feels like a late-game expansion, not a replacement game.
--
-- Unlock condition enforced in app code:
--   prestige_level >= 2 AND epoch is at least the 8th unlocked epoch (currentEpoch >= 8)

-- 1. Academy unlock flag in the existing game state (the ONLY shared column)
ALTER TABLE game_progress
  ADD COLUMN IF NOT EXISTS academy_unlocked BOOLEAN DEFAULT false;

-- 2. Academy progression
CREATE TABLE IF NOT EXISTS academy_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL REFERENCES game_progress(telegram_id) ON DELETE CASCADE,
  level INTEGER NOT NULL DEFAULT 1,
  experience BIGINT NOT NULL DEFAULT 0,
  academy_prestige INTEGER NOT NULL DEFAULT 0,
  museum_reputation INTEGER NOT NULL DEFAULT 0,
  last_level_up_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(telegram_id)
);

-- 3. Academy heroes (separate from any Jolt-Time generators)
CREATE TABLE IF NOT EXISTS academy_heroes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL REFERENCES game_progress(telegram_id) ON DELETE CASCADE,
  hero_template_id VARCHAR(100) NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  experience BIGINT NOT NULL DEFAULT 0,
  rarity VARCHAR(50) NOT NULL DEFAULT 'common',
  assigned_expedition_id UUID,
  equipped_artifact_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Academy expeditions (time-based missions, not tap-based)
CREATE TABLE IF NOT EXISTS academy_expeditions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL REFERENCES game_progress(telegram_id) ON DELETE CASCADE,
  expedition_template_id VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  assigned_hero_ids TEXT[] NOT NULL DEFAULT '{}',
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  rewards_claimed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Academy artifacts (separate from Jolt-Time fragment-based artifacts)
CREATE TABLE IF NOT EXISTS academy_artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL REFERENCES game_progress(telegram_id) ON DELETE CASCADE,
  artifact_template_id VARCHAR(100) NOT NULL,
  rarity VARCHAR(50) NOT NULL DEFAULT 'common',
  equipped_hero_id UUID,
  is_donated BOOLEAN NOT NULL DEFAULT false,
  obtained_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Academy research (laboratory upgrades)
CREATE TABLE IF NOT EXISTS academy_research (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL REFERENCES game_progress(telegram_id) ON DELETE CASCADE,
  research_id VARCHAR(100) NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  started_at TIMESTAMPTZ,
  completes_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(telegram_id, research_id)
);

-- Enable RLS on all Academy tables (data safety is non-negotiable)
ALTER TABLE academy_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE academy_heroes ENABLE ROW LEVEL SECURITY;
ALTER TABLE academy_expeditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE academy_artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE academy_research ENABLE ROW LEVEL SECURITY;

-- RLS policies: scope each Academy table to the requesting telegram_id.
-- The client sets the current telegram_id per-request via the app current_setting,
-- matching the telegram_id-keyed model of game_progress.

-- academy_progress
CREATE POLICY "select_own_academy_progress" ON academy_progress FOR SELECT
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "insert_own_academy_progress" ON academy_progress FOR INSERT
  TO authenticated WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "update_own_academy_progress" ON academy_progress FOR UPDATE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint)
  WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "delete_own_academy_progress" ON academy_progress FOR DELETE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);

-- academy_heroes
CREATE POLICY "select_own_academy_heroes" ON academy_heroes FOR SELECT
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "insert_own_academy_heroes" ON academy_heroes FOR INSERT
  TO authenticated WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "update_own_academy_heroes" ON academy_heroes FOR UPDATE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint)
  WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "delete_own_academy_heroes" ON academy_heroes FOR DELETE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);

-- academy_expeditions
CREATE POLICY "select_own_academy_expeditions" ON academy_expeditions FOR SELECT
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "insert_own_academy_expeditions" ON academy_expeditions FOR INSERT
  TO authenticated WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "update_own_academy_expeditions" ON academy_expeditions FOR UPDATE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint)
  WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "delete_own_academy_expeditions" ON academy_expeditions FOR DELETE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);

-- academy_artifacts
CREATE POLICY "select_own_academy_artifacts" ON academy_artifacts FOR SELECT
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "insert_own_academy_artifacts" ON academy_artifacts FOR INSERT
  TO authenticated WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "update_own_academy_artifacts" ON academy_artifacts FOR UPDATE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint)
  WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "delete_own_academy_artifacts" ON academy_artifacts FOR DELETE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);

-- academy_research
CREATE POLICY "select_own_academy_research" ON academy_research FOR SELECT
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "insert_own_academy_research" ON academy_research FOR INSERT
  TO authenticated WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "update_own_academy_research" ON academy_research FOR UPDATE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint)
  WITH CHECK (telegram_id = current_setting('app.current_telegram_id', true)::bigint);
CREATE POLICY "delete_own_academy_research" ON academy_research FOR DELETE
  TO authenticated USING (telegram_id = current_setting('app.current_telegram_id', true)::bigint);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_academy_progress_telegram_id ON academy_progress(telegram_id);
CREATE INDEX IF NOT EXISTS idx_academy_heroes_telegram_id ON academy_heroes(telegram_id);
CREATE INDEX IF NOT EXISTS idx_academy_expeditions_telegram_id ON academy_expeditions(telegram_id);
CREATE INDEX IF NOT EXISTS idx_academy_artifacts_telegram_id ON academy_artifacts(telegram_id);
CREATE INDEX IF NOT EXISTS idx_academy_research_telegram_id ON academy_research(telegram_id);
