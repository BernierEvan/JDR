// ═══════════════════════════════════════════════════════════
// CLIENT SUPABASE — Beyonder's Path : RPG Engine
// Client singleton pour les appels côté client (browser)
// ═══════════════════════════════════════════════════════════

import { createClient } from "@supabase/supabase-js";

// Variables d'environnement Supabase
// À configurer dans .env.local :
// NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
// NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-clé-anon-publique
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

if (!supabaseUrl || !supabaseAnonKey) {
  // En développement, on affiche un avertissement plutôt qu'un crash
  console.warn(
    "⚠️ [Beyonder's Path] Variables Supabase manquantes. " +
      "Configurez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans .env.local",
  );
}

/**
 * Client Supabase côté navigateur (singleton).
 * Utilise la clé anon publique — les accès sont contrôlés
 * par les API Routes et le RLS en base de données.
 */
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key",
  {
    realtime: {
      params: {
        // Activation du heartbeat pour détecter les déconnexions
        eventsPerSecond: 10,
      },
    },
  },
);

/**
 * Client Supabase côté serveur (pour les API Routes Next.js).
 * Utilise la clé service_role pour un accès administrateur complet.
 * NE JAMAIS exposer cette clé côté client.
 */
export function createServerSupabaseClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

  // Fallback : si la service_role key n'est pas configurée,
  // utiliser la clé anon (fonctionne car les politiques RLS sont ouvertes)
  const effectiveKey = serviceRoleKey || supabaseAnonKey;

  if (!serviceRoleKey) {
    console.warn(
      "⚠️ [Beyonder's Path] SUPABASE_SERVICE_ROLE_KEY manquante. " +
        "Utilisation de la clé anon en fallback.",
    );
  }

  return createClient(
    supabaseUrl || "https://placeholder.supabase.co",
    effectiveKey || "placeholder-key",
    {
      auth: {
        // Pas d'auto-refresh côté serveur
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
