// ═══════════════════════════════════════════════════════════
// STABILITÉ MENTALE — Beyonder's Path
// Calcul des effets de santé mentale selon les seuils.
// Applique des malus aux jets, distorsions visuelles, etc.
// ═══════════════════════════════════════════════════════════

import type { MentalEffect } from "@/types/game";

/**
 * Calcule les effets de santé mentale en fonction du seuil.
 *
 * Lore LOTM : les Beyonders qui perdent leur stabilité mentale
 * commencent à percevoir des choses qui n'existent pas,
 * puis finissent par perdre le contrôle et devenir des Evil Spirits.
 *
 * @param stability - Niveau de stabilité mentale (0-100)
 * @returns Liste des effets à appliquer
 */
export function getMentalEffects(stability: number): MentalEffect[] {
  const effects: MentalEffect[] = [];

  // 76-100 : Aucun effet — le personnage est stable
  if (stability > 75) {
    return effects;
  }

  // 51-75 : Effets légers — hallucinations mineures
  if (stability > 50) {
    effects.push({
      type: "hallucination",
      description: "Des ombres se déplacent au coin de vos yeux...",
      cssFilter: "blur(0.5px) contrast(1.1)",
    });
    effects.push({
      type: "dice_malus",
      value: -1,
    });
    return effects;
  }

  // 26-50 : Effets modérés — voix, distorsions visuelles
  if (stability > 25) {
    effects.push({
      type: "hallucination",
      description: "Des voix murmurent votre véritable nom...",
      cssFilter: "blur(1px) hue-rotate(10deg)",
    });
    effects.push({
      type: "dice_malus",
      value: -3,
    });
    effects.push({
      type: "visual_glitch",
      intensity: "medium",
    });
    return effects;
  }

  // 1-25 : Effets sévères — la réalité se déchire
  if (stability > 0) {
    effects.push({
      type: "hallucination",
      description:
        "La réalité se fissure autour de vous. Des visages impossibles apparaissent dans les reflets.",
      cssFilter: "blur(2px) hue-rotate(30deg) contrast(1.3)",
    });
    effects.push({
      type: "dice_malus",
      value: -5,
    });
    effects.push({
      type: "visual_glitch",
      intensity: "heavy",
    });
    effects.push({
      type: "screen_corruption",
      level: "warning",
    });
    return effects;
  }

  // 0 : Perte de contrôle totale — transformation en Evil Spirit
  effects.push({
    type: "loss_of_control",
    description:
      "PERTE DE CONTRÔLE — Votre conscience se dissout dans un maelström de folie. Le Beyonder devient un Evil Spirit.",
  });
  effects.push({
    type: "character_death_transformation",
  });

  return effects;
}

/**
 * Calcule le malus total aux jets de dés dû à la stabilité mentale.
 * Utilisé dans le système de combat.
 */
export function getMentalDiceMalus(stability: number): number {
  const effects = getMentalEffects(stability);
  const malusEffect = effects.find((e) => e.type === "dice_malus");
  return malusEffect?.value ?? 0;
}

/**
 * Calcule le filtre CSS cumulatif à appliquer à l'écran du joueur.
 * Retourne une chaîne de filtres CSS prête à l'emploi.
 */
export function getMentalCSSFilter(stability: number): string {
  const effects = getMentalEffects(stability);
  const filterEffect = effects.find((e) => e.type === "hallucination");
  return filterEffect?.cssFilter ?? "none";
}

/**
 * Détermine si le personnage est en perte de contrôle.
 */
export function isLosingControl(stability: number): boolean {
  return stability <= 0;
}

/**
 * Détermine le niveau de glitch visuel à afficher.
 * Retourne null si aucun glitch.
 */
export function getGlitchIntensity(
  stability: number,
): "low" | "medium" | "heavy" | null {
  if (stability > 75) return null;
  if (stability > 50) return "low";
  if (stability > 25) return "medium";
  return "heavy";
}

/**
 * Calcule la perte de stabilité mentale lors d'un événement traumatique.
 * Le MJ définit la base, ce calcul ajuste selon la Séquence du personnage.
 * Les Beyonders de basse Séquence (puissants) résistent mieux.
 *
 * @param baseLoss - Perte de base définie par le MJ
 * @param sequenceLevel - Séquence du personnage (9 = faible, 0 = divin)
 * @returns Perte ajustée
 */
export function calculateMentalLoss(
  baseLoss: number,
  sequenceLevel: number,
): number {
  // Les séquences basses résistent mieux au choc mental
  // Séquence 9 : ×1.0 (aucune résistance)
  // Séquence 5 : ×0.7
  // Séquence 1 : ×0.3
  // Séquence 0 : ×0.1 (quasi-immunité)
  const resistanceFactor = 1 - (9 - sequenceLevel) * 0.1;
  return Math.max(1, Math.round(baseLoss * Math.max(0.1, resistanceFactor)));
}
