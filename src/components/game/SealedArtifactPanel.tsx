"use client";

// ═══════════════════════════════════════════════════════════
// SealedArtifactPanel — Gestion des Artéfacts Scellés
// Interface d'activation, scellement et gestion du backlash
// des artéfacts dangereux du monde LOTM.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { ALL_PATHWAYS } from "@/data/pathways";
import { supabase } from "@/lib/supabase";
import type { InventoryItem } from "@/types/game";

interface SealedArtifactPanelProps {
  artifacts: InventoryItem[];
  mode: "gm" | "player";
  campaignId: string;
  onToggleAura: (artifactId: string, active: boolean) => void;
  onToggleSeal: (artifactId: string, sealed: boolean) => void;
}

const GRADE_LABELS: Record<
  number,
  { label: string; color: string; danger: string }
> = {
  0: {
    label: "Grade 0 — Existence Suprême",
    color: "#ff0000",
    danger: "Incompréhensible, peut altérer la réalité.",
  },
  1: {
    label: "Grade 1 — Divin",
    color: "#c9a227",
    danger: "Peut tuer des demigods. Backlash dévastateur.",
  },
  2: {
    label: "Grade 2 — Saint",
    color: "#a855f7",
    danger: "Extrêmement dangereux. Usage temporaire uniquement.",
  },
  3: {
    label: "Grade 3 — Demi-Dieu",
    color: "#ef4444",
    danger: "Peut briser l'esprit d'un utilisateur faible.",
  },
  4: {
    label: "Grade 4 — Dangereux",
    color: "#f97316",
    danger: "Risque modéré de corruption avec usage prolongé.",
  },
  5: {
    label: "Grade 5 — Mineur",
    color: "#22c55e",
    danger: "Relativement sûr, backlash contrôlable.",
  },
};

export default function SealedArtifactPanel({
  artifacts,
  mode,
  campaignId,
  onToggleAura,
  onToggleSeal,
}: SealedArtifactPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedArtifact = artifacts.find((a) => a.id === selectedId);

  const sealed = artifacts.filter((a) => a.is_sealed_artifact);
  const active = sealed.filter((a) => a.aura_active);

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div
        className="flex items-center justify-between rounded-lg border p-3"
        style={{
          borderColor: "var(--border-ornate)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        <div>
          <h3
            className="text-base font-bold"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--accent-gold)",
            }}
          >
            ⚙️ Artéfacts Scellés
          </h3>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {sealed.length} artéfact{sealed.length > 1 ? "s" : ""} •{" "}
            {active.length} actif{active.length > 1 ? "s" : ""}
          </p>
        </div>
        {active.length > 0 && (
          <div
            className="flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs"
            style={{
              borderColor: "var(--color-danger)",
              color: "var(--color-danger)",
            }}
          >
            <span className="animate-pulse">⚠</span> Aura active
          </div>
        )}
      </div>

      {sealed.length === 0 ? (
        <ParchmentCard variant="sunken" padding="lg">
          <p
            className="text-center text-sm italic"
            style={{ color: "var(--text-muted)" }}
          >
            Aucun artéfact scellé en votre possession. Ces objets dangereux sont
            rares et hautement réglementés.
          </p>
        </ParchmentCard>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {/* Liste des artéfacts */}
          <div className="space-y-2">
            {sealed.map((artifact) => {
              const grade =
                GRADE_LABELS[artifact.item_grade ?? 5] ?? GRADE_LABELS[5];
              const pathwayName = artifact.artifact_pathway_id
                ? ALL_PATHWAYS.find(
                    (p) => p.id === artifact.artifact_pathway_id,
                  )?.name
                : null;

              return (
                <button
                  key={artifact.id}
                  onClick={() =>
                    setSelectedId(
                      artifact.id === selectedId ? null : artifact.id,
                    )
                  }
                  className="w-full rounded border p-3 text-left transition-all"
                  style={{
                    borderColor:
                      artifact.id === selectedId
                        ? grade.color
                        : artifact.aura_active
                          ? `${grade.color}60`
                          : "var(--border-light)",
                    backgroundColor:
                      artifact.id === selectedId
                        ? `${grade.color}10`
                        : "var(--bg-secondary)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: grade.color,
                          boxShadow: artifact.aura_active
                            ? `0 0 8px ${grade.color}`
                            : "none",
                        }}
                      />
                      <span
                        className="text-sm font-bold"
                        style={{
                          fontFamily: '"IM Fell English", serif',
                          color: "var(--text-primary)",
                        }}
                      >
                        {artifact.item_name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {artifact.aura_active && (
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[10px]"
                          style={{
                            backgroundColor: `${grade.color}20`,
                            color: grade.color,
                          }}
                        >
                          Actif
                        </span>
                      )}
                      {!artifact.is_properly_sealed && (
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[10px]"
                          style={{
                            backgroundColor: "rgba(220,38,38,0.15)",
                            color: "var(--color-danger)",
                          }}
                        >
                          Mal scellé
                        </span>
                      )}
                    </div>
                  </div>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {pathwayName ? `Voie : ${pathwayName}` : "Voie inconnue"} —
                    Grade {artifact.item_grade ?? "?"}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Détail */}
          <AnimatePresence mode="wait">
            {selectedArtifact && (
              <motion.div
                key={selectedArtifact.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <ArtifactDetail
                  artifact={selectedArtifact}
                  mode={mode}
                  onToggleAura={onToggleAura}
                  onToggleSeal={onToggleSeal}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

// ── Détail d'un artéfact ─────────────────────────────────

function ArtifactDetail({
  artifact,
  mode,
  onToggleAura,
  onToggleSeal,
}: {
  artifact: InventoryItem;
  mode: "gm" | "player";
  onToggleAura: (artifactId: string, active: boolean) => void;
  onToggleSeal: (artifactId: string, sealed: boolean) => void;
}) {
  const grade = GRADE_LABELS[artifact.item_grade ?? 5] ?? GRADE_LABELS[5];
  const pathwayName = artifact.artifact_pathway_id
    ? ALL_PATHWAYS.find((p) => p.id === artifact.artifact_pathway_id)?.name
    : null;

  return (
    <ParchmentCard variant="elevated" padding="md">
      <h3
        className="mb-1 text-base font-bold"
        style={{ fontFamily: '"Cinzel Decorative", serif', color: grade.color }}
      >
        {artifact.item_name}
      </h3>
      <p className="mb-3 text-xs" style={{ color: grade.color, opacity: 0.8 }}>
        {grade.label}
      </p>

      {artifact.description && (
        <p
          className="mb-3 text-sm italic"
          style={{
            fontFamily: '"IM Fell English", serif',
            color: "var(--text-secondary)",
          }}
        >
          {artifact.description}
        </p>
      )}

      <MysticalDivider variant="rune" />

      {/* Informations */}
      <div
        className="my-3 space-y-2 text-sm"
        style={{ color: "var(--text-secondary)" }}
      >
        {pathwayName && (
          <div className="flex justify-between">
            <span>Voie liée :</span>
            <strong>{pathwayName}</strong>
          </div>
        )}
        <div className="flex justify-between">
          <span>État du sceau :</span>
          <strong
            style={{
              color: artifact.is_properly_sealed
                ? "#4ade80"
                : "var(--color-danger)",
            }}
          >
            {artifact.is_properly_sealed ? "Scellé correctement" : "MAL SCELLÉ"}
          </strong>
        </div>
        <div className="flex justify-between">
          <span>Aura :</span>
          <strong
            style={{
              color: artifact.aura_active ? grade.color : "var(--text-muted)",
            }}
          >
            {artifact.aura_active ? "ACTIVE" : "Dormante"}
          </strong>
        </div>
      </div>

      {/* Effet de backlash */}
      {artifact.backlash_effect && (
        <div
          className="mb-3 rounded border p-3"
          style={{
            borderColor: "var(--color-danger)",
            backgroundColor: "rgba(220,38,38,0.05)",
          }}
        >
          <h4
            className="mb-1 text-xs font-bold uppercase"
            style={{ color: "var(--color-danger)" }}
          >
            Effet de Backlash
          </h4>
          <p
            className="text-xs"
            style={{
              color: "var(--text-secondary)",
              fontFamily: '"IM Fell English", serif',
            }}
          >
            {artifact.backlash_effect}
          </p>
        </div>
      )}

      {/* Avertissement grade */}
      <div
        className="mb-3 rounded border p-2"
        style={{
          borderColor: `${grade.color}40`,
          backgroundColor: `${grade.color}05`,
        }}
      >
        <p className="text-xs" style={{ color: grade.color }}>
          ⚠️ {grade.danger}
        </p>
      </div>

      {/* Actions */}
      {mode === "gm" && (
        <div className="space-y-2">
          <GoldenButton
            variant={artifact.aura_active ? "danger" : "primary"}
            size="sm"
            fullWidth
            onClick={() => onToggleAura(artifact.id, !artifact.aura_active)}
          >
            {artifact.aura_active
              ? "🔒 Désactiver l'Aura"
              : "⚡ Activer l'Aura"}
          </GoldenButton>

          <GoldenButton
            variant="secondary"
            size="sm"
            fullWidth
            onClick={() =>
              onToggleSeal(artifact.id, !artifact.is_properly_sealed)
            }
          >
            {artifact.is_properly_sealed
              ? "🔓 Briser le Sceau"
              : "🔒 Resceller"}
          </GoldenButton>
        </div>
      )}

      {/* Avertissement aura non scellée */}
      {artifact.aura_active && !artifact.is_properly_sealed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-3 rounded border-2 p-3 text-center"
          style={{
            borderColor: "var(--color-danger)",
            backgroundColor: "rgba(220,38,38,0.1)",
          }}
        >
          <p
            className="text-sm font-bold"
            style={{
              color: "var(--color-danger)",
              animation: "mystic-pulse 1.5s infinite",
            }}
          >
            ⚠ DANGER — Aura active sans sceau !
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            L&apos;artéfact émet une aura incontrôlée. Backlash imminent.
          </p>
        </motion.div>
      )}
    </ParchmentCard>
  );
}
