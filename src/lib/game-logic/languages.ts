// ═══════════════════════════════════════════════════════════
// SYSTÈME DE LANGUES — Beyonder's Path
// Gère la lecture/déchiffrement de textes en langues anciennes.
// Lore LOTM : Hermes, Ancient Hermes, Jotun, Elvish, Dragon,
// Abyss — chaque Voie donne accès à certaines langues.
// ═══════════════════════════════════════════════════════════

import type { BookLanguage, LoreKnowledge, SequenceLevel } from "@/types/game";

// ── Métadonnées des langues ──────────────────────────

export interface LanguageInfo {
  id: BookLanguage;
  name: string;
  displayName: string;
  script: string;
  description: string;
  difficulty: number; // 1-10
  /** Séquence minimale requise pour lire (sans connaissance spéciale) */
  minSequence: SequenceLevel;
  /** Voies qui enseignent cette langue naturellement */
  nativePathwayIds: number[];
}

export const LANGUAGES: LanguageInfo[] = [
  {
    id: "modern",
    name: "Intis Moderne",
    displayName: "Intis / Loen Moderne",
    script: "abcdefghijklmnopqrstuvwxyz",
    description: "La langue commune du continent nord. Parlée par tous.",
    difficulty: 1,
    minSequence: 9,
    nativePathwayIds: [],
  },
  {
    id: "hermes",
    name: "Hermes",
    displayName: "Hermes (langue mystique)",
    script: "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψω",
    description:
      "La langue mystique de base utilisée par les Beyonders. Liée aux rituels et aux formules de potions.",
    difficulty: 4,
    minSequence: 8,
    nativePathwayIds: [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
      22,
    ],
  },
  {
    id: "ancient_hermes",
    name: "Ancien Hermes",
    displayName: "Ancient Hermes (proto-langue)",
    script: "𐌀𐌁𐌂𐌃𐌄𐌅𐌆𐌇𐌈𐌉𐌊𐌋𐌌𐌍𐌎𐌏𐌐𐌑𐌒𐌓𐌔𐌕𐌖𐌗",
    description:
      "La langue originelle pré-Cataclysme. Peu de Beyonders peuvent la lire. Liée au Créateur Originel.",
    difficulty: 8,
    minSequence: 4,
    nativePathwayIds: [1, 2, 11, 12],
  },
  {
    id: "jotun",
    name: "Jotun",
    displayName: "Jotun (géants)",
    script: "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛝᛟᛞ",
    description:
      "Langue des géants et des anciens dieux du nord. Requiert une affinité avec les forces primordiales.",
    difficulty: 7,
    minSequence: 5,
    nativePathwayIds: [3, 4, 15, 16],
  },
  {
    id: "elvish",
    name: "Elfique",
    displayName: "Elfique (peuple de la lune)",
    script: "᚛ᚐᚑᚒᚓᚔᚕᚖᚗᚘᚙᚚ᚜",
    description:
      "Langue du peuple éteint des elfes. Liée à la lune et à la nature.",
    difficulty: 6,
    minSequence: 6,
    nativePathwayIds: [5, 6, 17, 18],
  },
  {
    id: "dragon",
    name: "Draconique",
    displayName: "Dragon (ordre ancien)",
    script: "龍鱗火翼天地冥雷風水光闇",
    description:
      "Langue des dragons, la plus ancienne des espèces intelligentes. Chaque mot porte un pouvoir intrinsèque.",
    difficulty: 9,
    minSequence: 3,
    nativePathwayIds: [7, 8, 19, 20],
  },
  {
    id: "abyss",
    name: "Abyssal",
    displayName: "Abyss (langue des profondeurs)",
    script: "⸸⁶₆⁶☠⛧⛤⍟⎊☽☾⏣⏥⏦⏧",
    description:
      "La langue de l'Abysse. Simplement la lire peut corrompre l'esprit. Liée aux Outer Deities.",
    difficulty: 10,
    minSequence: 2,
    nativePathwayIds: [9, 10, 21, 22],
  },
];

// ── Fonctions de déchiffrement ───────────────────────

/**
 * Vérifie si un personnage peut lire une langue donnée.
 */
export function canReadLanguage(
  language: BookLanguage,
  sequenceLevel: SequenceLevel,
  pathwayId: number | null,
  knowledgeBase: LoreKnowledge[],
): { canRead: boolean; comprehension: number; reason: string } {
  if (language === "modern") {
    return { canRead: true, comprehension: 100, reason: "Langue commune." };
  }

  const langInfo = LANGUAGES.find((l) => l.id === language);
  if (!langInfo) {
    return { canRead: false, comprehension: 0, reason: "Langue inconnue." };
  }

  // Vérifier si le joueur a appris cette langue via le lore
  const hasLearned = knowledgeBase.some(
    (k) => k.knowledge_type === "language" && k.knowledge_key === language,
  );

  // Voie native ?
  const isNative =
    pathwayId !== null && langInfo.nativePathwayIds.includes(pathwayId);

  // Calcul de compréhension
  let comprehension = 0;

  if (hasLearned) {
    comprehension = 80 + (9 - sequenceLevel) * 2; // 80-98%
  } else if (isNative && sequenceLevel <= langInfo.minSequence) {
    comprehension = 50 + (langInfo.minSequence - sequenceLevel) * 10;
  } else if (sequenceLevel <= langInfo.minSequence - 2) {
    // Les très puissants Beyonders comprennent un peu tout
    comprehension = 20 + (langInfo.minSequence - sequenceLevel) * 5;
  }

  comprehension = Math.min(100, Math.max(0, comprehension));

  if (comprehension <= 0) {
    return {
      canRead: false,
      comprehension: 0,
      reason: `Vous ne pouvez pas lire le ${langInfo.displayName}. Séquence ${langInfo.minSequence} minimum requise.`,
    };
  }

  return {
    canRead: true,
    comprehension,
    reason: hasLearned
      ? `Vous avez étudié le ${langInfo.displayName}.`
      : isNative
        ? `Votre Voie Beyonder vous confère une affinité avec le ${langInfo.displayName}.`
        : `Votre puissance vous permet de déchiffrer partiellement le ${langInfo.displayName}.`,
  };
}

/**
 * Applique un effet de brouillage à un texte selon la compréhension.
 * 100% → texte clair, 0% → tout remplacé par des glyphes.
 */
export function applyComprehensionFilter(
  text: string,
  comprehension: number,
): string {
  if (comprehension >= 95) return text;

  const langInfo = LANGUAGES.find((l) => l.id === "abyss")!; // fallback glyphs
  const chars = text.split("");

  return chars
    .map((char) => {
      if (char === " " || char === "\n") return char;
      if (Math.random() * 100 < comprehension) return char;
      // Remplacer par un glyphe aléatoire
      const glyphs = langInfo.script;
      return glyphs[Math.floor(Math.random() * glyphs.length)];
    })
    .join("");
}

/**
 * Retourne les informations d'une langue par son ID.
 */
export function getLanguageInfo(id: BookLanguage): LanguageInfo | undefined {
  return LANGUAGES.find((l) => l.id === id);
}

/**
 * Liste les langues qu'un personnage peut lire.
 */
export function getReadableLanguages(
  sequenceLevel: SequenceLevel,
  pathwayId: number | null,
  knowledgeBase: LoreKnowledge[],
): { language: LanguageInfo; comprehension: number }[] {
  return LANGUAGES.map((lang) => {
    const check = canReadLanguage(
      lang.id,
      sequenceLevel,
      pathwayId,
      knowledgeBase,
    );
    return { language: lang, comprehension: check.comprehension };
  })
    .filter((r) => r.comprehension > 0)
    .sort((a, b) => b.comprehension - a.comprehension);
}

/**
 * Calcule le risque mental de lire un texte dans une langue dangereuse.
 * L'Abyssal et le Draconique peuvent blesser l'esprit.
 */
export function getReadingMentalRisk(
  language: BookLanguage,
  comprehension: number,
): number {
  const langInfo = LANGUAGES.find((l) => l.id === language);
  if (!langInfo) return 0;

  if (langInfo.difficulty <= 5) return 0;

  // Plus la langue est difficile et moins on la comprend, plus c'est dangereux
  const incomprehension = 100 - comprehension;
  const baseDanger = langInfo.difficulty - 5;

  return Math.round(baseDanger * (incomprehension / 100) * 2);
}
