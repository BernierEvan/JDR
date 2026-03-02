// ═══════════════════════════════════════════════════════════
// LOGIQUE DES SÉQUENCES & VOIES — Beyonder's Path
// Gère les montées en séquence, changements de voie,
// et l'affichage conditionnel basé sur le lore connu.
// ═══════════════════════════════════════════════════════════

import type {
  Character,
  LoreKnowledge,
  SequenceLevel,
  PathwayChangeRisk,
} from "@/types/game";

// ── Noms Interdits (attirent l'attention des entités) ─────

export const FORBIDDEN_NAMES: string[] = [
  // Dieux / Seigneurs (noms connus)
  "Evernight",
  "The Fool",
  "Lord of Mysteries",
  "Adam",
  "Amon",
  "Ouroboros",
  "The Primordial One",
  "The Original Creator",
  "Inevitability",
  "The Ancient Sun God",
  "Mother Goddess of Depravity",
  "God of Knowledge and Wisdom",
  "Medici",
  "The Mother Tree of Desire",
  "True Creator",
  "Dark Side of God",
  "Lord of Storms",
  "God of Storms",
  "Goddess of the Night",
  "Evernight Goddess",
  "Eternal Blazing Sun",
  "God of Steam and Machinery",
  "God of Knowledge and Wisdom",
  "God of Combat",
  "Goddess of War",
  "Earth Mother",
  "Death",
  "Salinger",
  "Hidden Sage",

  // Organisations secrètes
  "Twilight Hermit Order",
  "Rose Redemption",
  "Element Dawn",
  "Aurora Order",
  "Moses Ascetic Order",

  // Noms d'Anges / Seigneurs des Rêves
  "Lilith",
  "Chernobyl",
  "Blasphemer Amon",

  // Sefirot
  "Sefirah Castle",
  "Forsaken Land of the Gods",

  // Concepts dangereux
  "Uniqueness",
  "Sequence 0",
  "Above the Sequences",
  "Great Old One",
  "Outer Deity",
];

/**
 * Vérifie si un message contient des mots interdits.
 * @returns Liste des mots détectés (vide si aucun)
 */
export function checkForbiddenWords(message: string): string[] {
  const lowerMessage = message.toLowerCase();
  return FORBIDDEN_NAMES.filter((name) =>
    lowerMessage.includes(name.toLowerCase()),
  );
}

// ── Affichage conditionnel du nom de classe ───────────────

/**
 * Détermine le nom de classe affiché au joueur en fonction
 * de ce qu'il sait réellement du lore.
 *
 * Règle fondamentale LOTM : ce que le joueur VOIT dépend
 * de ce qu'il SAIT. Un citoyen ordinaire ne voit pas de classe.
 */
export function getDisplayedClassName(
  character: Character,
  knowledgeBase: LoreKnowledge[],
): string {
  // Si le joueur ne sait pas que les Beyonders existent → pas de classe affichée
  if (!character.knows_sequences_exist) {
    return "Citoyen Ordinaire";
  }

  // Recherche si le joueur connaît le nom de sa classe actuelle
  const classKnowledge = knowledgeBase.find(
    (k) =>
      k.knowledge_type === "class_name" &&
      k.knowledge_key === `seq_${character.sequence_level}`,
  );

  if (!classKnowledge || !classKnowledge.knowledge_value) {
    return "Inconnu";
  }

  // Si Séquence 0 mais que le joueur ne connaît pas ce concept
  if (character.sequence_level === 0 && !character.knows_sequence_zero) {
    return "Mystère Absolu";
  }

  return classKnowledge.knowledge_value;
}

// ── Calcul du risque de montée en séquence ────────────────

/** Table des risques de perte de contrôle lors de la montée */
const SEQUENCE_UPGRADE_RISK: Record<number, number> = {
  9: 5, // Séq. 9 → 8 : 5% de perte de contrôle
  8: 10, // Séq. 8 → 7 : 10%
  7: 15, // Séq. 7 → 6 : 15%
  6: 25, // Séq. 6 → 5 : 25%
  5: 35, // Séq. 5 → 4 : 35% (seuil des Demi-Dieux)
  4: 50, // Séq. 4 → 3 : 50%
  3: 65, // Séq. 3 → 2 : 65% (les Saints)
  2: 80, // Séq. 2 → 1 : 80% (les Anges)
  1: 95, // Séq. 1 → 0 : 95% sans méthode spéciale
};

/**
 * Calcule le risque de perte de contrôle lors d'une montée en séquence.
 * @param currentSequence - Séquence actuelle (avant la montée)
 * @returns Pourcentage de risque (0-100)
 */
export function calculateSequenceUpgradeRisk(
  currentSequence: SequenceLevel,
): number {
  return SEQUENCE_UPGRADE_RISK[currentSequence] ?? 5;
}

/**
 * Modifie le risque en fonction de la progression de la digestion.
 * Un personnage qui n'a pas entièrement digéré sa potion actuelle
 * a un risque accru de perte de contrôle.
 *
 * Lore LOTM : L'Acting Method réduit substantiellement le risque.
 */
export function calculateAdjustedUpgradeRisk(
  currentSequence: SequenceLevel,
  digestionProgress: number,
  potionConsumed: boolean,
): number {
  const baseRisk = calculateSequenceUpgradeRisk(currentSequence);

  // Si la potion précédente n'est pas digérée, risque doublé
  if (potionConsumed && digestionProgress < 100) {
    const undigestedPenalty = Math.floor((100 - digestionProgress) / 10);
    return Math.min(100, baseRisk + undigestedPenalty * 3);
  }

  return baseRisk;
}

// ── Changement de Voie ────────────────────────────────────

/**
 * Calcule le risque d'un changement de voie.
 * Les voies adjacentes sont moins risquées.
 * Un changement vers une voie inconnue est quasi-fatal.
 */
export function calculatePathwayChangeRisk(
  fromPathwayId: number,
  toPathwayId: number,
  riskTable: PathwayChangeRisk[],
): number {
  const record = riskTable.find(
    (r) =>
      r.from_pathway_id === fromPathwayId && r.to_pathway_id === toPathwayId,
  );

  // Voie inconnue dans la table = risque maximum
  if (!record) return 95;

  return record.base_risk_percent;
}

// ── Validation : une séquence peut-elle utiliser un pouvoir ? ──

/**
 * Vérifie qu'un personnage peut utiliser un pouvoir donné.
 * Règle absolue LOTM : une Séquence 9 ne peut JAMAIS
 * utiliser les pouvoirs d'une Séquence 8 ou supérieure.
 */
export function canUseAbility(
  characterSequence: SequenceLevel,
  abilitySequenceRequired: SequenceLevel,
): boolean {
  // Plus le numéro de séquence est BAS, plus le pouvoir est puissant
  // Donc le personnage doit avoir un niveau ≤ au niveau requis
  return characterSequence <= abilitySequenceRequired;
}

/**
 * Vérifie qu'un personnage a assez de spiritualité pour un pouvoir.
 */
export function hasEnoughSpirituality(
  currentSpirituality: number,
  abilityCost: number,
): boolean {
  return currentSpirituality >= abilityCost;
}
