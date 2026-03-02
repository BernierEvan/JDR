// ═══════════════════════════════════════════════════════════
// API : Rejoindre une campagne — POST /api/campaigns/join
// Un joueur rejoint avec le mot de passe rotatif.
// Crée un nouveau personnage avec un token unique.
// ═══════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { password, playerName } = body as {
      password?: string;
      playerName?: string;
    };

    // Validation des entrées
    if (!password || !playerName) {
      return NextResponse.json(
        { error: "Le mot de passe et le nom du joueur sont requis." },
        { status: 400 },
      );
    }

    if (playerName.trim().length < 2 || playerName.trim().length > 40) {
      return NextResponse.json(
        { error: "Le nom doit comporter entre 2 et 40 caractères." },
        { status: 400 },
      );
    }

    const supabase = createServerSupabaseClient();

    // Recherche de la campagne avec ce mot de passe actif et non expiré
    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .select("id, name, password_expires_at")
      .eq("password_plain", password.trim())
      .single();

    if (campaignError || !campaign) {
      return NextResponse.json(
        {
          error:
            "Mot de passe incorrect ou expiré. Demandez un nouveau mot de passe au Maître du Jeu.",
        },
        { status: 401 },
      );
    }

    // Vérification de l'expiration du mot de passe
    const expiresAt = new Date(campaign.password_expires_at);
    if (expiresAt < new Date()) {
      return NextResponse.json(
        {
          error:
            "Ce mot de passe a expiré. Le sablier s'est écoulé. Demandez le nouveau au MJ.",
        },
        { status: 401 },
      );
    }

    // Génération du token unique du joueur
    const playerToken = `player_${uuidv4().replace(/-/g, "")}`;

    // Création du personnage initial (citoyen ordinaire, sans pouvoirs)
    const { data: character, error: charError } = await supabase
      .from("characters")
      .insert({
        campaign_id: campaign.id,
        player_token: playerToken,
        name: playerName.trim(),
        is_alive: true,
        is_evil_spirit: false,
        sequence_level: 9,
        knows_sequences_exist: false,
        knows_sequence_zero: false,
        hp_current: 10,
        hp_max: 10,
        spirituality_current: 0, // Un citoyen ordinaire n'a pas de spiritualité
        spirituality_max: 0,
        mental_stability: 100,
        corruption: 0,
        digestion_progress: 0,
        potion_consumed: false,
        acting_journal: "",
        physical_state: "healthy",
        mutations: [],
        has_spirit_messenger: false,
      })
      .select("id")
      .single();

    if (charError) {
      console.error("[JOIN_CAMPAIGN] Erreur création personnage :", charError);
      return NextResponse.json(
        {
          error:
            "Impossible de créer votre personnage. Les Forces de Scellage interviennent.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      campaignId: campaign.id,
      campaignName: campaign.name,
      characterId: character.id,
      playerToken,
      message: `Bienvenue, ${playerName}. Votre destin commence ici. Conservez votre token : ${playerToken}`,
    });
  } catch (err) {
    console.error("[JOIN_CAMPAIGN] Erreur inattendue :", err);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 },
    );
  }
}
