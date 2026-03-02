// ═══════════════════════════════════════════════════════════════════════
// PATHWAYS DATA — Les 22 Voies Beyonder Standard (Lord of the Mysteries)
// Source : https://lordofthemysteries.fandom.com/wiki/Pathway
// Données wiki-accurate : noms de séquence officiels, groupes Above the
// Sequence, voies adjacentes (neighbouring).
// ═══════════════════════════════════════════════════════════════════════

import type { Pathway, SequenceData, AbilityData } from "@/types/game";

/**
 * Table de base pour la digestion (en jours in-game).
 * La durée augmente exponentiellement vers les séquences hautes.
 */
const DIGESTION_DAYS: Record<number, number> = {
  9: 14,
  8: 30,
  7: 60,
  6: 120,
  5: 240,
  4: 500,
  3: 1000,
  2: 1825,
  1: 3650,
  0: 7300,
};

/** Coût en spiritualité croissant par séquence */
const SPIRIT_COST: Record<number, number> = {
  9: 5,
  8: 10,
  7: 20,
  6: 40,
  5: 80,
  4: 150,
  3: 300,
  2: 500,
  1: 1000,
  0: 2000,
};

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

function seq(
  level: number,
  name: string,
  abilities: AbilityData[],
): SequenceData {
  return {
    level: level as SequenceData["level"],
    name,
    abilities,
    spirituality_cost: SPIRIT_COST[level] ?? 0,
    digestion_base: DIGESTION_DAYS[level] ?? 0,
  };
}

function ability(
  name: string,
  description: string,
  cost = 5,
  cooldown = 0,
): AbilityData {
  return {
    name,
    description,
    spirituality_cost: cost,
    cooldown_rounds: cooldown,
  };
}

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: LORD OF MYSTERIES (Pillar)
//  Sefirah: Sefirah Castle
//  Pathways: Fool, Error, Door
// ═══════════════════════════════════════════════════════════════════════

// 1 — FOOL PATHWAY
// Adjacent: Error, Door (same Above the Sequence group)

const foolPathway: Pathway = {
  id: 1,
  name: "Voie du Fou",
  god_name: "Le Fou (Lord of Mysteries)",
  domain: "Tromperie, Marionnettes, Miracles, Mystères",
  color_hex: "#C9A227",
  adjacent_pathway_ids: [2, 3],
  description:
    "La voie de ceux qui marchent entre les mystères, maîtres du déguisement, de la manipulation et des miracles. Au sommet se trouve le Seigneur des Mystères.",
  sequences: [
    seq(9, "Seer", [
      ability(
        "Divination",
        "Divination par pendule, interprétation des rêves et méditation.",
        3,
      ),
      ability(
        "Spirit Vision",
        "Perçoit le monde spirituel et les auras émotionnelles.",
        2,
      ),
    ]),
    seq(8, "Clown", [
      ability(
        "Distorsion faciale",
        "Modification temporaire des traits du visage.",
        8,
      ),
      ability(
        "Performance",
        "Maîtrise du spectacle, agilité surnaturelle, misdirection.",
        5,
      ),
    ]),
    seq(7, "Magician", [
      ability("Flame Jump", "Téléportation dans les flammes.", 15, 1),
      ability("Air Bullet", "Comprime l'air en projectiles invisibles.", 10),
    ]),
    seq(6, "Faceless", [
      ability(
        "Transformation complète",
        "Adopte parfaitement l'apparence et les pouvoirs d'une autre personne.",
        30,
        3,
      ),
      ability(
        "Creeping Hunger",
        "Utilise les capacités d'esprits scellés dans un gant.",
        35,
        2,
      ),
    ]),
    seq(5, "Marionettist", [
      ability(
        "Fils de marionnette",
        "Contrôle temporaire d'un être vivant ou mort.",
        60,
        3,
      ),
      ability(
        "Paper Figurine Substitution",
        "Redirige les dégâts vers une figurine de papier.",
        50,
        5,
      ),
    ]),
    seq(4, "Bizarro Sorcerer", [
      ability(
        "Grafting",
        "Greffe des capacités d'un Beyonder à un autre.",
        120,
        8,
      ),
      ability(
        "Beyonder Ability Theft",
        "Dérobe temporairement les pouvoirs d'un ennemi.",
        100,
        6,
      ),
    ]),
    seq(3, "Scholar of Yore", [
      ability(
        "Historical Projection",
        "Invoque des personnages ou objets du passé.",
        250,
        10,
      ),
      ability(
        "Manipulation du destin",
        "Altère les fils du destin autour d'une cible.",
        200,
        8,
      ),
    ]),
    seq(2, "Miracle Invoker", [
      ability(
        "Miracle",
        "Réalise un miracle en puisant dans les règles du monde.",
        400,
        15,
      ),
      ability("Paper Angel", "Invoque un ange de papier quasi-divin.", 350, 10),
    ]),
    seq(1, "Attendant of Mysteries", [
      ability(
        "Authority of Mysteries",
        "Commande aux lois du mystère et du destin.",
        800,
      ),
      ability(
        "Sefirah Castle Connection",
        "Lien direct au Château Sefirah.",
        600,
      ),
    ]),
    seq(0, "Fool", [
      ability(
        "Divinité — Lord of Mysteries",
        "Puissance divine absolue sur les mystères, le destin et la tromperie.",
        2000,
      ),
    ]),
  ],
};

// 2 — ERROR PATHWAY
// Adjacent: Fool, Door

const errorPathway: Pathway = {
  id: 2,
  name: "Voie de l'Erreur",
  god_name: "Le Fou (Lord of Mysteries)",
  domain: "Vol, Parasitisme, Tromperie, Temps",
  color_hex: "#4A0E0E",
  adjacent_pathway_ids: [1, 3],
  description:
    "La voie des voleurs et parasites, experts en tromperie et manipulation du temps. Voisine du Fou.",
  sequences: [
    seq(9, "Marauder", [
      ability("Theft", "Vole des objets avec une dextérité surnaturelle.", 3),
      ability("Trap Detection", "Perçoit les pièges et les dangers cachés.", 2),
    ]),
    seq(8, "Swindler", [
      ability(
        "Disguise",
        "Déguisement convaincant et changement d'identité.",
        8,
      ),
      ability(
        "Perfect Lie",
        "Mensonge indétectable par les moyens normaux.",
        10,
        3,
      ),
    ]),
    seq(7, "Cryptologist", [
      ability(
        "Code Breaking",
        "Déchiffre tous les codes et langages secrets.",
        15,
      ),
      ability(
        "Information Concealment",
        "Cache des informations dans des objets ou des esprits.",
        12,
      ),
    ]),
    seq(6, "Prometheus", [
      ability(
        "Flame Steal",
        "Vole le feu (énergie, pouvoir) d'une source.",
        35,
        3,
      ),
      ability(
        "Knowledge Gift",
        "Transmet instantanément un savoir à un allié.",
        30,
        5,
      ),
    ]),
    seq(5, "Dream Stealer", [
      ability(
        "Dream Invasion",
        "Pénètre et manipule les rêves d'une cible.",
        60,
        5,
      ),
      ability(
        "Ability Steal",
        "Vole temporairement une capacité Beyonder.",
        70,
        8,
      ),
    ]),
    seq(4, "Parasite", [
      ability(
        "Parasitism",
        "Parasite un hôte, absorbant ses capacités.",
        120,
        5,
      ),
      ability(
        "Body Swap",
        "Échange temporaire de corps avec une cible.",
        100,
        8,
      ),
    ]),
    seq(3, "Mentor of Deceit", [
      ability(
        "Grand Deception",
        "Altère la perception de la réalité pour une zone entière.",
        250,
        12,
      ),
      ability(
        "Identity Devouring",
        "Copie complètement une personne.",
        200,
        10,
      ),
    ]),
    seq(2, "Trojan Horse of Destiny", [
      ability("Destiny Parasitism", "Parasite le destin d'un être.", 450),
      ability("Existence Theft", "Vole l'existence même d'une cible.", 400),
    ]),
    seq(1, "Worm of Time", [
      ability("Time Authority", "Manipule le temps à volonté.", 800),
      ability("Time Parasitism", "Parasite le flux temporel lui-même.", 700),
    ]),
    seq(0, "Error", [
      ability(
        "Divinité — Error",
        "Puissance divine absolue sur l'erreur, le vol et le temps.",
        2000,
      ),
    ]),
  ],
};

// 3 — DOOR PATHWAY
// Adjacent: Fool, Error

const doorPathway: Pathway = {
  id: 3,
  name: "Voie de la Porte",
  god_name: "Le Fou (Lord of Mysteries)",
  domain: "Espace, Dimensions, Voyage, Secrets",
  color_hex: "#6B4E2A",
  adjacent_pathway_ids: [1, 2],
  description:
    "La voie des voyageurs dimensionnels et des maîtres de l'espace. Ils ouvrent les portes entre les mondes.",
  sequences: [
    seq(9, "Apprentice", [
      ability("Spirit Vision", "Perçoit les auras et les traces Beyonder.", 3),
      ability("Spell Casting", "Lancements de sorts rituels de base.", 5),
    ]),
    seq(8, "Trickmaster", [
      ability(
        "Spell Enhancement",
        "Sorts plus puissants et plus variés.",
        10,
        1,
      ),
      ability("Counter Spell", "Annule un sort ennemi.", 8, 2),
    ]),
    seq(7, "Astrologer", [
      ability(
        "Astrology",
        "Divination par les étoiles, précise et fiable.",
        18,
        3,
      ),
      ability("Star of Lightning", "Invoque la foudre stellaire.", 20, 2),
    ]),
    seq(6, "Scribe", [
      ability(
        "Spell Recording",
        "Enregistre et reproduit les sorts observés.",
        35,
        3,
      ),
      ability("Quick Cast", "Lance des sorts sans rituel.", 30, 1),
    ]),
    seq(5, "Traveler", [
      ability(
        "Teleportation",
        "Téléportation instantanée vers un lieu connu.",
        60,
        3,
      ),
      ability(
        "Dimensional Travel",
        "Traverse les barrières entre les mondes.",
        70,
        8,
      ),
    ]),
    seq(4, "Secrets Sorcerer", [
      ability(
        "Secret Detection",
        "Perçoit tous les secrets cachés dans une zone.",
        100,
        5,
      ),
      ability("Space Folding", "Comprime ou distord l'espace.", 120, 5),
    ]),
    seq(3, "Wanderer", [
      ability(
        "Interplanar Gate",
        "Ouvre un portail vers n'importe quelle dimension.",
        250,
        10,
      ),
      ability(
        "Spatial Domination",
        "Contrôle total de l'espace dans une zone.",
        200,
        8,
      ),
    ]),
    seq(2, "Planeswalker", [
      ability(
        "Universal Access",
        "Accès à tous les endroits et dimensions.",
        400,
      ),
      ability("Spatial Prison", "Prison dimensionnelle indestructible.", 450),
    ]),
    seq(1, "Key of Stars", [
      ability("Star Gate Authority", "Maîtrise des portes stellaires.", 800),
      ability(
        "Dimensional Sovereignty",
        "Souveraineté sur l'espace lui-même.",
        700,
      ),
    ]),
    seq(0, "Door", [
      ability(
        "Divinité — Door",
        "Puissance divine absolue sur l'espace et les dimensions.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: GOD ALMIGHTY (Pillar)
//  Sefirah: Chaos Sea
//  Pathways: Visionary, Sun, Tyrant, White Tower, Hanged Man
// ═══════════════════════════════════════════════════════════════════════

// 4 — VISIONARY PATHWAY (Spectator)
// Adjacent: Sun, Tyrant, White Tower, Hanged Man (same group)

const visionaryPathway: Pathway = {
  id: 4,
  name: "Voie du Visionnaire",
  god_name: "Dieu Tout-Puissant (God Almighty)",
  domain: "Psychologie, Rêves, Manipulation mentale, Dragons",
  color_hex: "#5B2C8A",
  adjacent_pathway_ids: [5, 6, 7, 8],
  description:
    "La voie de ceux qui lisent les pensées, manipulent les émotions et tissent les rêves. Les dragons descendent de cette voie.",
  sequences: [
    seq(9, "Spectator", [
      ability(
        "Emotion Reading",
        "Perçoit les émotions superficielles d'une cible.",
        3,
      ),
      ability(
        "Micro-Expression Analysis",
        "Détecte les mensonges par observation.",
        2,
      ),
    ]),
    seq(8, "Telepathist", [
      ability(
        "Telepathy",
        "Lit les pensées actives d'une cible rapprochée.",
        10,
        1,
      ),
      ability("Mental Message", "Envoie un message télépathique.", 5),
    ]),
    seq(7, "Psychiatrist", [
      ability("Psychic Healing", "Guérit les traumatismes mentaux.", 15, 3),
      ability(
        "Mental Fortification",
        "Renforce la défense psychique d'un allié.",
        12,
      ),
    ]),
    seq(6, "Hypnotist", [
      ability(
        "Hypnosis",
        "Hypnotise une cible pour implanter des suggestions.",
        35,
        3,
      ),
      ability(
        "Illusion Weaving",
        "Crée des illusions multi-sensorielles.",
        30,
        2,
      ),
    ]),
    seq(5, "Dreamwalker", [
      ability("Dream Entry", "Pénètre dans les rêves d'une cible.", 60, 5),
      ability(
        "Nightmare Projection",
        "Projette des cauchemars terrifiants.",
        50,
        3,
      ),
    ]),
    seq(4, "Manipulator", [
      ability(
        "Mass Manipulation",
        "Manipule les émotions d'une foule.",
        100,
        5,
      ),
      ability("Memory Rewrite", "Ou réécrit un souvenir spécifique.", 120, 8),
    ]),
    seq(3, "Dream Weaver", [
      ability(
        "Dream World Creation",
        "Crée un monde de rêve persistant.",
        250,
        15,
      ),
      ability(
        "Mass Mind Control",
        "Domine les esprits de dizaines de personnes.",
        200,
        10,
      ),
    ]),
    seq(2, "Discerner", [
      ability("Absolute Perception", "Perçoit toute vérité et mensonge.", 400),
      ability("Mental Domain", "Domaine de contrôle mental absolu.", 450),
    ]),
    seq(1, "Author", [
      ability("Reality Writing", "Écrit la réalité comme un récit.", 800),
      ability(
        "Character Creation",
        "Crée des êtres à partir de la pensée.",
        700,
      ),
    ]),
    seq(0, "Visionary", [
      ability(
        "Divinité — God Almighty",
        "Puissance divine sur l'esprit, les rêves et la réalité.",
        2000,
      ),
    ]),
  ],
};

// 5 — SUN PATHWAY
// Adjacent: Visionary, Tyrant, White Tower, Hanged Man

const sunPathway: Pathway = {
  id: 5,
  name: "Voie du Soleil",
  god_name: "Dieu Tout-Puissant (God Almighty)",
  domain: "Lumière, Guérison, Purification, Justice",
  color_hex: "#FFD700",
  adjacent_pathway_ids: [4, 6, 7, 8],
  description:
    "Porteurs de lumière divine, guérisseurs et purificateurs du mal. La voie du Dieu Soleil Éternel.",
  sequences: [
    seq(9, "Bard", [
      ability("Holy Song", "Chant sacré qui apaise et guérit légèrement.", 3),
      ability(
        "Light Spark",
        "Émet une lumière douce repoussant les ténèbres.",
        2,
      ),
    ]),
    seq(8, "Light Suppliant", [
      ability("Holy Light", "Rayon de lumière purificatrice.", 10, 1),
      ability("Minor Heal", "Soins des blessures légères.", 8, 2),
    ]),
    seq(7, "Solar High Priest", [
      ability(
        "Purification",
        "Dissipe les malédictions et corruptions.",
        18,
        3,
      ),
      ability("Sacred Flame", "Flamme sacrée qui brûle le mal.", 20, 2),
    ]),
    seq(6, "Notary", [
      ability(
        "Divine Contract",
        "Crée un contrat inviolable au nom de la lumière.",
        35,
        5,
      ),
      ability("Light Shield", "Bouclier de lumière protecteur.", 30, 3),
    ]),
    seq(5, "Priest of Light", [
      ability("Mass Healing", "Soins de zone pour tous les alliés.", 60, 5),
      ability("Resurrection Minor", "Ramène un allié mort depuis peu.", 80, 20),
    ]),
    seq(4, "Unshadowed", [
      ability("Shadowless Form", "Corps de pure lumière, intangible.", 100, 5),
      ability("Sun Strike", "Frappe solaire dévastatrice.", 120, 3),
    ]),
    seq(3, "Justice Mentor", [
      ability(
        "Light of Justice",
        "Pilier solaire purificateur sur une zone.",
        250,
        10,
      ),
      ability(
        "Resurrection Major",
        "Ramène un mort depuis moins de 24h.",
        300,
        30,
      ),
    ]),
    seq(2, "Lightseeker", [
      ability("Eternal Light", "Lumière éternelle dans son domaine.", 400),
      ability("Light Embodiment", "Devient un être de pure lumière.", 450),
    ]),
    seq(1, "White Angel", [
      ability(
        "Angel Authority",
        "Autorité angélique de lumière et de guérison.",
        800,
      ),
      ability("Holy Purge", "Purification à l'échelle d'une ville.", 700),
    ]),
    seq(0, "Sun", [
      ability(
        "Divinité — Sun",
        "Puissance divine absolue sur la lumière et la guérison.",
        2000,
      ),
    ]),
  ],
};

// 6 — TYRANT PATHWAY
// Adjacent: Visionary, Sun, White Tower, Hanged Man

const tyrantPathway: Pathway = {
  id: 6,
  name: "Voie du Tyran",
  god_name: "Dieu Tout-Puissant (God Almighty)",
  domain: "Tempête, Océan, Foudre, Domination",
  color_hex: "#1A3A5C",
  adjacent_pathway_ids: [4, 5, 7, 8],
  description:
    "Maîtres des tempêtes et des océans, incarnation de la puissance brute. Les elfes descendent de cette voie.",
  sequences: [
    seq(9, "Sailor", [
      ability(
        "Sea Sense",
        "Sens de l'orientation en mer et prévision météo.",
        2,
      ),
      ability(
        "Aquatic Adaptation",
        "Résistance aux effets marins, nage améliorée.",
        2,
      ),
    ]),
    seq(8, "Folk of Rage", [
      ability("Wind Control", "Manipule les courants d'air.", 8),
      ability("Lightning Strike", "Décharge électrique ciblée.", 10, 2),
    ]),
    seq(7, "Seafarer", [
      ability("Water Breathing", "Respire sous l'eau indéfiniment.", 5),
      ability("Water Manipulation", "Contrôle l'eau dans la zone.", 18, 2),
    ]),
    seq(6, "Wind-blessed", [
      ability("Flight", "Vol par manipulation des vents.", 30),
      ability("Thunder Bolt", "Foudre dirigée sur un ennemi.", 35, 2),
    ]),
    seq(5, "Ocean Songster", [
      ability("Tsunami", "Déclenche un mur d'eau dévastateur.", 70, 10),
      ability("Storm Domain", "Invoque une tempête localisée.", 60, 8),
    ]),
    seq(4, "Cataclysmic Interrer", [
      ability(
        "Sea Monster Summoning",
        "Invoque des créatures marines géantes.",
        120,
        10,
      ),
      ability("Lightning Domain", "Zone de foudre permanente.", 100, 8),
    ]),
    seq(3, "Sea King", [
      ability("Ocean Mastery", "Contrôle un océan entier.", 250, 15),
      ability("Divine Lightning", "Foudre divine inévitable.", 200, 10),
    ]),
    seq(2, "Calamity", [
      ability(
        "Storm Authority",
        "Contrôle total sur les phénomènes météorologiques.",
        450,
      ),
      ability(
        "Absolute Domination",
        "Force toute créature à se soumettre.",
        400,
      ),
    ]),
    seq(1, "Thunder God", [
      ability(
        "Thunder Divinity",
        "Autorité divine de foudre et de tempête.",
        800,
      ),
      ability("Ocean Sovereignty", "Souveraineté sur tous les océans.", 700),
    ]),
    seq(0, "Tyrant", [
      ability(
        "Divinité — Tyrant",
        "Puissance divine absolue sur les tempêtes et l'océan.",
        2000,
      ),
    ]),
  ],
};

// 7 — WHITE TOWER PATHWAY
// Adjacent: Visionary, Sun, Tyrant, Hanged Man

const whiteTowerPathway: Pathway = {
  id: 7,
  name: "Voie de la Tour Blanche",
  god_name: "Dieu Tout-Puissant (God Almighty)",
  domain: "Connaissance, Logique, Raisonnement, Sagesse",
  color_hex: "#E8E8E8",
  adjacent_pathway_ids: [4, 5, 6, 8],
  description:
    "Esprits analytiques, détectives et érudits capables de percer tout mystère par la raison.",
  sequences: [
    seq(9, "Reader", [
      ability(
        "Speed Reading",
        "Lit et mémorise instantanément un document.",
        2,
      ),
      ability("Knowledge Detection", "Perçoit les informations cachées.", 3),
    ]),
    seq(8, "Student of Ratiocination", [
      ability(
        "Logical Deduction",
        "Déduit des conclusions à partir d'indices.",
        8,
      ),
      ability("Enhanced Memory", "Mémoire photographique parfaite.", 5),
    ]),
    seq(7, "Detective", [
      ability(
        "Crime Scene Reading",
        "Reconstitue une scène par les traces laissées.",
        15,
      ),
      ability(
        "Danger Intuition",
        "Prémonition instinctive des menaces.",
        12,
        1,
      ),
    ]),
    seq(6, "Polymath", [
      ability(
        "Universal Knowledge",
        "Maîtrise de nombreux domaines de savoir.",
        30,
      ),
      ability(
        "Analytical Strike",
        "Identifie et exploite la faiblesse exacte d'un ennemi.",
        35,
        3,
      ),
    ]),
    seq(5, "Mysticism Magister", [
      ability(
        "Ritual Mastery",
        "Exécute des rituels complexes sans erreur.",
        60,
        5,
      ),
      ability(
        "Knowledge Network",
        "Accède à une base de connaissances mystiques.",
        50,
        3,
      ),
    ]),
    seq(4, "Prophet", [
      ability(
        "Prophecy",
        "Prédit des événements futurs avec précision.",
        100,
        10,
      ),
      ability(
        "Truth Sight",
        "Perçoit la vérité derrière toute illusion.",
        80,
        3,
      ),
    ]),
    seq(3, "Cognizer", [
      ability(
        "Omniscience Thématique",
        "Connaît tout sur un sujet donné.",
        250,
        15,
      ),
      ability(
        "Logic Enforcement",
        "Impose la logique dans une zone, annulant les illusions.",
        200,
        10,
      ),
    ]),
    seq(2, "Wisdom Angel", [
      ability(
        "Absolute Wisdom",
        "La réponse à toute question est connue.",
        450,
      ),
      ability("Mind Fortress", "Esprit impénétrable et irréfutable.", 400),
    ]),
    seq(1, "Omniscient Eye", [
      ability("Omniscience", "Perception totale de la réalité.", 800),
      ability("Wisdom Authority", "Autorité divine sur le savoir.", 700),
    ]),
    seq(0, "White Tower", [
      ability(
        "Divinité — White Tower",
        "Puissance divine absolue sur la connaissance et la sagesse.",
        2000,
      ),
    ]),
  ],
};

// 8 — HANGED MAN PATHWAY
// Adjacent: Visionary, Sun, Tyrant, White Tower

const hangedManPathway: Pathway = {
  id: 8,
  name: "Voie du Pendu",
  god_name: "Dieu Tout-Puissant (God Almighty)",
  domain: "Secrets, Ombres, Malédictions, Sacrifice",
  color_hex: "#800080",
  adjacent_pathway_ids: [4, 5, 6, 7],
  description:
    "La voie de ceux qui gardent les secrets et marchent entre la lumière et les ténèbres. Les Rose Bishops servent souvent le Dieu Caché.",
  sequences: [
    seq(9, "Secrets Suppliant", [
      ability("Secret Perception", "Perçoit les secrets les mieux gardés.", 3),
      ability("Dark Vision", "Voit dans l'obscurité totale.", 2),
    ]),
    seq(8, "Listener", [
      ability("Eavesdrop", "Entend les conversations à distance.", 8, 1),
      ability("Whisper Sending", "Envoie un message furtif à une cible.", 5),
    ]),
    seq(7, "Shadow Ascetic", [
      ability(
        "Shadow Blend",
        "Se dissout dans les ombres, devenant invisible.",
        18,
        2,
      ),
      ability(
        "Corruption Sense",
        "Détecte la corruption et le mal environnant.",
        12,
      ),
    ]),
    seq(6, "Rose Bishop", [
      ability("Spirit Summoning", "Invoque et lie des esprits.", 35, 5),
      ability(
        "Soul Drain",
        "Absorbe de l'énergie spirituelle d'une cible.",
        30,
        3,
      ),
    ]),
    seq(5, "Shepherd", [
      ability("Spirit Flock", "Commande un troupeau d'esprits liés.", 60, 5),
      ability("Soul Absorption", "Absorbe l'âme d'un mort récent.", 70, 8),
    ]),
    seq(4, "Black Knight", [
      ability("Shadow Army", "Invoque des guerriers d'ombre.", 120, 8),
      ability(
        "Curse of Darkness",
        "Maudit une cible, drainant ses forces.",
        100,
        5,
      ),
    ]),
    seq(3, "Trinity Templar", [
      ability(
        "Trinity Form",
        "Existe en trois incarnations simultanées.",
        250,
        15,
      ),
      ability(
        "Holy Corruption",
        "Mélange lumière et ténèbres en une force unique.",
        200,
        10,
      ),
    ]),
    seq(2, "Profane Presbyter", [
      ability("Dark Divinity", "Puissance sacrée-profane.", 450),
      ability(
        "Soul Sovereignty",
        "Contrôle absolu sur les âmes de son domaine.",
        400,
      ),
    ]),
    seq(1, "Dark Angel", [
      ability(
        "Angel of Secrets",
        "Autorité angélique sur les secrets et les ombres.",
        800,
      ),
      ability(
        "Absolute Concealment",
        "Dissimule n'importe quoi de l'existence même.",
        700,
      ),
    ]),
    seq(0, "Hanged Man", [
      ability(
        "Divinité — Hanged Man",
        "Puissance divine absolue sur les secrets et les ombres.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: ETERNAL DARKNESS
//  Sefirah: Darkness Sefirah
//  Pathways: Darkness, Death, Twilight Giant
// ═══════════════════════════════════════════════════════════════════════

// 9 — DARKNESS PATHWAY (Sleepless)
// Adjacent: Death, Twilight Giant
// Also neighbouring with Demoness & Red Priest (Fourth Pillar)

const darknessPathway: Pathway = {
  id: 9,
  name: "Voie des Ténèbres",
  god_name: "La Déesse Semperternelle (Evernight Goddess)",
  domain: "Nuit, Sommeil, Cauchemars, Concealment",
  color_hex: "#1A1A2E",
  adjacent_pathway_ids: [10, 11, 15, 16],
  description:
    "Les enfants de la nuit éternelle, gardiens du sommeil et maîtres des cauchemars. La voie de la Déesse Semperternelle.",
  sequences: [
    seq(9, "Sleepless", [
      ability("Night Vision", "Voit dans l'obscurité totale.", 2),
      ability(
        "Vigilance",
        "Ne peut être surpris, perçoit les menaces nocturnes.",
        3,
      ),
    ]),
    seq(8, "Midnight Poet", [
      ability("Lullaby", "Chant qui endort les cibles.", 8, 2),
      ability("Shadow Step", "Se déplace d'ombre en ombre.", 10, 1),
    ]),
    seq(7, "Nightmare", [
      ability(
        "Nightmare Projection",
        "Projette des cauchemars sur une cible.",
        18,
        3,
      ),
      ability(
        "Fear Aura",
        "Aura de terreur qui fait fuir les faibles d'esprit.",
        15,
        5,
      ),
    ]),
    seq(6, "Soul Assurer", [
      ability(
        "Soul Protection",
        "Protège une âme contre les attaques spirituelles.",
        30,
        5,
      ),
      ability("Dream Walking", "Entre dans les rêves d'autrui.", 35, 3),
    ]),
    seq(5, "Spirit Warlock", [
      ability("Spirit Control", "Contrôle et commande des esprits.", 60, 5),
      ability("Darkness Domain", "Zone de ténèbres impénétrables.", 70, 8),
    ]),
    seq(4, "Nightwatcher", [
      ability(
        "Night Authority",
        "Commande l'obscurité dans un large rayon.",
        100,
        5,
      ),
      ability(
        "Concealment Field",
        "Cache tout dans une zone des sens et de la divination.",
        120,
        8,
      ),
    ]),
    seq(3, "Horror Bishop", [
      ability(
        "Domain of Nightmares",
        "Crée un domaine de cauchemars persistant.",
        250,
        15,
      ),
      ability(
        "True Darkness",
        "Ténèbres qui dévorent la lumière elle-même.",
        200,
        10,
      ),
    ]),
    seq(2, "Servant of Concealment", [
      ability("Absolute Night", "Nuit éternelle dans son domaine.", 450),
      ability(
        "Soul Dominion",
        "Contrôle total sur les âmes et les esprits.",
        400,
      ),
    ]),
    seq(1, "Knight of Misfortune", [
      ability(
        "Misfortune Authority",
        "L'infortune frappe tous les ennemis.",
        800,
      ),
      ability("Eternal Night", "La nuit règne en permanence.", 700),
    ]),
    seq(0, "Darkness", [
      ability(
        "Divinité — Eternal Darkness",
        "Puissance divine sur la nuit, le sommeil et les ténèbres.",
        2000,
      ),
    ]),
  ],
};

// 10 — DEATH PATHWAY (Corpse Collector)
// Adjacent: Darkness, Twilight Giant

const deathPathway: Pathway = {
  id: 10,
  name: "Voie de la Mort",
  god_name: "La Déesse Semperternelle (Evernight Goddess)",
  domain: "Mort, Esprits, Passage, Nécromancie",
  color_hex: "#2D2D2D",
  adjacent_pathway_ids: [9, 11],
  description:
    "Ceux qui maîtrisent la frontière entre la vie et la mort, guides des âmes et gardiens des défunts.",
  sequences: [
    seq(9, "Corpse Collector", [
      ability(
        "Corpse Sense",
        "Perçoit la présence de cadavres et d'esprits.",
        2,
      ),
      ability("Death Resistance", "Résistance aux effets nécrotiques.", 3),
    ]),
    seq(8, "Gravedigger", [
      ability(
        "Undead Animation",
        "Anime un cadavre comme serviteur temporaire.",
        10,
        5,
      ),
      ability("Death Aura", "Réduit la vitalité des ennemis proches.", 8, 3),
    ]),
    seq(7, "Spirit Medium", [
      ability("Séance", "Communique avec les esprits des défunts.", 15, 5),
      ability("Spirit Vision", "Perçoit le monde spirituel clairement.", 12),
    ]),
    seq(6, "Spirit Guide", [
      ability("Spirit Channeling", "Canalise la puissance d'un esprit.", 35, 5),
      ability(
        "Death Ward",
        "Protège contre la mort pendant un temps limité.",
        30,
        8,
      ),
    ]),
    seq(5, "Gatekeeper", [
      ability(
        "Gate of Death",
        "Ouvre un passage vers le Royaume des Morts.",
        60,
        8,
      ),
      ability(
        "Undead Army",
        "Relève plusieurs cadavres comme guerriers.",
        70,
        10,
      ),
    ]),
    seq(4, "Undying", [
      ability("Immortality", "Ne peut être tué par des moyens normaux.", 120),
      ability(
        "Death Zone",
        "Zone où la mort s'installe naturellement.",
        100,
        10,
      ),
    ]),
    seq(3, "Ferryman", [
      ability(
        "Soul Transport",
        "Transporte les âmes entre les mondes.",
        250,
        10,
      ),
      ability(
        "Death Authority",
        "Commande sur la mort dans une zone.",
        200,
        12,
      ),
    ]),
    seq(2, "Death Consul", [
      ability(
        "Dominion of Death",
        "Décide qui vit et meurt dans son domaine.",
        450,
      ),
      ability("Resurrection", "Ressuscite les morts à volonté.", 400),
    ]),
    seq(1, "Pale Emperor", [
      ability(
        "Imperial Death",
        "Autorité impériale sur la mort elle-même.",
        800,
      ),
      ability("Underworld Gate", "Ouvre la porte du monde souterrain.", 700),
    ]),
    seq(0, "Death", [
      ability(
        "Divinité — Death",
        "Puissance divine absolue sur la mort et les esprits.",
        2000,
      ),
    ]),
  ],
};

// 11 — TWILIGHT GIANT PATHWAY (Warrior)
// Adjacent: Darkness, Death
// Also neighbouring with Demoness & Red Priest (Fourth Pillar)

const twilightGiantPathway: Pathway = {
  id: 11,
  name: "Voie du Géant du Crépuscule",
  god_name: "La Déesse Semperternelle (Evernight Goddess)",
  domain: "Combat, Force, Lumière du Crépuscule, Géants",
  color_hex: "#CD853F",
  adjacent_pathway_ids: [9, 10, 15, 16],
  description:
    "Combattants nés dont le corps est une arme. Les géants descendent de cette voie. Liée au crépuscule entre lumière et ténèbres.",
  sequences: [
    seq(9, "Warrior", [
      ability("Enhanced Physique", "Force et endurance surhumaines.", 2),
      ability("Weapon Mastery", "Maîtrise instinctive de toutes les armes.", 2),
    ]),
    seq(8, "Pugilist", [
      ability("Iron Fist", "Poings aussi durs que le métal.", 8, 1),
      ability("Combat Instinct", "Réflexes de combat surnaturels.", 5),
    ]),
    seq(7, "Weapon Master", [
      ability(
        "Blade Dance",
        "Série d'attaques rapides impossibles à suivre.",
        18,
        3,
      ),
      ability("Steel Body", "Peau aussi résistante que l'acier.", 15, 5),
    ]),
    seq(6, "Dawn Paladin", [
      ability(
        "Light of Dawn",
        "Lumière crépusculaire qui renforce et guérit.",
        35,
        3,
      ),
      ability(
        "Giant Strength",
        "Force de géant, capacité de croître en taille.",
        30,
        5,
      ),
    ]),
    seq(5, "Guardian", [
      ability("Absolute Defense", "Bouclier impénétrable temporaire.", 60, 8),
      ability(
        "Battle Aura",
        "Aura qui renforce tous les alliés proches.",
        50,
        5,
      ),
    ]),
    seq(4, "Demon Hunter", [
      ability(
        "Demon Slaying",
        "Dégâts majorés contre les créatures du mal.",
        100,
        3,
      ),
      ability("Holy Armament", "Arme imprégnée de puissance sacrée.", 120, 5),
    ]),
    seq(3, "Silver Knight", [
      ability(
        "Silver Radiance",
        "Aura d'argent purificatrice et dévastatrice.",
        250,
        10,
      ),
      ability(
        "Giant Transformation",
        "Devient un géant de plusieurs mètres.",
        200,
        8,
      ),
    ]),
    seq(2, "Glory", [
      ability("Glorious Form", "Incarnation de la gloire au combat.", 450),
      ability(
        "Twilight Authority",
        "Commande le crépuscule entre jour et nuit.",
        400,
      ),
    ]),
    seq(1, "Hand of God", [
      ability("Divine Might", "Puissance de frappe divine.", 800),
      ability("Giant Sovereignty", "Souveraineté sur les géants.", 700),
    ]),
    seq(0, "Twilight Giant", [
      ability(
        "Divinité — Twilight Giant",
        "Puissance divine sur le combat, les géants et le crépuscule.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: CALAMITY OF DESTRUCTION (Fourth Pillar, shared with Eternal Darkness)
//  Sefirah: Fourth Pillar
//  Pathways: Demoness, Red Priest
//  NOTE: All Eternal Darkness pathways and Calamity of Destruction pathways
//  are interchangeable (Fourth Pillar relationship)
// ═══════════════════════════════════════════════════════════════════════

// 12 — DEMONESS PATHWAY (Assassin)
// Adjacent: Red Priest (same group), + Darkness, Death, Twilight Giant (Fourth Pillar)

const demonessPathway: Pathway = {
  id: 12,
  name: "Voie de la Démone",
  god_name: "Calamité de la Destruction",
  domain: "Assassinat, Séduction, Affliction, Féminité",
  color_hex: "#DC143C",
  adjacent_pathway_ids: [13, 9, 10, 11],
  description:
    "La voie de la face féminine du Créateur Originel. Chaque Beyonder femelle à partir de Séquence 7 voit son genre forcé en femme. Maîtres de l'assassinat, de la séduction et des calamités.",
  sequences: [
    seq(9, "Assassin", [
      ability("Stealth", "Déplacement furtif et silencieux.", 3),
      ability("Lethal Strike", "Attaque surprise avec dégâts critiques.", 5, 2),
    ]),
    seq(8, "Instigator", [
      ability("Provocation", "Pousse une cible à agir impulsivement.", 8, 2),
      ability("Hidden Blade", "Arme dissimulée indétectable.", 10, 1),
    ]),
    seq(7, "Witch", [
      ability("Hex", "Lance une malédiction affaiblissante.", 18, 3),
      ability(
        "Bewitching",
        "Charme surnaturel qui manipule les cibles.",
        15,
        5,
      ),
    ]),
    seq(6, "Pleasure", [
      ability(
        "Ecstasy",
        "La cible est submergée par le plaisir, paralysée.",
        35,
        3,
      ),
      ability("Pain Transfer", "Transfère sa douleur à un ennemi.", 30, 2),
    ]),
    seq(5, "Affliction", [
      ability("Disease Spread", "Propage des maux et des afflictions.", 60, 5),
      ability("Calamity Lightning", "Foudre de destruction ciblée.", 70, 3),
    ]),
    seq(4, "Despair", [
      ability("Aura of Despair", "Zone de désespoir absolu.", 120, 8),
      ability(
        "Natural Disaster",
        "Provoque une catastrophe naturelle localisée.",
        100,
        10,
      ),
    ]),
    seq(3, "Unaging", [
      ability(
        "Eternal Youth",
        "Jeunesse éternelle et immunité au vieillissement.",
        200,
      ),
      ability(
        "Catastrophe Chain",
        "Enchaîne les catastrophes en cascade.",
        250,
        12,
      ),
    ]),
    seq(2, "Catastrophe", [
      ability(
        "Calamity Authority",
        "Commande aux calamités et destructions.",
        450,
      ),
      ability(
        "Demoness Form",
        "Forme de démone d'une beauté et d'un pouvoir terrifiants.",
        400,
      ),
    ]),
    seq(1, "Apocalypse", [
      ability("Apocalypse Authority", "Provoque l'Apocalypse.", 800),
      ability("Absolute Destruction", "Destruction totale dans une zone.", 700),
    ]),
    seq(0, "Demoness", [
      ability(
        "Divinité — Calamity of Destruction",
        "Puissance divine sur la destruction et les calamités.",
        2000,
      ),
    ]),
  ],
};

// 13 — RED PRIEST PATHWAY (Hunter)
// Adjacent: Demoness (same group), + Darkness, Death, Twilight Giant (Fourth Pillar)

const redPriestPathway: Pathway = {
  id: 13,
  name: "Voie du Prêtre Rouge",
  god_name: "Calamité de la Destruction",
  domain: "Guerre, Feu, Chasse, Masculinité",
  color_hex: "#8B0000",
  adjacent_pathway_ids: [12, 9, 10, 11],
  description:
    "La voie de la face masculine du Créateur Originel. Masculinité forcée à partir de Séquence 4. Maîtres de la guerre, du feu et de la conquête.",
  sequences: [
    seq(9, "Hunter", [
      ability("Tracking", "Suit une piste vieille de 48h.", 2),
      ability("Trap Setting", "Pose des pièges efficaces.", 3),
    ]),
    seq(8, "Provoker", [
      ability("Taunt", "Force une cible à attaquer le lanceur.", 8, 2),
      ability("Intimidation", "Paralyse un ennemi par la peur.", 10, 3),
    ]),
    seq(7, "Pyromaniac", [
      ability("Fire Control", "Manipule et invoque des flammes.", 18, 1),
      ability("Explosive Craft", "Crée des explosifs améliorés.", 15, 3),
    ]),
    seq(6, "Conspirer", [
      ability(
        "War Planning",
        "Plans tactiques qui s'exécutent parfaitement.",
        35,
        5,
      ),
      ability("Network of Spies", "Réseau d'espions actif.", 30, 8),
    ]),
    seq(5, "Reaper", [
      ability("Death Blow", "Frappe fatale, dégâts massifs.", 60, 3),
      ability(
        "Battlefield Dominance",
        "Aura de combat qui renforce les alliés.",
        70,
        5,
      ),
    ]),
    seq(4, "Iron-blooded Knight", [
      ability(
        "Iron Will",
        "Volonté inflexible, immunité aux effets mentaux.",
        100,
      ),
      ability("Blood Rage", "Force décuplée alimentée par le sang.", 120, 5),
    ]),
    seq(3, "War Bishop", [
      ability("Holy War", "Bénit une armée, décuplant sa puissance.", 250, 15),
      ability("Fire Domain", "Domaine de feu dévastateur.", 200, 10),
    ]),
    seq(2, "Weather Warlock", [
      ability("Weather Mastery", "Contrôle total de la météo.", 450),
      ability(
        "Cataclysm",
        "Provoque des catastrophes naturelles à volonté.",
        400,
      ),
    ]),
    seq(1, "Conqueror", [
      ability("Conquest Authority", "Autorité de conquête irrésistible.", 800),
      ability("Total War", "Guerre totale à l'échelle d'un continent.", 700),
    ]),
    seq(0, "Red Priest", [
      ability(
        "Divinité — Red Priest",
        "Puissance divine sur la guerre, le feu et la masculinité.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: DEMON OF KNOWLEDGE
//  Sefirah: Chaos Sea (shared with God Almighty)
//  Pathways: Hermit, Paragon
// ═══════════════════════════════════════════════════════════════════════

// 14 — HERMIT PATHWAY (Mystery Pryer)
// Adjacent: Paragon

const hermitPathway: Pathway = {
  id: 14,
  name: "Voie de l'Ermite",
  god_name: "Démon de la Connaissance",
  domain: "Mystères, Astrologie, Magie des Constellations",
  color_hex: "#4B0082",
  adjacent_pathway_ids: [15],
  description:
    "Explorateurs des mystères cosmiques, maîtres de l'astrologie et de la magie des étoiles.",
  sequences: [
    seq(9, "Mystery Pryer", [
      ability("Mystery Detection", "Perçoit les phénomènes surnaturels.", 3),
      ability("Rune Reading", "Interprète les runes et symboles mystiques.", 2),
    ]),
    seq(8, "Melee Scholar", [
      ability("Mystic Combat", "Combine savoir mystique et combat.", 10, 1),
      ability("Spell Defense", "Résistance accrue aux sorts.", 8),
    ]),
    seq(7, "Warlock", [
      ability("Spell Weaving", "Tisse des sorts complexes.", 18, 2),
      ability("Familiar Bond", "Lie un esprit comme familier.", 15, 5),
    ]),
    seq(6, "Scrolls Professor", [
      ability(
        "Scroll Crafting",
        "Crée des parchemins de sort puissants.",
        35,
        5,
      ),
      ability(
        "Ancient Knowledge",
        "Accède à des savoirs anciens oubliés.",
        30,
        3,
      ),
    ]),
    seq(5, "Constellations Master", [
      ability("Star Magic", "Invoque la puissance des constellations.", 60, 5),
      ability(
        "Cosmic Divination",
        "Divination par les étoiles, très précise.",
        70,
        8,
      ),
    ]),
    seq(4, "Mysticologist", [
      ability("Mystical Domain", "Zone de magie amplifiée.", 100, 5),
      ability(
        "Reality Perception",
        "Perçoit les couches cachées de la réalité.",
        120,
        5,
      ),
    ]),
    seq(3, "Clairvoyant", [
      ability(
        "True Sight",
        "Voit à travers toute illusion et dissimulation.",
        250,
        10,
      ),
      ability("Cosmic Connection", "Se connecte aux forces cosmiques.", 200, 8),
    ]),
    seq(2, "Sage", [
      ability(
        "Wisdom Beyond Mortal",
        "Sagesse transcendant la compréhension humaine.",
        450,
      ),
      ability("Star Authority", "Commande aux astres.", 400),
    ]),
    seq(1, "Knowledge Emperor", [
      ability("Knowledge Sovereignty", "Souveraineté sur tout le savoir.", 800),
      ability("Imperial Decree", "Décret impérial qui altère la réalité.", 700),
    ]),
    seq(0, "Hermit", [
      ability(
        "Divinité — Demon of Knowledge",
        "Puissance divine sur les mystères et la connaissance cosmique.",
        2000,
      ),
    ]),
  ],
};

// 15 — PARAGON PATHWAY (Savant)
// Adjacent: Hermit

const paragonPathway: Pathway = {
  id: 15,
  name: "Voie du Parangon",
  god_name: "Démon de la Connaissance",
  domain: "Science, Artisanat, Alchimie, Astronomie",
  color_hex: "#B87333",
  adjacent_pathway_ids: [14],
  description:
    "Inventeurs, artisans et alchimistes, maîtres de la science et de la création.",
  sequences: [
    seq(9, "Savant", [
      ability(
        "Quick Learning",
        "Apprend toute compétence deux fois plus vite.",
        2,
      ),
      ability(
        "Mechanical Intuition",
        "Comprend les mécanismes instinctivement.",
        2,
      ),
    ]),
    seq(8, "Archaeologist", [
      ability(
        "Relic Analysis",
        "Analyse l'histoire et les propriétés d'un artefact.",
        8,
      ),
      ability("Ancient Language", "Déchiffre les langues anciennes.", 5),
    ]),
    seq(7, "Appraiser", [
      ability(
        "True Value",
        "Identifie la vraie valeur et les propriétés de tout objet.",
        15,
      ),
      ability(
        "Weakness Detection",
        "Détecte les faiblesses structurelles.",
        12,
        1,
      ),
    ]),
    seq(6, "Artisan", [
      ability(
        "Master Crafting",
        "Fabrique des objets de qualité Beyonder.",
        35,
        5,
      ),
      ability(
        "Enchantment",
        "Enchante des objets avec des propriétés surnaturelles.",
        30,
        5,
      ),
    ]),
    seq(5, "Astronomer", [
      ability("Celestial Reading", "Lit les messages dans les étoiles.", 60, 5),
      ability(
        "Astral Calculation",
        "Calculs astronomiques prédisant les événements.",
        50,
        3,
      ),
    ]),
    seq(4, "Alchemist", [
      ability("Transmutation", "Transforme un matériau en un autre.", 120, 8),
      ability("Potion Mastery", "Création de potions surpuissantes.", 100, 5),
    ]),
    seq(3, "Arcane Scholar", [
      ability(
        "Reality Crafting",
        "Crée des artefacts altérant la réalité.",
        250,
        15,
      ),
      ability(
        "Universal Knowledge",
        "Maîtrise tous les domaines de la science.",
        200,
      ),
    ]),
    seq(2, "Knowledge Magister", [
      ability("Scientific Authority", "La science obéit à sa volonté.", 450),
      ability("Creation", "Peut créer n'importe quel objet.", 400),
    ]),
    seq(1, "Illuminator", [
      ability(
        "Enlightenment",
        "Illumine l'esprit, conférant la compréhension totale.",
        800,
      ),
      ability("Artifact of God", "Crée des artefacts de niveau divin.", 700),
    ]),
    seq(0, "Paragon", [
      ability(
        "Divinité — Paragon",
        "Puissance divine sur la science, l'artisanat et l'alchimie.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: KEY OF LIGHT
//  Sefirah: Sefirah of Key of Light
//  Pathways: Wheel of Fortune (unique pathway)
// ═══════════════════════════════════════════════════════════════════════

// 16 — WHEEL OF FORTUNE PATHWAY (Monster)

const wheelOfFortunePathway: Pathway = {
  id: 16,
  name: "Voie de la Roue de la Fortune",
  god_name: "Clé de Lumière (Key of Light)",
  domain: "Chance, Malchance, Chaos, Mercure",
  color_hex: "#C0C0C0",
  adjacent_pathway_ids: [],
  description:
    "La voie de la chance et de la malchance, du chaos maîtrisé. Seule voie de son groupe, elle est incompatible avec les autres groupes.",
  sequences: [
    seq(9, "Monster", [
      ability(
        "Monstrous Transformation",
        "Mutations physiques améliorant les capacités.",
        3,
      ),
      ability("Danger Sense", "Intuition du danger imminent.", 2),
    ]),
    seq(8, "Robot", [
      ability(
        "Mechanical Body",
        "Corps mécanique partiel, résistance accrue.",
        10,
        3,
      ),
      ability(
        "Emotion Suppression",
        "Supprime les émotions, immunité aux illusions.",
        8,
      ),
    ]),
    seq(7, "Lucky One", [
      ability("Luck Manipulation", "La chance tourne en sa faveur.", 18, 2),
      ability(
        "Disaster Avoidance",
        "Évite instinctivement les catastrophes.",
        15,
      ),
    ]),
    seq(6, "Calamity Priest", [
      ability("Bad Luck Curse", "Inflige la malchance à un ennemi.", 35, 3),
      ability("Fortune Reading", "Lit la fortune d'une personne.", 30, 5),
    ]),
    seq(5, "Winner", [
      ability(
        "Always Win",
        "Gagne tout jeu de hasard et tout duel de chance.",
        60,
        5,
      ),
      ability("Fate Twist", "Tord le destin en sa faveur.", 70, 8),
    ]),
    seq(4, "Misfortune Mage", [
      ability(
        "Misfortune Storm",
        "Tempête de malchance sur les ennemis.",
        120,
        8,
      ),
      ability("Fortune Shield", "La chance détourne les attaques.", 100, 5),
    ]),
    seq(3, "Chaoswalker", [
      ability("Chaos Domain", "Zone où le hasard est absolu.", 250, 15),
      ability("Probability Collapse", "L'improbable devient certain.", 200, 10),
    ]),
    seq(2, "Soothsayer", [
      ability("Destiny Authority", "Commande au destin.", 450),
      ability(
        "Mercury Form",
        "Forme de mercure vivant, quasi-indestructible.",
        400,
      ),
    ]),
    seq(1, "Snake of Mercury", [
      ability(
        "Mercury Sovereignty",
        "Souveraineté sur le mercure et le chaos.",
        800,
      ),
      ability("Fate Weaving", "Tisse le destin à l'échelle mondiale.", 700),
    ]),
    seq(0, "Wheel of Fortune", [
      ability(
        "Divinité — Key of Light",
        "Puissance divine sur la chance, le chaos et le mercure.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: GODDESS OF ORIGIN
//  Sefirah: Origin Sefirah (originally from Outer Deities)
//  Pathways: Mother, Moon
// ═══════════════════════════════════════════════════════════════════════

// 17 — MOTHER PATHWAY (Planter)
// Adjacent: Moon

const motherPathway: Pathway = {
  id: 17,
  name: "Voie de la Mère",
  god_name: "Déesse de l'Origine (Goddess of Origin)",
  domain: "Nature, Guérison, Terre, Vie",
  color_hex: "#2E7D32",
  adjacent_pathway_ids: [18],
  description:
    "La voie de la Mère Terre, protecteurs de la nature et guérisseurs. Changement de genre en femme à Séquence 2 et 0.",
  sequences: [
    seq(9, "Planter", [
      ability("Accelerated Growth", "Accélère la croissance des plantes.", 3),
      ability(
        "Plant Communication",
        "Perçoit l'information stockée dans les plantes.",
        2,
      ),
    ]),
    seq(8, "Doctor", [
      ability("Healing Touch", "Guérit les blessures par contact.", 10, 2),
      ability("Disease Diagnosis", "Identifie toute maladie ou poison.", 5),
    ]),
    seq(7, "Harvest Priest", [
      ability(
        "Harvest Blessing",
        "Bénit une zone pour une récolte abondante.",
        18,
        5,
      ),
      ability(
        "Nature Regeneration",
        "Régénère la nature dans une zone.",
        15,
        3,
      ),
    ]),
    seq(6, "Biologist", [
      ability(
        "Biological Manipulation",
        "Manipule la biologie d'un être vivant.",
        35,
        3,
      ),
      ability("Evolution Catalyst", "Accélère ou dirige l'évolution.", 30, 5),
    ]),
    seq(5, "Druid", [
      ability("Beast Form", "Se transforme en animal géant.", 60, 5),
      ability(
        "Nature Domain",
        "Zone de nature sauvage sous son contrôle.",
        70,
        8,
      ),
    ]),
    seq(4, "Ancient Alchemist", [
      ability(
        "Life Elixir",
        "Crée un élixir qui guérit toute blessure.",
        120,
        10,
      ),
      ability(
        "Biological Weapon",
        "Crée des armes biologiques dévastatrices.",
        100,
        8,
      ),
    ]),
    seq(3, "Pallbearer", [
      ability(
        "Death and Rebirth",
        "Contrôle le cycle de mort et de renaissance.",
        250,
        15,
      ),
      ability(
        "Desolate Domain",
        "Zone de désolation qui consume la vie.",
        200,
        10,
      ),
    ]),
    seq(2, "Desolate Matriarch", [
      ability("Life Authority", "Autorité sur la vie elle-même.", 450),
      ability("Earth Mother", "Commande à la terre et à la nature.", 400),
    ]),
    seq(1, "Naturewalker", [
      ability("Nature Sovereignty", "Souveraineté sur toute la nature.", 800),
      ability("World Tree Connection", "Connexion à l'arbre-monde.", 700),
    ]),
    seq(0, "Mother", [
      ability(
        "Divinité — Goddess of Origin",
        "Puissance divine sur la nature, la vie et la terre.",
        2000,
      ),
    ]),
  ],
};

// 18 — MOON PATHWAY (Apothecary)
// Adjacent: Mother

const moonPathway: Pathway = {
  id: 18,
  name: "Voie de la Lune",
  god_name: "Déesse de l'Origine (Goddess of Origin)",
  domain: "Potions, Sang, Transformation, Beauté",
  color_hex: "#9370DB",
  adjacent_pathway_ids: [17],
  description:
    "La voie des apothicaires et des vampires (Sanguines). Changement de genre en femme à Séquence 1 et 0.",
  sequences: [
    seq(9, "Apothecary", [
      ability("Potion Brewing", "Brasse des potions de base.", 3),
      ability("Herb Knowledge", "Identifie les propriétés de toute plante.", 2),
    ]),
    seq(8, "Beast Tamer", [
      ability("Animal Bond", "Lie un animal comme compagnon fidèle.", 10, 5),
      ability("Beast Communication", "Communique avec les animaux.", 5),
    ]),
    seq(7, "Vampire", [
      ability("Blood Drain", "Absorbe le sang pour se régénérer.", 18, 2),
      ability("Night Sight", "Vision nocturne et sens améliorés.", 10),
    ]),
    seq(6, "Potions Professor", [
      ability("Advanced Potions", "Crée des potions de haut niveau.", 35, 5),
      ability("Blood Magic", "Magie puissante alimentée par le sang.", 30, 3),
    ]),
    seq(5, "Scarlet Scholar", [
      ability("Sanguine Knowledge", "Savoir ancestral des Sanguines.", 60, 3),
      ability(
        "Blood Manipulation",
        "Contrôle le sang des êtres vivants.",
        70,
        5,
      ),
    ]),
    seq(4, "Shaman King", [
      ability("Spirit Pact", "Pacte avec les esprits de la nature.", 100, 5),
      ability(
        "Moonlight Magic",
        "Magie amplifiée par la lumière de la lune.",
        120,
        3,
      ),
    ]),
    seq(3, "High Summoner", [
      ability("Greater Summoning", "Invoque des entités puissantes.", 250, 10),
      ability(
        "Blood Ritual",
        "Rituels de sang aux effets dévastateurs.",
        200,
        8,
      ),
    ]),
    seq(2, "Life-Giver", [
      ability("Life Creation", "Crée la vie à partir de rien.", 450),
      ability("Regeneration Authority", "Autorité sur la régénération.", 400),
    ]),
    seq(1, "Beauty Goddess", [
      ability("Divine Beauty", "Beauté divine qui charme tout être.", 800),
      ability("Moon Authority", "Autorité sur la Lune et ses pouvoirs.", 700),
    ]),
    seq(0, "Moon", [
      ability(
        "Divinité — Moon",
        "Puissance divine sur la lune, le sang et la beauté.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: FATHER OF DEVILS (originally from Outer Deities)
//  Pathways: Abyss, Chained
// ═══════════════════════════════════════════════════════════════════════

// 19 — ABYSS PATHWAY (Criminal)
// Adjacent: Chained

const abyssPathway: Pathway = {
  id: 19,
  name: "Voie de l'Abysse",
  god_name: "Père des Démons (Father of Devils)",
  domain: "Démons, Péché, Désir, Corruption",
  color_hex: "#0D0D0D",
  adjacent_pathway_ids: [20],
  description:
    "La voie des démons et des créatures de l'Abysse. Les démons et diables descendent de cette voie.",
  sequences: [
    seq(9, "Criminal", [
      ability("Street Smarts", "Instinct de survie en milieu urbain.", 2),
      ability("Dirty Fighting", "Bonus en combat improvisé.", 3),
    ]),
    seq(8, "Unwinged Angel", [
      ability(
        "Demonic Mutation",
        "Mutations corporelles augmentant les capacités.",
        10,
        3,
      ),
      ability("Intimidation Aura", "Aura qui terrorise les faibles.", 8, 2),
    ]),
    seq(7, "Serial Killer", [
      ability(
        "Killing Instinct",
        "Instinct de tueur, repère les faiblesses.",
        18,
        2,
      ),
      ability(
        "Fear Manifestation",
        "Projette la peur dans l'esprit des cibles.",
        15,
        3,
      ),
    ]),
    seq(6, "Devil", [
      ability(
        "Devil Transformation",
        "Se transforme en Diable de grande puissance.",
        35,
        5,
      ),
      ability(
        "Sin Exploitation",
        "Exploite les péchés de la cible pour la manipuler.",
        30,
        3,
      ),
    ]),
    seq(5, "Desire Apostle", [
      ability("Desire Manipulation", "Manipule les désirs des cibles.", 60, 5),
      ability(
        "Corruption Spread",
        "Propage la corruption dans une zone.",
        70,
        8,
      ),
    ]),
    seq(4, "Demon", [
      ability(
        "Demon Form",
        "Forme de démon majeur, puissance colossale.",
        120,
        8,
      ),
      ability(
        "Sin Domain",
        "Zone de péché où les vices sont amplifiés.",
        100,
        5,
      ),
    ]),
    seq(3, "Blatherer", [
      ability(
        "Reality Corruption",
        "Corrompt la réalité par les mots.",
        250,
        10,
      ),
      ability("Abyssal Gate", "Ouvre un portail vers l'Abysse.", 200, 12),
    ]),
    seq(2, "Bloody Archduke", [
      ability("Blood Authority", "Autorité sur le sang et la violence.", 450),
      ability("Demonic Army", "Commande une armée de démons.", 400),
    ]),
    seq(1, "Filthy Monarch", [
      ability("Sin Sovereignty", "Souveraineté sur le péché.", 800),
      ability("Abyssal Dominion", "Règne sur l'Abysse.", 700),
    ]),
    seq(0, "Abyss", [
      ability(
        "Divinité — Father of Devils",
        "Puissance divine sur les démons et l'Abysse.",
        2000,
      ),
    ]),
  ],
};

// 20 — CHAINED PATHWAY (Prisoner)
// Adjacent: Abyss

const chainedPathway: Pathway = {
  id: 20,
  name: "Voie de l'Enchaîné",
  god_name: "Père des Démons (Father of Devils)",
  domain: "Mutation, Silence, Malédiction, Chaînes",
  color_hex: "#3D3D3D",
  adjacent_pathway_ids: [19],
  description:
    "La voie des prisonniers et des maudits. Les Mutants descendent de cette voie. Chaque avancement apporte un changement physique distinct.",
  sequences: [
    seq(9, "Prisoner", [
      ability(
        "Prison Sense",
        "Perçoit les restrictions et les enfermements.",
        2,
      ),
      ability("Escape Artist", "S'échappe de liens normaux.", 3),
    ]),
    seq(8, "Lunatic", [
      ability("Madness Resistance", "Résistance à la folie.", 8),
      ability("Berserk Strength", "Force décuplée en état de folie.", 10, 3),
    ]),
    seq(7, "Werewolf", [
      ability("Wolf Transformation", "Se transforme en loup-garou.", 18, 5),
      ability("Enhanced Senses", "Sens lupins surdéveloppés.", 10),
    ]),
    seq(6, "Zombie", [
      ability("Undead Body", "Corps mort-vivant résistant aux dégâts.", 30),
      ability("Regeneration", "Régénération corporelle continue.", 35, 5),
    ]),
    seq(5, "Wraith", [
      ability("Spectral Form", "Forme spectrale intangible.", 60, 5),
      ability("Soul Attack", "Attaque l'âme directement.", 70, 3),
    ]),
    seq(4, "Puppet", [
      ability("String Control", "Contrôle des marionnettes vivantes.", 120, 5),
      ability(
        "Silent Prison",
        "Zone de silence absolu et d'emprisonnement.",
        100,
        8,
      ),
    ]),
    seq(3, "Disciple of Silence", [
      ability(
        "Absolute Silence",
        "Silence divin qui annule les sorts vocaux.",
        250,
        10,
      ),
      ability(
        "Chain Binding",
        "Chaînes surnaturelles qui emprisonnent.",
        200,
        8,
      ),
    ]),
    seq(2, "Ancient Bane", [
      ability("Ancient Curse", "Malédiction ancienne dévastatrice.", 450),
      ability("Mutation Authority", "Commande les mutations.", 400),
    ]),
    seq(1, "Abomination", [
      ability(
        "Abomination Form",
        "Forme d'abomination transcendant la réalité.",
        800,
      ),
      ability(
        "Chain Sovereignty",
        "Souveraineté sur les chaînes et les prisons.",
        700,
      ),
    ]),
    seq(0, "Chained", [
      ability(
        "Divinité — Chained",
        "Puissance divine sur les chaînes, le silence et la mutation.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
//  GROUP: THE ANARCHY (originally from Outer Deities — Son of Chaos)
//  Pathways: Black Emperor, Justiciar
// ═══════════════════════════════════════════════════════════════════════

// 21 — BLACK EMPEROR PATHWAY (Lawyer)
// Adjacent: Justiciar

const blackEmperorPathway: Pathway = {
  id: 21,
  name: "Voie de l'Empereur Noir",
  god_name: "L'Anarchie (The Anarchy / Son of Chaos)",
  domain: "Corruption, Pouvoir, Anarchie, Lois Perverties",
  color_hex: "#1C1C1C",
  adjacent_pathway_ids: [22],
  description:
    "La voie de ceux qui corrompent les lois et s'emparent du pouvoir par le chaos. L'opposé de la Voie du Justicier.",
  sequences: [
    seq(9, "Lawyer", [
      ability("Legal Manipulation", "Exploite les failles des lois.", 3),
      ability("Persuasion", "Argumentation convaincante surhumaine.", 2),
    ]),
    seq(8, "Barbarian", [
      ability("Brute Force", "Force brute décuplée.", 10, 1),
      ability("Savage Resilience", "Résistance à la douleur.", 8),
    ]),
    seq(7, "Briber", [
      ability(
        "Corruption",
        "Corrompt une cible par des offres irrésistibles.",
        18,
        3,
      ),
      ability("Black Market", "Accès à des ressources interdites.", 15, 5),
    ]),
    seq(6, "Baron of Corruption", [
      ability("Network of Corruption", "Réseau de corruption étendu.", 35, 5),
      ability("Power Usurpation", "Vol de pouvoir et d'autorité.", 30, 3),
    ]),
    seq(5, "Mentor of Disorder", [
      ability("Chaos Seeding", "Sème le chaos et le désordre.", 60, 5),
      ability(
        "Rebellion Incitement",
        "Incite les foules à la rébellion.",
        70,
        8,
      ),
    ]),
    seq(4, "Earl of the Fallen", [
      ability("Dark Authority", "Autorité sombre sur les corrompus.", 120, 8),
      ability("Fallen Army", "Armée de sbires déchus.", 100, 10),
    ]),
    seq(3, "Frenzied Mage", [
      ability(
        "Chaos Magic",
        "Magie chaotique imprévisible et puissante.",
        250,
        10,
      ),
      ability("Anarchy Domain", "Zone de pure anarchie.", 200, 12),
    ]),
    seq(2, "Duke of Entropy", [
      ability("Entropy Authority", "L'entropie obéit à sa volonté.", 450),
      ability("Order Dissolution", "Dissout tout ordre dans une zone.", 400),
    ]),
    seq(1, "Prince of Abolition", [
      ability("Abolition", "Abolit les lois mêmes de la réalité.", 800),
      ability(
        "Imperial Corruption",
        "Corrompt les structures de pouvoir.",
        700,
      ),
    ]),
    seq(0, "Black Emperor", [
      ability(
        "Divinité — The Anarchy",
        "Puissance divine sur l'anarchie et la corruption.",
        2000,
      ),
    ]),
  ],
};

// 22 — JUSTICIAR PATHWAY (Arbiter)
// Adjacent: Black Emperor

const justiciarPathway: Pathway = {
  id: 22,
  name: "Voie du Justicier",
  god_name: "L'Anarchie (The Anarchy / Son of Chaos)",
  domain: "Justice, Ordre, Loi, Discipline",
  color_hex: "#4682B4",
  adjacent_pathway_ids: [21],
  description:
    "La voie de ceux qui imposent la loi et l'ordre. L'opposé de la Voie de l'Empereur Noir, mais du même groupe.",
  sequences: [
    seq(9, "Arbiter", [
      ability("Truth Detection", "Détecte si une personne ment.", 3),
      ability(
        "Authority Presence",
        "Aura d'autorité qui inspire le respect.",
        2,
      ),
    ]),
    seq(8, "Sheriff", [
      ability("Law Enforcement", "Compétences de maintien de l'ordre.", 8, 1),
      ability("Tracking", "Pistage et traque de fugitifs.", 10, 2),
    ]),
    seq(7, "Interrogator", [
      ability(
        "Forced Confession",
        "La cible ne peut s'empêcher de dire la vérité.",
        18,
        3,
      ),
      ability(
        "Pain Inducement",
        "Inflige la douleur sans laisser de traces.",
        15,
        2,
      ),
    ]),
    seq(6, "Judge", [
      ability(
        "Verdict",
        "Prononce un jugement qui inflige des dégâts aux coupables.",
        35,
        3,
      ),
      ability("Justice Shield", "Bouclier proportionnel à l'innocence.", 30, 5),
    ]),
    seq(5, "Disciplinary Paladin", [
      ability(
        "Order Aura",
        "Zone où le chaos et le mensonge sont impossibles.",
        60,
        10,
      ),
      ability("Holy Judgment", "Frappe sacrée contre les coupables.", 70, 3),
    ]),
    seq(4, "Imperative Mage", [
      ability("Command", "Ordre magique irrésistible.", 120, 8),
      ability("Law Field", "Zone où ses lois s'appliquent.", 100, 5),
    ]),
    seq(3, "Chaos Hunter", [
      ability("Chaos Purge", "Traque et élimine le chaos.", 250, 10),
      ability("Order Domain", "Domaine d'ordre absolu.", 200, 12),
    ]),
    seq(2, "Balancer", [
      ability(
        "Balance Authority",
        "Maintient l'équilibre entre ordre et chaos.",
        450,
      ),
      ability("Karmic Judgment", "Jugement karmique sur toute créature.", 400),
    ]),
    seq(1, "Hand of Order", [
      ability("Order Sovereignty", "Souveraineté sur l'ordre.", 800),
      ability("Ultimate Justice", "Justice ultime et irrévocable.", 700),
    ]),
    seq(0, "Justiciar", [
      ability(
        "Divinité — Justiciar",
        "Puissance divine sur la justice et l'ordre.",
        2000,
      ),
    ]),
  ],
};

// ═══════════════════════════════════════════════════════════════════════
// EXPORT — Toutes les 22 Voies Beyonder Standard
// ═══════════════════════════════════════════════════════════════════════

export const ALL_PATHWAYS: Pathway[] = [
  foolPathway, //  1 — Fool (Lord of Mysteries)
  errorPathway, //  2 — Error (Lord of Mysteries)
  doorPathway, //  3 — Door (Lord of Mysteries)
  visionaryPathway, //  4 — Visionary (God Almighty)
  sunPathway, //  5 — Sun (God Almighty)
  tyrantPathway, //  6 — Tyrant (God Almighty)
  whiteTowerPathway, //  7 — White Tower (God Almighty)
  hangedManPathway, //  8 — Hanged Man (God Almighty)
  darknessPathway, //  9 — Darkness (Eternal Darkness)
  deathPathway, // 10 — Death (Eternal Darkness)
  twilightGiantPathway, // 11 — Twilight Giant (Eternal Darkness)
  demonessPathway, // 12 — Demoness (Calamity of Destruction)
  redPriestPathway, // 13 — Red Priest (Calamity of Destruction)
  hermitPathway, // 14 — Hermit (Demon of Knowledge)
  paragonPathway, // 15 — Paragon (Demon of Knowledge)
  wheelOfFortunePathway, // 16 — Wheel of Fortune (Key of Light)
  motherPathway, // 17 — Mother (Goddess of Origin)
  moonPathway, // 18 — Moon (Goddess of Origin)
  abyssPathway, // 19 — Abyss (Father of Devils)
  chainedPathway, // 20 — Chained (Father of Devils)
  blackEmperorPathway, // 21 — Black Emperor (The Anarchy)
  justiciarPathway, // 22 — Justiciar (The Anarchy)
];

// ═══════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════

/** Recherche une voie par son ID */
export function getPathwayById(id: number): Pathway | undefined {
  return ALL_PATHWAYS.find((p) => p.id === id);
}

/** Recherche une voie par son nom (insensible à la casse) */
export function getPathwayByName(name: string): Pathway | undefined {
  const lower = name.toLowerCase();
  return ALL_PATHWAYS.find((p) => p.name.toLowerCase().includes(lower));
}

/** Retourne les voies adjacentes d'une voie donnée */
export function getAdjacentPathways(pathwayId: number): Pathway[] {
  const pathway = getPathwayById(pathwayId);
  if (!pathway) return [];
  return pathway.adjacent_pathway_ids
    .map(getPathwayById)
    .filter((p): p is Pathway => p !== undefined);
}

/** Retourne le nom d'une séquence pour une voie/niveau donné */
export function getSequenceName(pathwayId: number, level: number): string {
  const pathway = getPathwayById(pathwayId);
  if (!pathway) return "Inconnu";
  const s = pathway.sequences.find((sq) => sq.level === level);
  return s?.name ?? "Inconnu";
}

/** Retourne toutes les voies groupées par groupes Above the Sequence */
export function getPathwayGroups(): Record<string, Pathway[]> {
  return {
    "Lord of Mysteries": [foolPathway, errorPathway, doorPathway],
    "God Almighty": [
      visionaryPathway,
      sunPathway,
      tyrantPathway,
      whiteTowerPathway,
      hangedManPathway,
    ],
    "Eternal Darkness": [darknessPathway, deathPathway, twilightGiantPathway],
    "Calamity of Destruction": [demonessPathway, redPriestPathway],
    "Demon of Knowledge": [hermitPathway, paragonPathway],
    "Key of Light": [wheelOfFortunePathway],
    "Goddess of Origin": [motherPathway, moonPathway],
    "Father of Devils": [abyssPathway, chainedPathway],
    "The Anarchy": [blackEmperorPathway, justiciarPathway],
  };
}

/** Retourne toutes les voies groupées par paires adjacentes */
export function getPathwayPairs(): [Pathway, Pathway][] {
  const pairs: [Pathway, Pathway][] = [];
  const visited = new Set<number>();

  for (const pathway of ALL_PATHWAYS) {
    if (visited.has(pathway.id)) continue;
    visited.add(pathway.id);

    for (const adjId of pathway.adjacent_pathway_ids) {
      if (!visited.has(adjId)) {
        const adj = getPathwayById(adjId);
        if (adj) {
          pairs.push([pathway, adj]);
          visited.add(adjId);
        }
      }
    }
  }

  return pairs;
}
