// ═══════════════════════════════════════════════════════════
// SYSTÈME D'ACTING & DIGESTION — Beyonder's Path
// Gère la progression de la digestion des potions Beyonder
// via l'Acting Method (interprétation du rôle de la Séquence).
// ═══════════════════════════════════════════════════════════

import type { SequenceLevel } from "@/types/game";

/**
 * Table de base de digestion par Séquence.
 * Plus la Séquence est haute (numéro bas), plus la digestion
 * requiert un effort prolongé d'Acting.
 *
 * Lore LOTM : L'Acting Method inventée par Klein Moretti
 * consiste à incarner le rôle associé à sa Séquence pour
 * digérer la potion plus efficacement et réduire le risque
 * de perte de contrôle.
 */
const DIGESTION_BASE_DAYS: Record<number, number> = {
  9: 14, // ~2 semaines pour digérer une potion Séq. 9
  8: 30, // ~1 mois
  7: 60, // ~2 mois
  6: 120, // ~4 mois
  5: 240, // ~8 mois
  4: 365, // ~1 an
  3: 730, // ~2 ans
  2: 1460, // ~4 ans
  1: 3650, // ~10 ans (théorique, réduit par Acting)
};

/**
 * Calcule la progression de digestion gagnée par une action d'Acting.
 *
 * Le MJ attribue des "points d'Acting" quand le joueur incarne
 * correctement le rôle de sa Séquence. Ce calcul convertit ces
 * points en progression de digestion (0-100%).
 *
 * @param sequenceLevel - Séquence actuelle
 * @param actingPoints - Points attribués par le MJ (1-10)
 * @param isExceptionalRoleplay - Le MJ a jugé l'Acting exceptionnel
 * @returns Progression gagnée en pourcentage
 */
export function calculateDigestionProgress(
  sequenceLevel: SequenceLevel,
  actingPoints: number,
  isExceptionalRoleplay: boolean = false,
): number {
  // Points de base par action d'Acting
  // Séquence 9 : chaque point d'Acting = ~1.5% de digestion
  // Séquence 1 : chaque point d'Acting = ~0.1% de digestion
  const baseDays = DIGESTION_BASE_DAYS[sequenceLevel] ?? 14;

  // On considère qu'un "point d'Acting" équivaut à ~1 jour de digestion naturelle
  const progressPerPoint = 100 / baseDays;

  let totalProgress = actingPoints * progressPerPoint;

  // Bonus exceptionnel : ×2.5 pour un roleplay particulièrement
  // fidèle au concept de la Séquence (décidé par le MJ)
  if (isExceptionalRoleplay) {
    totalProgress *= 2.5;
  }

  // Arrondi à 1 décimale, minimum 0.1%
  return Math.max(0.1, Math.round(totalProgress * 10) / 10);
}

/**
 * Calcule les jours restants estimés avant digestion complète.
 *
 * @param sequenceLevel - Séquence actuelle
 * @param currentProgress - Progression actuelle (0-100%)
 * @returns Estimation en jours (jeu, pas réels)
 */
export function estimateRemainingDigestionDays(
  sequenceLevel: SequenceLevel,
  currentProgress: number,
): number {
  const baseDays = DIGESTION_BASE_DAYS[sequenceLevel] ?? 14;
  const remainingPercent = Math.max(0, 100 - currentProgress);
  return Math.ceil((remainingPercent / 100) * baseDays);
}

/**
 * Vérifie si un personnage est prêt pour une montée en Séquence.
 *
 * Conditions requises :
 * 1. La potion actuelle est consommée
 * 2. La digestion est à 100%
 * 3. La stabilité mentale est > 50 (pas en état critique)
 *
 * Le MJ peut ignorer ces conditions (il est Dieu).
 */
export function isReadyForSequenceUpgrade(
  potionConsumed: boolean,
  digestionProgress: number,
  mentalStability: number,
): { ready: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (!potionConsumed) {
    reasons.push("Aucune potion de la Séquence actuelle n'a été consommée.");
  }

  if (digestionProgress < 100) {
    reasons.push(
      `Digestion incomplète : ${digestionProgress}%. ` +
        "Continuer l'Acting Method pour digérer entièrement la potion.",
    );
  }

  if (mentalStability <= 50) {
    reasons.push(
      `Stabilité mentale critique : ${mentalStability}%. ` +
        "Risque significatif de perte de contrôle lors de la montée.",
    );
  }

  return {
    ready: reasons.length === 0,
    reasons,
  };
}

/**
 * Génère une entrée de journal d'Acting pour le personnage.
 * Le joueur peut écrire ses notes de roleplay ici.
 */
export function formatActingJournalEntry(
  date: string,
  description: string,
  pointsGained: number,
): string {
  return `[${date}] (+${pointsGained}pts) ${description}\n`;
}
