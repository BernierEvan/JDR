// ═══════════════════════════════════════════════════════════
// PASSWORD ROTATION — Beyonder's Path
// Rotation automatique des mots de passe de campagne.
// Sécurité LOTM : les mots de passe changent régulièrement
// pour éviter les accès non autorisés.
// ═══════════════════════════════════════════════════════════

import { v4 as uuidv4 } from "uuid";

// ── Types ────────────────────────────────────────────────

export interface PasswordRotationConfig {
  /** Durée de validité en heures (par défaut : 24h) */
  rotationIntervalHours: number;
  /** Longueur du mot de passe généré */
  passwordLength: number;
  /** Préfixe thématique (optionnel) */
  prefix: string;
  /** Nombre de rotations maximum conservées en historique */
  maxHistory: number;
}

export interface PasswordEntry {
  password: string;
  createdAt: string;
  expiresAt: string;
  rotationNumber: number;
}

export interface PasswordRotationState {
  currentPassword: string;
  createdAt: string;
  expiresAt: string;
  rotationNumber: number;
  history: PasswordEntry[];
}

// ── Configuration par défaut ─────────────────────────────

export const DEFAULT_ROTATION_CONFIG: PasswordRotationConfig = {
  rotationIntervalHours: 24,
  passwordLength: 8,
  prefix: "",
  maxHistory: 10,
};

// ── Générateur thématique LOTM ───────────────────────────

const LOTM_WORDS = [
  "Fog",
  "Seal",
  "Moon",
  "Star",
  "Abyss",
  "Storm",
  "Dawn",
  "Dusk",
  "Veil",
  "Rune",
  "Pyre",
  "Glyph",
  "Oath",
  "Rite",
  "Hymn",
  "Writ",
  "Hex",
  "Bane",
  "Halo",
  "Myth",
  "Seer",
  "Fate",
  "Void",
  "Ward",
  "Bolt",
  "Ash",
  "Claw",
  "Fang",
  "Bone",
  "Mist",
  "Orb",
  "Echo",
];

const LOTM_NUMBERS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Génère un mot de passe thématique (ex: "Fog42-Seal" ou "Abyss7-Rune").
 */
export function generateThematicPassword(
  config: PasswordRotationConfig = DEFAULT_ROTATION_CONFIG,
): string {
  const word1 = LOTM_WORDS[Math.floor(Math.random() * LOTM_WORDS.length)];
  const word2 = LOTM_WORDS[Math.floor(Math.random() * LOTM_WORDS.length)];
  const num1 = LOTM_NUMBERS[Math.floor(Math.random() * 10)];
  const num2 = LOTM_NUMBERS[Math.floor(Math.random() * 10)];

  const base = `${word1}${num1}${num2}-${word2}`;
  const prefix = config.prefix ? `${config.prefix}-` : "";

  return `${prefix}${base}`.slice(0, config.passwordLength + prefix.length);
}

/**
 * Génère un mot de passe aléatoire simple (fallback).
 */
export function generateRandomPassword(length: number = 8): string {
  return uuidv4().replace(/-/g, "").slice(0, length).toUpperCase();
}

// ── Rotation ─────────────────────────────────────────────

/**
 * Vérifie si le mot de passe courant a expiré.
 */
export function isPasswordExpired(state: PasswordRotationState): boolean {
  return new Date() >= new Date(state.expiresAt);
}

/**
 * Temps restant avant expiration (en ms). Négatif si expiré.
 */
export function getTimeUntilExpiration(state: PasswordRotationState): number {
  return new Date(state.expiresAt).getTime() - Date.now();
}

/**
 * Formate le temps restant en string lisible.
 */
export function formatTimeRemaining(ms: number): string {
  if (ms <= 0) return "Expiré";

  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) return `${hours}h ${minutes}min`;
  if (minutes > 0) return `${minutes} min`;
  return "< 1 min";
}

/**
 * Effectue une rotation de mot de passe.
 * Retourne le nouvel état avec l'ancien mot de passe archivé.
 */
export function rotatePassword(
  currentState: PasswordRotationState,
  config: PasswordRotationConfig = DEFAULT_ROTATION_CONFIG,
): PasswordRotationState {
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + config.rotationIntervalHours * 60 * 60 * 1000,
  );
  const newPassword = generateThematicPassword(config);

  // Archiver l'ancien mot de passe
  const oldEntry: PasswordEntry = {
    password: currentState.currentPassword,
    createdAt: currentState.createdAt,
    expiresAt: currentState.expiresAt,
    rotationNumber: currentState.rotationNumber,
  };

  const history = [oldEntry, ...currentState.history].slice(
    0,
    config.maxHistory,
  );

  return {
    currentPassword: newPassword,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    rotationNumber: currentState.rotationNumber + 1,
    history,
  };
}

/**
 * Crée l'état initial de rotation pour une nouvelle campagne.
 */
export function createInitialPasswordState(
  config: PasswordRotationConfig = DEFAULT_ROTATION_CONFIG,
): PasswordRotationState {
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + config.rotationIntervalHours * 60 * 60 * 1000,
  );

  return {
    currentPassword: generateThematicPassword(config),
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    rotationNumber: 1,
    history: [],
  };
}

/**
 * Vérifie si un mot de passe donné correspond au courant ou à un récent encore valide.
 * Utile pour le grace period lors d'une rotation.
 */
export function validatePassword(
  attempt: string,
  state: PasswordRotationState,
  gracePeriodMs: number = 5 * 60 * 1000, // 5 minutes
): { valid: boolean; isCurrent: boolean; reason: string } {
  // Vérifier le mot de passe courant
  if (attempt === state.currentPassword) {
    if (isPasswordExpired(state)) {
      return {
        valid: false,
        isCurrent: true,
        reason: "Mot de passe expiré. Demandez au MJ le nouveau.",
      };
    }
    return { valid: true, isCurrent: true, reason: "Accès autorisé." };
  }

  // Vérifier si c'est l'ancien mot de passe (grace period)
  if (state.history.length > 0) {
    const lastEntry = state.history[0];
    if (attempt === lastEntry.password) {
      const expiredSince = Date.now() - new Date(lastEntry.expiresAt).getTime();
      if (expiredSince <= gracePeriodMs) {
        return {
          valid: true,
          isCurrent: false,
          reason: "Ancien mot de passe accepté (période de grâce).",
        };
      }
    }
  }

  return { valid: false, isCurrent: false, reason: "Mot de passe incorrect." };
}
