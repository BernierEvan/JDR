// ═══════════════════════════════════════════════════════════
// TYPES TYPESCRIPT — Beyonder's Path : RPG Engine
// Tous les types du jeu sont centralisés ici.
// TypeScript strict : zéro 'any', zéro '@ts-ignore'.
// ═══════════════════════════════════════════════════════════

// ── Campagne (Table de jeu) ──────────────────────────────

export interface Campaign {
  id: string;
  name: string;
  password_hash: string;
  password_plain: string;
  password_expires_at: string;
  gm_token: string;
  created_at: string;
  current_scene_url: string | null;
  spirit_world_active: boolean;
  current_moon_phase: MoonPhase;
  stellar_map_data: Record<string, unknown>;
  world_state: Record<string, unknown>;
  chat_visible: boolean;
}

export type MoonPhase = "new" | "waxing" | "full" | "crimson" | "waning";

// ── Personnage (Fiche de personnage) ─────────────────────

export interface Character {
  id: string;
  campaign_id: string;
  player_token: string;
  name: string;
  portrait_url: string | null;
  is_alive: boolean;
  is_evil_spirit: boolean;

  // Séquence & Voie
  pathway_id: number | null;
  sequence_level: SequenceLevel;
  class_name: string | null;
  knows_sequences_exist: boolean;
  knows_sequence_zero: boolean;

  // Statistiques
  hp_current: number;
  hp_max: number;
  spirituality_current: number;
  spirituality_max: number;
  mental_stability: number;
  corruption: number;

  // Digestion & Acting
  digestion_progress: number;
  potion_consumed: boolean;
  acting_journal: string;

  // État physique
  physical_state: PhysicalState;
  mutations: Mutation[];

  // Attributs (caractéristiques du personnage)
  attributes: CharacterAttributes;

  // Tarot (Sefirah Castle)
  tarot_card: string | null;
  tarot_title: string | null;

  // Messager du Spirit World
  has_spirit_messenger: boolean;
  spirit_messenger_name: string | null;

  created_at: string;
  updated_at: string;
}

export type SequenceLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type PhysicalState = "healthy" | "injured" | "crippled" | "dying";

export interface Mutation {
  name: string;
  description: string;
  visual_effect: string;
}

export interface CharacterAttributes {
  strength: number;
  agility: number;
  constitution: number;
  intelligence: number;
  perception: number;
  charisma: number;
  spirituality: number;
  luck: number;
}

// ── Voies Beyonder ───────────────────────────────────────

export interface Pathway {
  id: number;
  name: string;
  god_name: string | null;
  domain: string | null;
  color_hex: string;
  adjacent_pathway_ids: number[];
  description: string | null;
  sequences: SequenceData[];
}

export interface SequenceData {
  level: SequenceLevel;
  name: string;
  abilities: AbilityData[];
  spirituality_cost: number;
  digestion_base: number;
}

export interface AbilityData {
  name: string;
  description: string;
  spirituality_cost: number;
  cooldown_rounds: number;
}

// ── Risque de changement de voie ─────────────────────────

export interface PathwayChangeRisk {
  from_pathway_id: number;
  to_pathway_id: number;
  base_risk_percent: number;
  is_adjacent: boolean;
  requires_special_method: boolean;
}

// ── Inventaire ───────────────────────────────────────────

export interface InventoryItem {
  id: string;
  character_id: string;
  campaign_id: string;
  item_name: string;
  item_type: ItemType;
  item_grade: number | null;
  description: string | null;
  image_url: string | null;
  quantity: number;
  weight: number;

  // Artéfacts Scellés
  is_sealed_artifact: boolean;
  artifact_pathway_id: number | null;
  backlash_effect: string | null;
  is_properly_sealed: boolean;
  aura_active: boolean;

  // Formules de potions
  is_formula: boolean;
  formula_sequence: number | null;
  formula_ingredients: FormulaIngredient[];

  // Livres
  is_readable: boolean;
  book_content: string | null;
  book_language: BookLanguage;

  // Monnaie
  is_currency: boolean;
  currency_type: CurrencyType | null;

  slot_position: number | null;
  equipped_slot: EquipmentSlotType | null;
  effects: ItemEffect[];
  stored_in_sefirah: boolean;
  created_at: string;
}

export type ItemType =
  | "potion"
  | "sealed_artifact"
  | "charm"
  | "talisman"
  | "formula"
  | "book"
  | "currency"
  | "weapon"
  | "armor"
  | "accessory"
  | "ingredient"
  | "misc";

export type EquipmentSlotType =
  | "head"
  | "chest"
  | "hands"
  | "ring_left"
  | "ring_right"
  | "amulet"
  | "belt"
  | "weapon_main"
  | "weapon_off"
  | "boots"
  | "sealed_artifact_slot";

export interface ItemEffect {
  type: "stat_bonus" | "ability_grant" | "passive" | "curse" | "backlash";
  stat?: keyof CharacterAttributes;
  value?: number;
  description: string;
}

export type BookLanguage =
  | "modern"
  | "hermes"
  | "abyss"
  | "ancient_hermes"
  | "jotun"
  | "elvish"
  | "dragon";
export type CurrencyType = "pounds" | "soles" | "pennies";

export interface FormulaIngredient {
  name: string;
  quantity: number;
  obtained: boolean;
}

// ── Connaissance du Lore ─────────────────────────────────

export interface LoreKnowledge {
  id: string;
  character_id: string;
  knowledge_type: KnowledgeType;
  knowledge_key: string;
  knowledge_value: string | null;
  is_verified: boolean;
  discovered_at: string;
}

export type KnowledgeType =
  | "sequence_existence"
  | "pathway_name"
  | "class_name"
  | "entity_name"
  | "ritual"
  | "language"
  | "organization"
  | "artifact"
  | "history"
  | "location";

// ── Mind Map ─────────────────────────────────────────────

export interface MindMapNode {
  id: string;
  campaign_id: string;
  character_id: string | null;
  label: string;
  node_type: NodeType;
  x_pos: number;
  y_pos: number;
  color: string;
  created_at: string;
}

export type NodeType =
  | "discovery"
  | "person"
  | "location"
  | "item"
  | "ritual"
  | "entity";

export interface MindMapEdge {
  id: string;
  campaign_id: string;
  from_node_id: string;
  to_node_id: string;
  label: string | null;
  edge_type: EdgeType;
}

export type EdgeType = "linked" | "caused" | "suspected" | "contradicts";

// ── Rituels & Divinations ────────────────────────────────

export interface Ritual {
  id: string;
  campaign_id: string;
  character_id: string | null;
  ritual_type: RitualType;
  target_entity: string | null;
  ingredients_placed: RitualIngredient[];
  success_result: string | null;
  is_resolved: boolean;
  backlash_triggered: boolean;
  attracted_attention: boolean;
  moon_phase_at_cast: MoonPhase | null;
  created_at: string;
}

export type RitualType =
  | "summoning"
  | "divination_coin"
  | "divination_dream"
  | "divination_pendulum"
  | "protection"
  | "offering";

export interface RitualIngredient {
  name: string;
  position: number;
  is_correct: boolean;
}

// ── Combat ───────────────────────────────────────────────

export interface CombatLogEntry {
  id: string;
  campaign_id: string;
  round_number: number;
  actor_character_id: string | null;
  actor_name: string;
  action_type: ActionType;
  dice_base: number | null;
  dice_bonus: number;
  dice_total: number | null;
  is_gm_hidden: boolean;
  narration: string | null;
  created_at: string;
}

export type ActionType =
  | "attack"
  | "skill"
  | "ritual"
  | "move"
  | "pass"
  | "defend"
  | "dodge";

// ── Sefirah Castle ───────────────────────────────────────

export interface SefirahCastle {
  id: string;
  campaign_id: string;
  throne_data: ThroneEntry[];
  stored_items: StoredItem[];
  anonymous_messages: AnonymousMessage[];
  current_occupants: string[];
  time_dilation_factor: number;
}

export interface ThroneEntry {
  character_id: string;
  character_name: string;
  tarot_card: string;
  tarot_title: string;
  is_occupied: boolean;
}

export interface StoredItem {
  item_name: string;
  description: string;
  stored_by: string;
  stored_at: string;
}

export interface AnonymousMessage {
  content: string;
  sent_at: string;
  read_by: string[];
}

// ── Messages du MJ ───────────────────────────────────────

export interface GMWhisper {
  id: string;
  campaign_id: string;
  target_character_id: string | null;
  message: string;
  message_type: WhisperType;
  is_read: boolean;
  auto_delete_after_read: boolean;
  created_at: string;
}

export type WhisperType =
  | "whisper"
  | "vision"
  | "hallucination"
  | "god_voice"
  | "system_alert";

// ── Chat ─────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  campaign_id: string;
  author_character_id: string | null;
  author_name: string;
  message: string;
  chat_type: ChatType;
  is_forbidden_word: boolean;
  created_at: string;
}

export type ChatType = "rp" | "ooc" | "system" | "gm_only";

// ── Effets visuels de santé mentale ──────────────────────

export interface MentalEffect {
  type: MentalEffectType;
  description?: string;
  cssFilter?: string;
  value?: number;
  intensity?: "low" | "medium" | "heavy";
  level?: "warning" | "critical";
}

export type MentalEffectType =
  | "hallucination"
  | "dice_malus"
  | "visual_glitch"
  | "screen_corruption"
  | "loss_of_control"
  | "character_death_transformation";

// ── Système Audio ────────────────────────────────────────

export interface AudioLayer {
  id: string;
  type: "ambiance" | "sfx";
  src: string;
  volume: number;
  loop: boolean;
  is_playing: boolean;
}

// ── Actions en attente du MJ ─────────────────────────────

export interface GMPendingAction {
  id: string;
  campaign_id: string;
  action_type: string;
  character_id: string | null;
  description: string;
  is_resolved: boolean;
  created_at: string;
}

// ── Stellar Map ──────────────────────────────────────────

export interface StellarMapStar {
  character_id: string;
  character_name: string;
  x: number;
  y: number;
  brightness: number;
  color: string;
  status: "alive" | "dead" | "losing_control" | "disconnected";
  pathway_color: string;
}

// ── Utilitaires ──────────────────────────────────────────

/** Rôle de l'utilisateur dans la campagne */
export type UserRole = "gm" | "player";

/** Résultat d'un jet de dé */
export interface DiceResult {
  base: number;
  bonus: number;
  total: number;
  is_critical_success: boolean;
  is_critical_fail: boolean;
  mental_malus: number;
}

/** État de connexion d'un joueur */
export interface PlayerPresence {
  character_id: string;
  character_name: string;
  is_online: boolean;
  last_seen: string;
}
