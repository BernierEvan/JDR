// ═══════════════════════════════════════════════════════════
// API : Création de campagne — POST /api/campaigns/create
// Crée une nouvelle table de jeu avec un token MJ unique
// et un mot de passe rotatif initial.
// ═══════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { v4 as uuidv4 } from "uuid";

/** Syllabes LOTM pour la génération de mots de passe thématiques */
const PASSWORD_SYLLABLES = [
  "Fol",
  "Ark",
  "Mys",
  "Veil",
  "Grey",
  "Seq",
  "Bey",
  "Ond",
  "Path",
  "Rune",
  "Seal",
  "Dusk",
  "Moon",
  "Star",
  "Fog",
  "Dread",
  "Lore",
  "Grim",
  "Fate",
  "Void",
  "Soul",
  "Wrath",
  "Shade",
  "Hex",
];

/** Génère un mot de passe rotatif thématique (4 syllabes séparées par des tirets) */
function generatePassword(): string {
  return Array.from(
    { length: 4 },
    () =>
      PASSWORD_SYLLABLES[Math.floor(Math.random() * PASSWORD_SYLLABLES.length)],
  ).join("-");
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name } = body as { name?: string };

    // Validation du nom de campagne
    if (!name || name.trim().length < 2) {
      return NextResponse.json(
        {
          error: "Le nom de la campagne doit comporter au moins 2 caractères.",
        },
        { status: 400 },
      );
    }

    if (name.trim().length > 60) {
      return NextResponse.json(
        { error: "Le nom de la campagne ne peut pas dépasser 60 caractères." },
        { status: 400 },
      );
    }

    // Génération des identifiants
    const gmToken = `gm_${uuidv4().replace(/-/g, "")}`;
    const initialPassword = generatePassword();

    // Hashage simple du mot de passe (en production, utiliser bcrypt via edge function)
    // Le password_plain est stocké car il est rotatif et visible uniquement du MJ
    const passwordHash = initialPassword; // À remplacer par un vrai hash en environnement de production

    const supabase = createServerSupabaseClient();

    // Insertion en base de données
    const { data, error } = await supabase
      .from("campaigns")
      .insert({
        name: name.trim(),
        password_hash: passwordHash,
        password_plain: initialPassword,
        password_expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        gm_token: gmToken,
        current_moon_phase: "new",
        chat_visible: true,
        spirit_world_active: false,
      })
      .select("id")
      .single();

    if (error) {
      console.error("[CREATE_CAMPAIGN] Erreur Supabase :", error);
      return NextResponse.json(
        {
          error:
            "Impossible de forger la Table. Le Brouillard Gris intervient.",
        },
        { status: 500 },
      );
    }

    // Création automatique de l'espace Sefirah Castle pour cette campagne
    await supabase.from("sefirah_castle").insert({
      campaign_id: data.id,
      throne_data: [],
      stored_items: [],
      anonymous_messages: [],
      current_occupants: [],
      time_dilation_factor: 1.0,
    });

    return NextResponse.json({
      campaignId: data.id,
      gmToken,
      password: initialPassword,
      message: "La Table a été forgée. Vous êtes le Maître du Jeu.",
    });
  } catch (err) {
    console.error("[CREATE_CAMPAIGN] Erreur inattendue :", err);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 },
    );
  }
}
