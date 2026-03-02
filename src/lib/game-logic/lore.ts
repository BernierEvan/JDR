// ═══════════════════════════════════════════════════════════
// SYSTÈME DE CONNAISSANCE DU LORE — Beyonder's Path
// Gère ce que chaque joueur sait et ne sait pas.
// Principe fondamental : le joueur ne voit que ce qu'il a découvert.
// ═══════════════════════════════════════════════════════════

import type { LoreKnowledge, KnowledgeType, Character } from "@/types/game";

/**
 * Vérifie si un personnage possède une connaissance spécifique.
 *
 * @param knowledgeBase - Toutes les connaissances du personnage
 * @param type - Type de connaissance recherchée
 * @param key - Identifiant unique de la connaissance
 * @returns true si le personnage connaît cette information
 */
export function hasKnowledge(
  knowledgeBase: LoreKnowledge[],
  type: KnowledgeType,
  key: string,
): boolean {
  return knowledgeBase.some(
    (k) => k.knowledge_type === type && k.knowledge_key === key,
  );
}

/**
 * Récupère la valeur d'une connaissance spécifique.
 * Retourne null si le personnage ne la possède pas.
 */
export function getKnowledgeValue(
  knowledgeBase: LoreKnowledge[],
  type: KnowledgeType,
  key: string,
): string | null {
  const knowledge = knowledgeBase.find(
    (k) => k.knowledge_type === type && k.knowledge_key === key,
  );
  return knowledge?.knowledge_value ?? null;
}

/**
 * Filtre les informations visibles par un personnage.
 * Utilisé pour masquer les éléments de l'interface que le joueur
 * n'a pas encore découverts.
 *
 * Exemples :
 * - Un citoyen ordinaire ne voit pas la section "Pouvoirs"
 * - Un Séquence 9 ne voit pas les noms des Séquences 8+
 * - Un joueur qui ne connaît pas les rituels n'a pas accès au Grimoire des Rituels
 */
export interface UIVisibility {
  /** Afficher l'onglet Pouvoirs */
  showPowersTab: boolean;
  /** Afficher le nom de la Voie */
  showPathwayName: boolean;
  /** Afficher le numéro de Séquence */
  showSequenceNumber: boolean;
  /** Afficher la jauge de Spiritualité */
  showSpiritualityBar: boolean;
  /** Afficher la Digestion */
  showDigestion: boolean;
  /** Afficher le Spirit World */
  showSpiritWorld: boolean;
  /** Afficher le système de Rituels */
  showRituals: boolean;
  /** Afficher le Sefirah Castle */
  showSefirah: boolean;
}

/**
 * Calcule la visibilité de l'interface pour un personnage donné
 * en fonction de ses connaissances acquises.
 */
export function calculateUIVisibility(
  character: Character,
  knowledgeBase: LoreKnowledge[],
): UIVisibility {
  const knowsBeyonders = character.knows_sequences_exist;
  const knowsPathway = hasKnowledge(
    knowledgeBase,
    "pathway_name",
    `pathway_${character.pathway_id}`,
  );
  const knowsRituals = hasKnowledge(
    knowledgeBase,
    "ritual",
    "basic_ritual_knowledge",
  );
  const knowsSpiritWorld = hasKnowledge(
    knowledgeBase,
    "sequence_existence",
    "spirit_world",
  );
  const knowsSefirah = hasKnowledge(
    knowledgeBase,
    "sequence_existence",
    "sefirah_castle",
  );

  return {
    showPowersTab: knowsBeyonders && character.sequence_level <= 9,
    showPathwayName: knowsBeyonders && knowsPathway,
    showSequenceNumber: knowsBeyonders,
    showSpiritualityBar: knowsBeyonders,
    showDigestion: knowsBeyonders && character.potion_consumed,
    showSpiritWorld: knowsSpiritWorld,
    showRituals: knowsRituals,
    showSefirah: knowsSefirah,
  };
}

/**
 * Filtre une liste de connaissances par type.
 * Utile pour afficher toutes les connaissances d'un type donné
 * dans la Mind Map ou le journal.
 */
export function filterKnowledgeByType(
  knowledgeBase: LoreKnowledge[],
  type: KnowledgeType,
): LoreKnowledge[] {
  return knowledgeBase.filter((k) => k.knowledge_type === type);
}

/**
 * Génère un résumé lisible de toutes les connaissances du personnage.
 * Utilisé dans l'onglet "Grimoire" du joueur.
 */
export function generateKnowledgeSummary(
  knowledgeBase: LoreKnowledge[],
): Map<KnowledgeType, LoreKnowledge[]> {
  const summary = new Map<KnowledgeType, LoreKnowledge[]>();

  for (const knowledge of knowledgeBase) {
    const existing = summary.get(knowledge.knowledge_type) ?? [];
    existing.push(knowledge);
    summary.set(knowledge.knowledge_type, existing);
  }

  return summary;
}

/**
 * Noms lisibles des types de connaissance (pour l'UI).
 */
export const KNOWLEDGE_TYPE_LABELS: Record<KnowledgeType, string> = {
  sequence_existence: "Existence des Séquences",
  pathway_name: "Nom de Voie",
  class_name: "Nom de Classe",
  entity_name: "Nom d'Entité",
  ritual: "Rituels",
  language: "Langages Ésotériques",
  organization: "Organisations",
  artifact: "Artéfacts",
  history: "Connaissances Historiques",
  location: "Lieux",
};
