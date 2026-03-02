// ═══════════════════════════════════════════════════════════
// ABONNEMENTS REALTIME — Beyonder's Path
// Gestion centralisée des subscriptions Supabase Realtime.
// Tous les canaux temps réel sont initialisés ici.
// ═══════════════════════════════════════════════════════════

import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Character, ChatMessage, GMWhisper, Campaign } from "@/types/game";

// ── Types de callbacks ──────────────────────────────────

type CharacterUpdateCallback = (character: Partial<Character>) => void;
type ChatMessageCallback = (message: ChatMessage) => void;
type WhisperCallback = (whisper: GMWhisper) => void;
type CampaignUpdateCallback = (campaign: Partial<Campaign>) => void;
type AnyChangeCallback = (payload: Record<string, unknown>) => void;

// ── Canal joueur ────────────────────────────────────────

/**
 * Crée un canal Realtime pour un joueur spécifique.
 * Écoute les modifications de son personnage, les messages de chat,
 * les whispers du MJ, et les changements de campagne.
 */
export function createPlayerChannel(
  campaignId: string,
  characterId: string,
  callbacks: {
    onCharacterUpdate?: CharacterUpdateCallback;
    onNewMessage?: ChatMessageCallback;
    onWhisper?: WhisperCallback;
    onCampaignUpdate?: CampaignUpdateCallback;
  },
): RealtimeChannel {
  const channel = supabase.channel(`player:${campaignId}:${characterId}`);

  // Écoute les modifications de son propre personnage
  if (callbacks.onCharacterUpdate) {
    channel.on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "characters",
        filter: `id=eq.${characterId}`,
      },
      (payload) => {
        callbacks.onCharacterUpdate?.(payload.new as Partial<Character>);
      },
    );
  }

  // Écoute les nouveaux messages de chat de la campagne
  if (callbacks.onNewMessage) {
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "chat_messages",
        filter: `campaign_id=eq.${campaignId}`,
      },
      (payload) => {
        callbacks.onNewMessage?.(payload.new as ChatMessage);
      },
    );
  }

  // Écoute les whispers ciblés pour ce personnage
  if (callbacks.onWhisper) {
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "gm_whispers",
        filter: `target_character_id=eq.${characterId}`,
      },
      (payload) => {
        callbacks.onWhisper?.(payload.new as GMWhisper);
      },
    );
  }

  // Écoute les changements globaux de campagne (scène, lune, etc.)
  if (callbacks.onCampaignUpdate) {
    channel.on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "campaigns",
        filter: `id=eq.${campaignId}`,
      },
      (payload) => {
        callbacks.onCampaignUpdate?.(payload.new as Partial<Campaign>);
      },
    );
  }

  return channel;
}

// ── Canal MJ ───────────────────────────────────────────

/**
 * Crée un canal Realtime pour le Maître du Jeu.
 * Le MJ écoute TOUS les changements de la campagne.
 */
export function createGMChannel(
  campaignId: string,
  callbacks: {
    onAnyCharacterChange?: AnyChangeCallback;
    onNewRitual?: AnyChangeCallback;
    onNewMessage?: ChatMessageCallback;
    onPendingAction?: AnyChangeCallback;
  },
): RealtimeChannel {
  const channel = supabase.channel(`gm:${campaignId}`);

  // Écoute tous les changements de personnages
  if (callbacks.onAnyCharacterChange) {
    channel.on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "characters",
        filter: `campaign_id=eq.${campaignId}`,
      },
      (payload) => {
        callbacks.onAnyCharacterChange?.(
          payload.new as Record<string, unknown>,
        );
      },
    );
  }

  // Écoute les nouveaux rituels initiés par les joueurs
  if (callbacks.onNewRitual) {
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "rituals",
        filter: `campaign_id=eq.${campaignId}`,
      },
      (payload) => {
        callbacks.onNewRitual?.(payload.new as Record<string, unknown>);
      },
    );
  }

  // Écoute les messages de chat
  if (callbacks.onNewMessage) {
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "chat_messages",
        filter: `campaign_id=eq.${campaignId}`,
      },
      (payload) => {
        callbacks.onNewMessage?.(payload.new as ChatMessage);
      },
    );
  }

  // Écoute les nouvelles actions en attente
  if (callbacks.onPendingAction) {
    channel.on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "gm_pending_actions",
        filter: `campaign_id=eq.${campaignId}`,
      },
      (payload) => {
        callbacks.onPendingAction?.(payload.new as Record<string, unknown>);
      },
    );
  }

  return channel;
}

/**
 * Désinscrit proprement un canal Realtime.
 * À appeler dans le cleanup de useEffect.
 */
export function unsubscribeChannel(channel: RealtimeChannel): void {
  supabase.removeChannel(channel);
}
