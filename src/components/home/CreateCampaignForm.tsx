"use client";

// ═══════════════════════════════════════════════════════════
// FORMULAIRE DE CRÉATION DE CAMPAGNE — Beyonder's Path
// Le MJ crée une partie et reçoit un token secret.
// ═══════════════════════════════════════════════════════════

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";

interface CreateCampaignFormProps {
  onBack: () => void;
}

export default function CreateCampaignForm({
  onBack,
}: CreateCampaignFormProps) {
  const router = useRouter();
  const [campaignName, setCampaignName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    campaignId: string;
    gmToken: string;
  } | null>(null);

  /** Soumet la création de campagne à l'API */
  async function handleCreate() {
    if (!campaignName.trim()) {
      setError("Nommez votre campagne, Maître du Jeu.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/campaigns/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: campaignName.trim() }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.error || "Le Brouillard Gris empêche la création...",
        );
      }

      const data = await response.json();
      setResult({
        campaignId: data.campaignId,
        gmToken: data.gmToken,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inattendue.");
    } finally {
      setLoading(false);
    }
  }

  /** Copie le token MJ dans le presse-papier */
  async function copyToken() {
    if (result) {
      await navigator.clipboard.writeText(result.gmToken);
    }
  }

  /** Navigue vers le dashboard MJ */
  function enterCampaign() {
    if (result) {
      router.push(`/campaign/${result.campaignId}/gm?token=${result.gmToken}`);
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
            Forger une Nouvelle Table
          </h2>
          <p
            className="text-sm italic"
            style={{
              fontFamily: '"IM Fell English", serif',
              color: "var(--text-muted)",
            }}
          >
            Vous êtes le Maître du Jeu. Le destin des Beyonders repose entre vos
            mains.
          </p>
        </div>

        <MysticalDivider variant="simple" />

        {/* Résultat de création réussie */}
        {result ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div
              className="rounded-lg border p-4"
              style={{
                backgroundColor: "rgba(45, 80, 22, 0.1)",
                borderColor: "var(--color-success)",
              }}
            >
              <p
                className="mb-2 text-sm font-bold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--color-success)",
                }}
              >
                ✦ La Table a été forgée avec succès.
              </p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Conservez précieusement votre Token de Maître du Jeu. C&apos;est
                votre seule clé d&apos;accès.
              </p>
            </div>

            {/* Token MJ */}
            <div>
              <label
                className="mb-1 block text-xs uppercase tracking-wider"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-muted)",
                }}
              >
                Token du Maître du Jeu
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={result.gmToken}
                  className="flex-1 rounded border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--bg-secondary)",
                    borderColor: "var(--border-ornate)",
                    color: "var(--accent-gold)",
                    fontFamily: "monospace",
                  }}
                />
                <GoldenButton variant="ghost" size="sm" onClick={copyToken}>
                  Copier
                </GoldenButton>
              </div>
            </div>

            <GoldenButton
              variant="primary"
              size="lg"
              fullWidth
              onClick={enterCampaign}
            >
              Entrer dans la Table
            </GoldenButton>
          </motion.div>
        ) : (
          /* Formulaire de création */
          <div className="space-y-5">
            {/* Nom de la campagne */}
            <div>
              <label
                className="mb-2 block text-sm font-semibold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-secondary)",
                }}
              >
                Nom de la Campagne
              </label>
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                placeholder="Ex: Les Ombres de Backlund..."
                maxLength={60}
                className="w-full rounded-lg border px-4 py-3 text-base transition-all duration-200 focus:outline-none"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-light)",
                  color: "var(--text-primary)",
                  fontFamily: '"IM Fell English", serif',
                }}
              />
            </div>

            {/* Message d'erreur */}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm"
                style={{
                  color: "var(--color-danger)",
                  fontFamily: '"IM Fell English", serif',
                }}
              >
                ⚠ {error}
              </motion.p>
            )}

            {/* Boutons */}
            <div className="flex gap-3">
              <GoldenButton variant="ghost" size="md" onClick={onBack}>
                ← Retour
              </GoldenButton>
              <GoldenButton
                variant="primary"
                size="md"
                loading={loading}
                onClick={handleCreate}
                className="flex-1"
              >
                Forger la Table
              </GoldenButton>
            </div>
          </div>
        )}
      </ParchmentCard>
    </motion.div>
  );
}
