// ═══════════════════════════════════════════════════════════
// SYSTÈME DE COMBAT D20 — Beyonder's Path
// Mécanique de combat basée sur le D20 avec bonus MJ,
// malus de santé mentale, et narration automatique.
// ═══════════════════════════════════════════════════════════

import type { DiceResult, SequenceLevel } from "@/types/game";
import { getMentalDiceMalus } from "./mentalHealth";

// ── Lanceur de dés ──────────────────────────────────────

/**
 * Lance un D20 pur (résultat entre 1 et 20).
 * Utilise crypto.getRandomValues() pour un vrai aléatoire.
 */
export function rollD20(): number {
  if (typeof window !== "undefined" && window.crypto) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return (array[0] % 20) + 1;
  }
  // Fallback côté serveur
  return Math.floor(Math.random() * 20) + 1;
}

/**
 * Effectue un jet de dé complet avec tous les modificateurs.
 *
 * @param gmBonus - Bonus/malus ajouté par le MJ
 * @param mentalStability - Stabilité mentale du personnage
 * @param sequenceLevel - Séquence actuelle (pour bonus de puissance)
 * @returns Résultat détaillé du jet
 */
export function performDiceRoll(
  gmBonus: number = 0,
  mentalStability: number = 100,
  sequenceLevel: SequenceLevel = 9,
): DiceResult {
  const base = rollD20();
  const mentalMalus = getMentalDiceMalus(mentalStability);

  // Bonus de séquence : les Beyonders puissants ont un avantage naturel
  // Séquence 9 : +0, Séquence 5 : +2, Séquence 1 : +5, Séquence 0 : +7
  const sequenceBonus = Math.max(0, Math.floor((9 - sequenceLevel) * 0.7));

  const totalBonus = gmBonus + mentalMalus + sequenceBonus;
  const total = Math.max(1, base + totalBonus); // Minimum 1

  return {
    base,
    bonus: totalBonus,
    total,
    is_critical_success: base === 20,
    is_critical_fail: base === 1,
    mental_malus: mentalMalus,
  };
}

// ── Interprétation du résultat ──────────────────────────

interface DiceInterpretation {
  outcome:
    | "critical_success"
    | "success"
    | "partial"
    | "failure"
    | "critical_failure";
  label: string;
  color: string;
}

/**
 * Interprète le résultat d'un jet par rapport à un seuil de difficulté.
 *
 * Seuils standards :
 * - Facile : 5
 * - Moyen : 10
 * - Difficile : 15
 * - Très difficile : 18
 * - Quasi-impossible : 20+
 *
 * @param result - Résultat du jet
 * @param difficulty - Seuil de difficulté fixé par le MJ
 */
export function interpretResult(
  result: DiceResult,
  difficulty: number,
): DiceInterpretation {
  // Critique naturel (dé = 20) → succès spectaculaire
  if (result.is_critical_success) {
    return {
      outcome: "critical_success",
      label: "Succès Critique !",
      color: "#c9a227", // Or
    };
  }

  // Échec critique naturel (dé = 1) → catastrophe
  if (result.is_critical_fail) {
    return {
      outcome: "critical_failure",
      label: "Échec Critique...",
      color: "#8b0000", // Rouge sang
    };
  }

  const margin = result.total - difficulty;

  if (margin >= 5) {
    return {
      outcome: "success",
      label: "Réussite",
      color: "#2d5016", // Vert
    };
  }

  if (margin >= 0) {
    return {
      outcome: "partial",
      label: "Réussite Partielle",
      color: "#8b6914", // Bronze
    };
  }

  return {
    outcome: "failure",
    label: "Échec",
    color: "#5c3d1e", // Brun foncé
  };
}

// ── Système d'initiative ────────────────────────────────

interface InitiativeEntry {
  characterId: string;
  characterName: string;
  initiative: number;
  sequenceLevel: SequenceLevel;
}

/**
 * Calcule l'ordre d'initiative pour un round de combat.
 * Les Beyonders de Séquence plus basse (plus puissants)
 * agissent plus tôt naturellement.
 *
 * @param participants - Liste des personnages impliqués
 * @returns Liste triée par initiative décroissante
 */
export function calculateInitiativeOrder(
  participants: Array<{
    characterId: string;
    characterName: string;
    sequenceLevel: SequenceLevel;
    mentalStability: number;
    gmBonus?: number;
  }>,
): InitiativeEntry[] {
  return participants
    .map((p) => {
      const roll = performDiceRoll(
        p.gmBonus ?? 0,
        p.mentalStability,
        p.sequenceLevel,
      );
      return {
        characterId: p.characterId,
        characterName: p.characterName,
        initiative: roll.total,
        sequenceLevel: p.sequenceLevel,
      };
    })
    .sort((a, b) => {
      // Tri par initiative décroissante
      if (b.initiative !== a.initiative) return b.initiative - a.initiative;
      // En cas d'égalité, la Séquence la plus basse passe en premier
      return a.sequenceLevel - b.sequenceLevel;
    });
}
