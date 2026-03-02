-- ═══════════════════════════════════════════════════════════
-- MIGRATION 002 : Système d'inventaire étendu
-- Ajoute les colonnes pour l'équipement et les effets d'objets
-- À exécuter dans le SQL Editor de Supabase
-- ═══════════════════════════════════════════════════════════

-- Slot d'équipement (head, chest, hands, weapon_main, etc.)
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS equipped_slot TEXT;

-- Effets des objets Beyonder (bonus, malus, passifs)
ALTER TABLE inventory ADD COLUMN IF NOT EXISTS effects JSONB DEFAULT '[]';

-- Index pour retrouver rapidement les objets équipés d'un personnage
CREATE INDEX IF NOT EXISTS idx_inventory_equipped
  ON inventory (character_id, equipped_slot)
  WHERE equipped_slot IS NOT NULL;

-- Contrainte : un seul objet par slot par personnage
CREATE UNIQUE INDEX IF NOT EXISTS idx_inventory_unique_slot
  ON inventory (character_id, equipped_slot)
  WHERE equipped_slot IS NOT NULL;
