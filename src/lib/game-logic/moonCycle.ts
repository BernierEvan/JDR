// ═══════════════════════════════════════════════════════════
// CYCLE LUNAIRE — Beyonder's Path
// Gestion automatique des phases de lune.
// Lore LOTM : la pleine lune augmente l'activité surnaturelle,
// la Crimson Moon est un événement catastrophique.
// ═══════════════════════════════════════════════════════════

import type { MoonPhase } from "@/types/game";

/** Ordre des phases de lune standard */
const MOON_CYCLE: MoonPhase[] = ["new", "waxing", "full", "waning"];

/** Durée de chaque phase en rounds de jeu (configurable par le MJ) */
const DEFAULT_PHASE_DURATION_ROUNDS = 30;

/**
 * Calcule la phase de lune suivante dans le cycle normal.
 * La Crimson Moon n'apparaît jamais naturellement — elle est
 * déclenchée uniquement par le MJ.
 */
export function getNextMoonPhase(current: MoonPhase): MoonPhase {
  if (current === "crimson") {
    // Après une Crimson Moon, retour à la nouvelle lune
    return "new";
  }
  const currentIndex = MOON_CYCLE.indexOf(current);
  const nextIndex = (currentIndex + 1) % MOON_CYCLE.length;
  return MOON_CYCLE[nextIndex];
}

/**
 * Effets de la phase lunaire sur le jeu.
 * Ces valeurs sont des modificateurs appliqués automatiquement.
 */
export interface MoonEffects {
  /** Modificateur de risque rituel (multiplicateur) */
  ritualRiskModifier: number;
  /** Modificateur de stabilité mentale (ajouté à la perte) */
  mentalStabilityModifier: number;
  /** Modificateur de puissance du Spirit World */
  spiritWorldIntensity: number;
  /** Activité surnaturelle accrue */
  supernaturalActivity: "low" | "normal" | "high" | "extreme";
  /** Description narrative pour le MJ */
  narrativeDescription: string;
  /** Filtre CSS ambiant */
  ambientFilter: string;
}

/**
 * Retourne les effets mécaniques de la phase de lune actuelle.
 *
 * Lore LOTM :
 * - Nouvelle lune : calme relatif
 * - Croissante : activité montante
 * - Pleine lune : maximum d'activité surnaturelle, rituels renforcés
 * - Crimson Moon : catastrophe — Evil Spirits en furie, risques maximaux
 * - Décroissante : retour au calme
 */
export function getMoonEffects(phase: MoonPhase): MoonEffects {
  switch (phase) {
    case "new":
      return {
        ritualRiskModifier: 0.8,
        mentalStabilityModifier: 0,
        spiritWorldIntensity: 0.5,
        supernaturalActivity: "low",
        narrativeDescription:
          "La nuit est profonde et silencieuse. Le voile entre les mondes est épais.",
        ambientFilter: "brightness(0.9)",
      };

    case "waxing":
      return {
        ritualRiskModifier: 1.0,
        mentalStabilityModifier: -2,
        spiritWorldIntensity: 0.8,
        supernaturalActivity: "normal",
        narrativeDescription:
          "La lune croît. Les ombres s'allongent et murmurent.",
        ambientFilter: "brightness(0.95) saturate(1.05)",
      };

    case "full":
      return {
        ritualRiskModifier: 1.3,
        mentalStabilityModifier: -5,
        spiritWorldIntensity: 1.2,
        supernaturalActivity: "high",
        narrativeDescription:
          "La pleine lune baigne tout de sa lumière argentée. Le Spirit World frémit. Les Evil Spirits sont plus actifs.",
        ambientFilter: "brightness(1.1) saturate(1.1) contrast(1.05)",
      };

    case "crimson":
      return {
        ritualRiskModifier: 2.0,
        mentalStabilityModifier: -15,
        spiritWorldIntensity: 2.0,
        supernaturalActivity: "extreme",
        narrativeDescription:
          "LA LUNE ÉCARLATE se lève. Le sang teinte le ciel. Les barrières entre les mondes se fissurent. Tous les Beyonders ressentent une pression écrasante.",
        ambientFilter:
          "brightness(0.8) saturate(1.5) hue-rotate(-10deg) contrast(1.2)",
      };

    case "waning":
      return {
        ritualRiskModifier: 0.9,
        mentalStabilityModifier: -1,
        spiritWorldIntensity: 0.7,
        supernaturalActivity: "low",
        narrativeDescription:
          "La lune décroît. Le calme revient, mais les échos des nuits passées persistent.",
        ambientFilter: "brightness(0.93)",
      };
  }
}

/**
 * Icône/emoji représentant la phase de lune (pour l'UI).
 */
export function getMoonPhaseIcon(phase: MoonPhase): string {
  switch (phase) {
    case "new":
      return "🌑";
    case "waxing":
      return "🌓";
    case "full":
      return "🌕";
    case "crimson":
      return "🔴";
    case "waning":
      return "🌗";
  }
}

/**
 * Nom lisible de la phase de lune.
 */
export function getMoonPhaseName(phase: MoonPhase): string {
  switch (phase) {
    case "new":
      return "Nouvelle Lune";
    case "waxing":
      return "Lune Croissante";
    case "full":
      return "Pleine Lune";
    case "crimson":
      return "Lune Écarlate";
    case "waning":
      return "Lune Décroissante";
  }
}
