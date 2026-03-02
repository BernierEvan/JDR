// ═══════════════════════════════════════════════════════════
// ForbiddenWordDetector — Détecteur de mots interdits
// Dans l'univers LOTM, prononcer le vrai nom d'une entité
// supérieure peut attirer son attention. Le même principe
// s'applique aux mots liés aux Pillers Pathway, aux dieux,
// et au Sefirot. Le MJ peut configurer les mots interdits.
// ═══════════════════════════════════════════════════════════

// ── Mots interdits par défaut (lore LOTM) ────────────

export interface ForbiddenWord {
  word: string;
  /** Regex pattern — si fourni, utilisé à la place du mot exact */
  pattern?: string;
  /** Risque associé (0-10) */
  dangerLevel: number;
  /** Description de ce qui se passe si prononcé */
  consequence: string;
  /** Entité liée */
  entity?: string;
  /** Si true, la détection est insensible à la casse */
  caseInsensitive: boolean;
}

/**
 * Mots interdits lore-canon (Lord of the Mysteries).
 * Le MJ peut ajouter des mots personnalisés en plus de ceux-ci.
 */
export const DEFAULT_FORBIDDEN_WORDS: ForbiddenWord[] = [
  {
    word: "Amon",
    dangerLevel: 9,
    consequence:
      "Le Trompeur se tourne vers vous. Quelque chose vous observe à travers le temps.",
    entity: "Amon — Angel of Time",
    caseInsensitive: true,
  },
  {
    word: "Adam",
    dangerLevel: 10,
    consequence:
      "Le Miracle Unique sourit. Votre libre arbitre vacille un instant.",
    entity: "Adam — The Unique One",
    caseInsensitive: true,
  },
  {
    word: "Zaratul",
    dangerLevel: 8,
    consequence:
      "Les ombres s'épaississent. Un murmure ancien traverse votre esprit.",
    entity: "Zaratul — Antigonus Descendant",
    caseInsensitive: true,
  },
  {
    word: "Pluie Brouillard Gris",
    pattern: "pluie.*brouillard|brouillard.*gris|grey.*fog|gray.*fog",
    dangerLevel: 6,
    consequence: "Le brouillard s'épaissit imperceptiblement autour de vous.",
    entity: "Le Brouillard Gris",
    caseInsensitive: true,
  },
  {
    word: "Séfirot",
    pattern: "sefirot|sephirot|séfirot",
    dangerLevel: 7,
    consequence: "L'espace tremble. Vous sentez le regard d'un trône vide.",
    entity: "Le Château Séfirot",
    caseInsensitive: true,
  },
  {
    word: "Original Creator",
    pattern: "original\\s*creator|créateur\\s*originel",
    dangerLevel: 10,
    consequence:
      "Le néant frémit. Une conscience incompréhensible effleure la vôtre.",
    entity: "The Original Creator",
    caseInsensitive: true,
  },
  {
    word: "Outer Deity",
    pattern: "outer\\s*deit|divinité.*extérieure|dieu.*extérieur",
    dangerLevel: 8,
    consequence:
      "Les étoiles tremblent. Quelque chose au-delà du ciel a entendu.",
    entity: "Outer Deities",
    caseInsensitive: true,
  },
  {
    word: "Dieu-Mère de la Terre",
    pattern: "mère.*terre|mother.*earth|goddess.*earth",
    dangerLevel: 9,
    consequence:
      "La terre vibre sous vos pieds. Des racines invisibles cherchent votre chair.",
    entity: "Mother Goddess of the Earth",
    caseInsensitive: true,
  },
  {
    word: "Pilier",
    pattern: "pilier|pillar\\b",
    dangerLevel: 5,
    consequence: "Un vertige cosmique vous saisit brièvement.",
    entity: "Les Piliers de l'univers",
    caseInsensitive: true,
  },
  {
    word: "Lotm",
    pattern: "\\blotm\\b|lord.*of.*mysteries|seigneur.*mystères",
    dangerLevel: 10,
    consequence:
      "Le Brouillard Gris au-dessus de la mer Sombre s'agite. Toute la réalité frissonne.",
    entity: "Lord of the Mysteries",
    caseInsensitive: true,
  },
];

// ── Résultat d'analyse ───────────────────────────────

export interface ForbiddenWordMatch {
  word: ForbiddenWord;
  position: number;
  matchedText: string;
}

// ── Fonctions de détection ───────────────────────────

/**
 * Analyse un texte pour y détecter les mots interdits.
 * Retourne la liste des occurrences trouvées, triées par dangerLevel desc.
 */
export function detectForbiddenWords(
  text: string,
  forbiddenWords: ForbiddenWord[] = DEFAULT_FORBIDDEN_WORDS,
): ForbiddenWordMatch[] {
  const matches: ForbiddenWordMatch[] = [];

  for (const fw of forbiddenWords) {
    const flags = fw.caseInsensitive ? "gi" : "g";
    const pattern = fw.pattern
      ? new RegExp(fw.pattern, flags)
      : new RegExp(`\\b${escapeRegex(fw.word)}\\b`, flags);

    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      matches.push({
        word: fw,
        position: match.index,
        matchedText: match[0],
      });
    }
  }

  // Dédupliquer par position + trier par danger décroissant
  const unique = matches.reduce<ForbiddenWordMatch[]>((acc, m) => {
    const exists = acc.find(
      (a) => a.position === m.position && a.word.word === m.word.word,
    );
    if (!exists) acc.push(m);
    return acc;
  }, []);

  return unique.sort((a, b) => b.word.dangerLevel - a.word.dangerLevel);
}

/**
 * Vérifie rapidement si un texte contient au moins un mot interdit.
 * Plus performant que detectForbiddenWords pour une vérification boolean.
 */
export function containsForbiddenWord(
  text: string,
  forbiddenWords: ForbiddenWord[] = DEFAULT_FORBIDDEN_WORDS,
): boolean {
  for (const fw of forbiddenWords) {
    const flags = fw.caseInsensitive ? "i" : "";
    const pattern = fw.pattern
      ? new RegExp(fw.pattern, flags)
      : new RegExp(`\\b${escapeRegex(fw.word)}\\b`, flags);

    if (pattern.test(text)) return true;
  }
  return false;
}

/**
 * Censure les mots interdits dans un texte avec des glyphes mystiques.
 * Utile pour l'affichage dans le chat quand le MJ active la censure.
 */
export function censorForbiddenWords(
  text: string,
  forbiddenWords: ForbiddenWord[] = DEFAULT_FORBIDDEN_WORDS,
): string {
  let result = text;

  for (const fw of forbiddenWords) {
    const flags = fw.caseInsensitive ? "gi" : "g";
    const pattern = fw.pattern
      ? new RegExp(fw.pattern, flags)
      : new RegExp(`\\b${escapeRegex(fw.word)}\\b`, flags);

    result = result.replace(pattern, (match) => {
      // Remplacer par des symboles mystiques de même longueur
      const glyphs = "̷̴̶̸̨̧̢̡̛̙̘̗̖̰̱̲̳̹̺̻̼";
      return Array.from(
        { length: match.length },
        () => glyphs[Math.floor(Math.random() * glyphs.length)],
      ).join("");
    });
  }

  return result;
}

/**
 * Calcule le niveau de danger total d'un message.
 * Retourne 0 si aucun mot interdit détecté.
 */
export function calculateMessageDanger(
  text: string,
  forbiddenWords: ForbiddenWord[] = DEFAULT_FORBIDDEN_WORDS,
): number {
  const matches = detectForbiddenWords(text, forbiddenWords);
  if (matches.length === 0) return 0;

  // Le danger total est le max individuel + bonus pour multiples occurrences
  const maxDanger = Math.max(...matches.map((m) => m.word.dangerLevel));
  const multipleBonus = Math.min(3, matches.length - 1);

  return Math.min(10, maxDanger + multipleBonus);
}

// ── Utilitaire ───────────────────────────────────────

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
