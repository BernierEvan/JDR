-- ═══════════════════════════════════════════════════════════
-- MIGRATION : Tables & colonnes manquantes
-- À exécuter dans le SQL Editor de Supabase
-- ═══════════════════════════════════════════════════════════

-- 1. Ajouter la colonne attributes (JSONB) à characters
ALTER TABLE characters
  ADD COLUMN IF NOT EXISTS attributes JSONB
  DEFAULT '{"strength":10,"agility":10,"constitution":10,"intelligence":10,"perception":10,"charisma":10,"spirituality":10,"luck":10}';

-- 2. Table acting_journal (journal d'Acting des joueurs)
CREATE TABLE IF NOT EXISTS acting_journal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE,
  entry_type TEXT NOT NULL DEFAULT 'acting',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  acting_method TEXT,
  acting_points INTEGER DEFAULT 0,
  is_exceptional BOOLEAN DEFAULT FALSE,
  session_number INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_acting_journal_character ON acting_journal(character_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_acting_journal_campaign ON acting_journal(campaign_id);

-- RLS
ALTER TABLE acting_journal ENABLE ROW LEVEL SECURITY;
CREATE POLICY "acting_journal_api_access" ON acting_journal FOR ALL USING (true);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE acting_journal;

-- 3. Table session_chronicle (chronique de session du MJ)
CREATE TABLE IF NOT EXISTS session_chronicle (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  session_number INTEGER NOT NULL DEFAULT 1,
  entry_type TEXT NOT NULL DEFAULT 'event',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  is_pinned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_chronicle_campaign ON session_chronicle(campaign_id, session_number);

-- RLS
ALTER TABLE session_chronicle ENABLE ROW LEVEL SECURITY;
CREATE POLICY "session_chronicle_api_access" ON session_chronicle FOR ALL USING (true);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE session_chronicle;
