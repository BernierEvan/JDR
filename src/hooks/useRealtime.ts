// ═══════════════════════════════════════════════════════════
// HOOK : useRealtime — Beyonder's Path
// Hook React pour gérer les abonnements Realtime Supabase.
// Se désabonne proprement au démontage du composant.
// ═══════════════════════════════════════════════════════════

"use client";

import { useEffect, useRef, useCallback } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import type { Character, ChatMessage, GMWhisper, Campaign } from "@/types/game";
import {
  createPlayerChannel,
  createGMChannel,
  unsubscribeChannel,
} from "@/lib/realtime/subscriptions";

// ── Hook joueur ─────────────────────────────────────────

interface UsePlayerRealtimeOptions {
  campaignId: string;
  characterId: string;
  onCharacterUpdate?: (character: Partial<Character>) => void;
  onNewMessage?: (message: ChatMessage) => void;
  onWhisper?: (whisper: GMWhisper) => void;
  onCampaignUpdate?: (campaign: Partial<Campaign>) => void;
}

/**
 * Hook qui gère l'abonnement Realtime pour un joueur.
 * Se connecte automatiquement au montage et se déconnecte au démontage.
 */
export function usePlayerRealtime({
  campaignId,
  characterId,
  onCharacterUpdate,
  onNewMessage,
  onWhisper,
  onCampaignUpdate,
}: UsePlayerRealtimeOptions) {
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!campaignId || !characterId) return;

    // Création du canal avec les callbacks
    const channel = createPlayerChannel(campaignId, characterId, {
      onCharacterUpdate,
      onNewMessage,
      onWhisper,
      onCampaignUpdate,
    });

    // Souscription
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        console.log(`[Realtime] Joueur connecté — Campagne: ${campaignId}`);
      }
    });

    channelRef.current = channel;

    // Nettoyage au démontage
    return () => {
      if (channelRef.current) {
        unsubscribeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
    // On ne re-souscrit que si les IDs changent, pas les callbacks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignId, characterId]);

  return channelRef;
}

// ── Hook MJ ─────────────────────────────────────────────

interface UseGMRealtimeOptions {
  campaignId: string;
  onAnyCharacterChange?: (payload: Record<string, unknown>) => void;
  onNewRitual?: (payload: Record<string, unknown>) => void;
  onNewMessage?: (message: ChatMessage) => void;
  onPendingAction?: (payload: Record<string, unknown>) => void;
}

/**
 * Hook qui gère l'abonnement Realtime pour le Maître du Jeu.
 * Écoute tous les événements de la campagne.
 */
export function useGMRealtime({
  campaignId,
  onAnyCharacterChange,
  onNewRitual,
  onNewMessage,
  onPendingAction,
}: UseGMRealtimeOptions) {
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!campaignId) return;

    const channel = createGMChannel(campaignId, {
      onAnyCharacterChange,
      onNewRitual,
      onNewMessage,
      onPendingAction,
    });

    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        console.log(`[Realtime] MJ connecté — Campagne: ${campaignId}`);
      }
    });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        unsubscribeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignId]);

  return channelRef;
}

// ── Hook de présence ────────────────────────────────────

/**
 * Fonction utilitaire : vérifie si Supabase est correctement configuré.
 * Retourne true si les variables d'environnement sont présentes.
 */
export function useIsSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://placeholder.supabase.co"
  );
}
