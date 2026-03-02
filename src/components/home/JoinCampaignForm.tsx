"use client";

// ═══════════════════════════════════════════════════════════
// FORMULAIRE POUR REJOINDRE UNE CAMPAGNE — Beyonder's Path
// Le joueur entre le code de la table pour rejoindre.
// Deux modes : mot de passe rotatif ou token joueur existant.
// ═══════════════════════════════════════════════════════════

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";

interface JoinCampaignFormProps {
  onBack: () => void;
}

type JoinMode = "password" | "token";

export default function JoinCampaignForm({ onBack }: JoinCampaignFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<JoinMode>("password");
  const [password, setPassword] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [existingToken, setExistingToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Rejoint via mot de passe rotatif (nouveau joueur) */
  async function handleJoinWithPassword() {
    if (!password.trim() || !playerName.trim()) {
      setError(
        "Le mot de passe et votre nom sont requis pour franchir le seuil.",
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/campaigns/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: password.trim(),
          playerName: playerName.trim(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Le Brouillard Gris vous repousse...");
      }

      const data = await response.json();
      // Sauvegarde du token joueur en localStorage
      localStorage.setItem(`bp_token_${data.campaignId}`, data.playerToken);
      router.push(`/campaign/${data.campaignId}/player/${data.playerToken}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inattendue.");
    } finally {
      setLoading(false);
    }
  }

  /** Rejoint via token existant (joueur de retour) */
  async function handleJoinWithToken() {
    if (!existingToken.trim()) {
      setError("Votre token d'accès est votre identité. Entrez-le.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/campaigns/rejoin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerToken: existingToken.trim() }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.error || "Ce token ne correspond à aucun Beyonder connu...",
        );
      }

      const data = await response.json();
      localStorage.setItem(`bp_token_${data.campaignId}`, data.playerToken);
      router.push(`/campaign/${data.campaignId}/player/${data.playerToken}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inattendue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      <ParchmentCard variant="elevated" padding="lg" ornate>
        {/* En-tête */}
        <div className="mb-6 text-center">
          <h2
            className="mb-1 text-2xl font-bold"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--accent-gold)",
            }}
          >
            Rejoindre une Table
          </h2>
          <p
            className="text-sm italic"
            style={{
              fontFamily: '"IM Fell English", serif',
              color: "var(--text-muted)",
            }}
          >
            Entrez le mot de passe communiqué par le Maître du Jeu, ou utilisez
            votre token personnel.
          </p>
        </div>

        <MysticalDivider variant="simple" />

        {/* Sélecteur de mode */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => {
              setMode("password");
              setError(null);
            }}
            className="flex-1 rounded-md px-3 py-2 text-sm transition-all duration-200"
            style={{
              fontFamily: '"Spectral", serif',
              backgroundColor:
                mode === "password" ? "var(--accent-gold)" : "transparent",
              color: mode === "password" ? "#1a1208" : "var(--text-secondary)",
              border: `1px solid ${mode === "password" ? "var(--accent-gold)" : "var(--border-light)"}`,
            }}
          >
            Nouveau Joueur
          </button>
          <button
            onClick={() => {
              setMode("token");
              setError(null);
            }}
            className="flex-1 rounded-md px-3 py-2 text-sm transition-all duration-200"
            style={{
              fontFamily: '"Spectral", serif',
              backgroundColor:
                mode === "token" ? "var(--accent-gold)" : "transparent",
              color: mode === "token" ? "#1a1208" : "var(--text-secondary)",
              border: `1px solid ${mode === "token" ? "var(--accent-gold)" : "var(--border-light)"}`,
            }}
          >
            Retour à la Table
          </button>
        </div>

        {/* Formulaire selon le mode */}
        {mode === "password" ? (
          <div className="space-y-4">
            {/* Nom du joueur */}
            <div>
              <label
                className="mb-1 block text-sm font-semibold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-secondary)",
                }}
              >
                Votre Nom
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Comment vous appelez-vous, voyageur ?"
                maxLength={40}
                className="w-full rounded-lg border px-4 py-3 text-base transition-all focus:outline-none"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-light)",
                  color: "var(--text-primary)",
                  fontFamily: '"IM Fell English", serif',
                }}
              />
            </div>

            {/* Mot de passe rotatif */}
            <div>
              <label
                className="mb-1 block text-sm font-semibold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-secondary)",
                }}
              >
                Mot de Passe de la Table
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleJoinWithPassword()}
                placeholder="Ex: Fol-Ark-Mys-Veil"
                className="w-full rounded-lg border px-4 py-3 text-base transition-all focus:outline-none"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-light)",
                  color: "var(--text-primary)",
                  fontFamily: "monospace",
                  letterSpacing: "0.05em",
                }}
              />
              <p
                className="mt-1 text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                Ce mot de passe change toutes les 5 minutes. Demandez la version
                actuelle au MJ.
              </p>
            </div>

            <GoldenButton
              variant="primary"
              size="md"
              fullWidth
              loading={loading}
              onClick={handleJoinWithPassword}
            >
              Franchir le Seuil
            </GoldenButton>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Token joueur existant */}
            <div>
              <label
                className="mb-1 block text-sm font-semibold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-secondary)",
                }}
              >
                Token Personnel
              </label>
              <input
                type="text"
                value={existingToken}
                onChange={(e) => setExistingToken(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleJoinWithToken()}
                placeholder="Votre token unique..."
                className="w-full rounded-lg border px-4 py-3 text-base transition-all focus:outline-none"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-light)",
                  color: "var(--accent-gold)",
                  fontFamily: "monospace",
                }}
              />
              <p
                className="mt-1 text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                Le token a été attribué lors de votre première connexion.
                Vérifiez votre historique.
              </p>
            </div>

            <GoldenButton
              variant="primary"
              size="md"
              fullWidth
              loading={loading}
              onClick={handleJoinWithToken}
            >
              Reprendre ma Place
            </GoldenButton>
          </div>
        )}

        {/* Message d'erreur */}
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-sm"
            style={{
              color: "var(--color-danger)",
              fontFamily: '"IM Fell English", serif',
            }}
          >
            ⚠ {error}
          </motion.p>
        )}

        <MysticalDivider variant="simple" className="mt-4" />

        {/* Retour */}
        <div className="text-center">
          <GoldenButton variant="ghost" size="sm" onClick={onBack}>
            ← Retour au Portail
          </GoldenButton>
        </div>
      </ParchmentCard>
    </motion.div>
  );
}
