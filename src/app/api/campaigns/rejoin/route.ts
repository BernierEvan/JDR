// ═══════════════════════════════════════════════════════════
// API : Reconnecter un joueur — POST /api/campaigns/rejoin
// Un joueur existant revient avec son token personnel.
// ═══════════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { playerToken } = body as { playerToken?: string };

    if (!playerToken) {
      return NextResponse.json(
        { error: "Token joueur manquant." },
        { status: 400 },
      );
    }

    const supabase = createServerSupabaseClient();

    // Recherche du personnage par token
    const { data: character, error } = await supabase
      .from("characters")
      .select("id, campaign_id, name")
      .eq("player_token", playerToken.trim())
      .single();

    if (error || !character) {
      return NextResponse.json(
        {
          error:
            "Aucun Beyonder ne correspond à ce token. Le Brouillard Gris a peut-être effacé votre existence.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      campaignId: character.campaign_id,
      characterId: character.id,
      characterName: character.name,
      playerToken: playerToken.trim(),
      message: `Content de vous revoir, ${character.name}.`,
    });
  } catch (err) {
    console.error("[REJOIN_CAMPAIGN] Erreur inattendue :", err);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 },
    );
  }
}
