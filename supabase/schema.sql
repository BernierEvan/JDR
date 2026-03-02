-- ═══════════════════════════════════════════════════════════
-- SCHÉMA SQL COMPLET — Beyonder's Path : RPG Engine
-- Base de données Supabase (PostgreSQL)
-- À exécuter dans le SQL Editor de Supabase
-- ═══════════════════════════════════════════════════════════

-- Activation des extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ══════════════════════════════════════════════
-- TABLE : pathways (Les 22 Voies Beyonder)
-- Doit être créée en premier (référencée par characters)
-- ══════════════════════════════════════════════
CREATE TABLE pathways (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  god_name TEXT,
  domain TEXT,
  color_hex TEXT,
  adjacent_pathway_ids INTEGER[],
  description TEXT,
  sequences JSONB NOT NULL
);

-- ══════════════════════════════════════════════
-- TABLE : campaigns (Tables de jeu)
-- ══════════════════════════════════════════════
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_plain TEXT NOT NULL,
  password_expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '5 minutes'),
  gm_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  current_scene_url TEXT,
  spirit_world_active BOOLEAN DEFAULT FALSE,
  current_moon_phase TEXT DEFAULT 'new',
  stellar_map_data JSONB DEFAULT '{}',
  world_state JSONB DEFAULT '{}',
  chat_visible BOOLEAN DEFAULT TRUE
);

-- ══════════════════════════════════════════════
-- TABLE : characters (Fiches de personnage)
-- ══════════════════════════════════════════════
CREATE TABLE characters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  player_token TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  portrait_url TEXT,
  is_alive BOOLEAN DEFAULT TRUE,
  is_evil_spirit BOOLEAN DEFAULT FALSE,

  -- Séquence & Voie
  pathway_id INTEGER REFERENCES pathways(id),
  sequence_level INTEGER DEFAULT 9 CHECK (sequence_level BETWEEN 0 AND 9),
  class_name TEXT,
  knows_sequences_exist BOOLEAN DEFAULT FALSE,
  knows_sequence_zero BOOLEAN DEFAULT FALSE,

  -- Statistiques
  hp_current INTEGER DEFAULT 10,
  hp_max INTEGER DEFAULT 10,
  spirituality_current INTEGER DEFAULT 100,
  spirituality_max INTEGER DEFAULT 100,
  mental_stability INTEGER DEFAULT 100 CHECK (mental_stability BETWEEN 0 AND 100),
  corruption INTEGER DEFAULT 0 CHECK (corruption BETWEEN 0 AND 100),

  -- Digestion & Acting
  digestion_progress INTEGER DEFAULT 0 CHECK (digestion_progress BETWEEN 0 AND 100),
  potion_consumed BOOLEAN DEFAULT FALSE,
  acting_journal TEXT DEFAULT '',

  -- État physique
  physical_state TEXT DEFAULT 'healthy',
  mutations JSONB DEFAULT '[]',

  -- Tarot (Sefirah Castle)
  tarot_card TEXT,
  tarot_title TEXT,

  -- Messager du Spirit World
  has_spirit_messenger BOOLEAN DEFAULT FALSE,
  spirit_messenger_name TEXT,

  -- Attributs (JSONB)
  attributes JSONB DEFAULT '{"strength":10,"agility":10,"constitution":10,"intelligence":10,"perception":10,"charisma":10,"spirituality":10,"luck":10}',

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════
-- TABLE : pathway_change_risk
-- ══════════════════════════════════════════════
CREATE TABLE pathway_change_risk (
  from_pathway_id INTEGER REFERENCES pathways(id),
  to_pathway_id INTEGER REFERENCES pathways(id),
  base_risk_percent INTEGER NOT NULL,
  is_adjacent BOOLEAN DEFAULT FALSE,
  requires_special_method BOOLEAN DEFAULT FALSE,
  PRIMARY KEY (from_pathway_id, to_pathway_id)
);

-- ══════════════════════════════════════════════
-- TABLE : inventory
-- ══════════════════════════════════════════════
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  item_type TEXT NOT NULL,
  item_grade INTEGER,
  description TEXT,
  image_url TEXT,
  quantity INTEGER DEFAULT 1,
  weight DECIMAL DEFAULT 0,

  -- Artéfacts Scellés
  is_sealed_artifact BOOLEAN DEFAULT FALSE,
  artifact_pathway_id INTEGER REFERENCES pathways(id),
  backlash_effect TEXT,
  is_properly_sealed BOOLEAN DEFAULT FALSE,
  aura_active BOOLEAN DEFAULT TRUE,

  -- Formules de potions
  is_formula BOOLEAN DEFAULT FALSE,
  formula_sequence INTEGER,
  formula_ingredients JSONB DEFAULT '[]',

  -- Livres
  is_readable BOOLEAN DEFAULT FALSE,
  book_content TEXT,
  book_language TEXT DEFAULT 'modern',

  -- Monnaie
  is_currency BOOLEAN DEFAULT FALSE,
  currency_type TEXT,

  slot_position INTEGER,
  stored_in_sefirah BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════
-- TABLE : lore_knowledge
-- ══════════════════════════════════════════════
CREATE TABLE lore_knowledge (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID REFERENCES characters(id) ON DELETE CASCADE,
  knowledge_type TEXT NOT NULL,
  knowledge_key TEXT NOT NULL,
  knowledge_value TEXT,
  is_verified BOOLEAN DEFAULT TRUE,
  discovered_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_id, knowledge_type, knowledge_key)
);

-- ══════════════════════════════════════════════
-- TABLE : mind_map_nodes
-- ══════════════════════════════════════════════
CREATE TABLE mind_map_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  character_id UUID REFERENCES characters(id),
  label TEXT NOT NULL,
  node_type TEXT DEFAULT 'discovery',
  x_pos FLOAT DEFAULT 0,
  y_pos FLOAT DEFAULT 0,
  color TEXT DEFAULT '#c9a227',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE mind_map_edges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  from_node_id UUID REFERENCES mind_map_nodes(id) ON DELETE CASCADE,
  to_node_id UUID REFERENCES mind_map_nodes(id) ON DELETE CASCADE,
  label TEXT,
  edge_type TEXT DEFAULT 'linked'
);

-- ══════════════════════════════════════════════
-- TABLE : rituals
-- ══════════════════════════════════════════════
CREATE TABLE rituals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  character_id UUID REFERENCES characters(id),
  ritual_type TEXT NOT NULL,
  target_entity TEXT,
  ingredients_placed JSONB DEFAULT '[]',
  success_result TEXT,
  is_resolved BOOLEAN DEFAULT FALSE,
  backlash_triggered BOOLEAN DEFAULT FALSE,
  attracted_attention BOOLEAN DEFAULT FALSE,
  moon_phase_at_cast TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════
-- TABLE : combat_log
-- ══════════════════════════════════════════════
CREATE TABLE combat_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  round_number INTEGER DEFAULT 1,
  actor_character_id UUID REFERENCES characters(id),
  actor_name TEXT NOT NULL,
  action_type TEXT,
  dice_base INTEGER,
  dice_bonus INTEGER DEFAULT 0,
  dice_total INTEGER,
  is_gm_hidden BOOLEAN DEFAULT FALSE,
  narration TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════
-- TABLE : sefirah_castle
-- ══════════════════════════════════════════════
CREATE TABLE sefirah_castle (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE UNIQUE,
  throne_data JSONB DEFAULT '[]',
  stored_items JSONB DEFAULT '[]',
  anonymous_messages JSONB DEFAULT '[]',
  current_occupants UUID[],
  time_dilation_factor FLOAT DEFAULT 1.0
);

-- ══════════════════════════════════════════════
-- TABLE : gm_whispers
-- ══════════════════════════════════════════════
CREATE TABLE gm_whispers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  target_character_id UUID REFERENCES characters(id),
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'whisper',
  is_read BOOLEAN DEFAULT FALSE,
  auto_delete_after_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════
-- TABLE : chat_messages
-- ══════════════════════════════════════════════
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  author_character_id UUID REFERENCES characters(id),
  author_name TEXT NOT NULL,
  message TEXT NOT NULL,
  chat_type TEXT DEFAULT 'rp',
  is_forbidden_word BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════
-- TABLE : gm_pending_actions
-- Actions en attente de validation du MJ
-- ══════════════════════════════════════════════
CREATE TABLE gm_pending_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  character_id UUID REFERENCES characters(id),
  description TEXT,
  is_resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ══════════════════════════════════════════════
-- TABLE : acting_journal
-- Journal d'Acting des joueurs
-- ══════════════════════════════════════════════
CREATE TABLE acting_journal (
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

-- ══════════════════════════════════════════════
-- TABLE : session_chronicle
-- Chronique de session du MJ
-- ══════════════════════════════════════════════
CREATE TABLE session_chronicle (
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

-- ══════════════════════════════════════════════
-- INDEXATIONS CRITIQUES pour performances temps réel
-- ══════════════════════════════════════════════
CREATE INDEX idx_characters_campaign ON characters(campaign_id);
CREATE INDEX idx_inventory_character ON inventory(character_id);
CREATE INDEX idx_chat_messages_campaign ON chat_messages(campaign_id, created_at DESC);
CREATE INDEX idx_combat_log_campaign ON combat_log(campaign_id, round_number);
CREATE INDEX idx_gm_whispers_target ON gm_whispers(target_character_id, is_read);
CREATE INDEX idx_lore_knowledge_character ON lore_knowledge(character_id);
CREATE INDEX idx_mind_map_nodes_campaign ON mind_map_nodes(campaign_id);
CREATE INDEX idx_rituals_campaign ON rituals(campaign_id);
CREATE INDEX idx_gm_pending_campaign ON gm_pending_actions(campaign_id, is_resolved);
CREATE INDEX idx_acting_journal_character ON acting_journal(character_id, created_at DESC);
CREATE INDEX idx_acting_journal_campaign ON acting_journal(campaign_id);
CREATE INDEX idx_session_chronicle_campaign ON session_chronicle(campaign_id, session_number);

-- ══════════════════════════════════════════════
-- TRIGGER : Mise à jour automatique du champ updated_at
-- ══════════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER characters_updated_at
  BEFORE UPDATE ON characters
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ══════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- Sécurité au niveau des lignes pour Supabase
-- ══════════════════════════════════════════════

-- Activation du RLS sur toutes les tables
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE pathways ENABLE ROW LEVEL SECURITY;
ALTER TABLE pathway_change_risk ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE lore_knowledge ENABLE ROW LEVEL SECURITY;
ALTER TABLE mind_map_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE mind_map_edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE rituals ENABLE ROW LEVEL SECURITY;
ALTER TABLE combat_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE sefirah_castle ENABLE ROW LEVEL SECURITY;
ALTER TABLE gm_whispers ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE gm_pending_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE acting_journal ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_chronicle ENABLE ROW LEVEL SECURITY;

-- Politique : Les voies sont publiques en lecture
CREATE POLICY "pathways_read_all" ON pathways FOR SELECT USING (true);

-- Politique : Les campagnes sont accessibles via token (géré côté API)
-- On utilise des API Routes Next.js pour la logique d'accès
CREATE POLICY "campaigns_api_access" ON campaigns FOR ALL USING (true);
CREATE POLICY "characters_api_access" ON characters FOR ALL USING (true);
CREATE POLICY "inventory_api_access" ON inventory FOR ALL USING (true);
CREATE POLICY "lore_api_access" ON lore_knowledge FOR ALL USING (true);
CREATE POLICY "mind_map_nodes_api_access" ON mind_map_nodes FOR ALL USING (true);
CREATE POLICY "mind_map_edges_api_access" ON mind_map_edges FOR ALL USING (true);
CREATE POLICY "rituals_api_access" ON rituals FOR ALL USING (true);
CREATE POLICY "combat_log_api_access" ON combat_log FOR ALL USING (true);
CREATE POLICY "sefirah_api_access" ON sefirah_castle FOR ALL USING (true);
CREATE POLICY "gm_whispers_api_access" ON gm_whispers FOR ALL USING (true);
CREATE POLICY "chat_messages_api_access" ON chat_messages FOR ALL USING (true);
CREATE POLICY "pathway_change_risk_api_access" ON pathway_change_risk FOR ALL USING (true);
CREATE POLICY "gm_pending_api_access" ON gm_pending_actions FOR ALL USING (true);
CREATE POLICY "acting_journal_api_access" ON acting_journal FOR ALL USING (true);
CREATE POLICY "session_chronicle_api_access" ON session_chronicle FOR ALL USING (true);

-- ══════════════════════════════════════════════
-- REALTIME : Activation de la diffusion temps réel
-- ══════════════════════════════════════════════
ALTER PUBLICATION supabase_realtime ADD TABLE characters;
ALTER PUBLICATION supabase_realtime ADD TABLE campaigns;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE combat_log;
ALTER PUBLICATION supabase_realtime ADD TABLE gm_whispers;
ALTER PUBLICATION supabase_realtime ADD TABLE inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE rituals;
ALTER PUBLICATION supabase_realtime ADD TABLE sefirah_castle;
ALTER PUBLICATION supabase_realtime ADD TABLE gm_pending_actions;
ALTER PUBLICATION supabase_realtime ADD TABLE acting_journal;
ALTER PUBLICATION supabase_realtime ADD TABLE session_chronicle;
