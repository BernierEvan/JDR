"use client";

// ═══════════════════════════════════════════════════════════
// PathwayCodex — Navigateur de Voies Beyonder
// Interface de style parchemin pour explorer les 22 voies.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { ALL_PATHWAYS, getAdjacentPathways } from "@/data/pathways";
import type { Pathway, SequenceData, AbilityData } from "@/types/game";

interface PathwayCodexProps {
  /** Filtrer les voies visibles (par défaut toutes) */
  visiblePathwayIds?: number[];
  /** Mode lecture seule (joueur) ou mode complet (MJ) */
  mode?: "gm" | "player";
  /** Callback quand une voie est sélectionnée */
  onSelectPathway?: (pathway: Pathway) => void;
}

export default function PathwayCodex({
  visiblePathwayIds,
  mode = "gm",
  onSelectPathway,
}: PathwayCodexProps) {
  const [selectedPathway, setSelectedPathway] = useState<Pathway | null>(null);
  const [expandedSequence, setExpandedSequence] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Filtrer les voies selon la visibilité
  const pathways = useMemo(() => {
    let list = ALL_PATHWAYS;
    if (visiblePathwayIds) {
      list = list.filter((p) => visiblePathwayIds.includes(p.id));
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.domain?.toLowerCase().includes(term) ||
          p.god_name?.toLowerCase().includes(term) ||
          p.sequences.some((s) => s.name.toLowerCase().includes(term)),
      );
    }
    return list;
  }, [visiblePathwayIds, searchTerm]);

  function handleSelectPathway(pathway: Pathway) {
    setSelectedPathway(pathway);
    setExpandedSequence(null);
    onSelectPathway?.(pathway);
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      {/* Panneau gauche — Liste des Voies */}
      <div className="w-full lg:w-80 lg:shrink-0">
        <ParchmentCard variant="default" padding="md">
          <h2
            className="mb-3 text-lg"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--accent-gold)",
            }}
          >
            Codex des Voies
          </h2>

          {/* Barre de recherche */}
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher une voie..."
            className="mb-3 w-full rounded border px-3 py-2 text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
              fontFamily: '"Spectral", serif',
            }}
          />

          {/* Liste scrollable */}
          <div className="max-h-[60vh] space-y-1 overflow-y-auto pr-1">
            {pathways.map((pathway) => (
              <button
                key={pathway.id}
                onClick={() => handleSelectPathway(pathway)}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-all"
                style={{
                  backgroundColor:
                    selectedPathway?.id === pathway.id
                      ? "rgba(201, 162, 39, 0.15)"
                      : "transparent",
                  borderLeft:
                    selectedPathway?.id === pathway.id
                      ? `3px solid ${pathway.color_hex}`
                      : "3px solid transparent",
                  color: "var(--text-primary)",
                  fontFamily: '"Spectral", serif',
                }}
              >
                {/* Indicateur de couleur */}
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: pathway.color_hex }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{pathway.name}</p>
                  <p
                    className="truncate text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {pathway.domain}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <p
            className="mt-3 text-center text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            {pathways.length} voie{pathways.length > 1 ? "s" : ""} disponible
            {pathways.length > 1 ? "s" : ""}
          </p>
        </ParchmentCard>
      </div>

      {/* Panneau droit — Détail de la Voie */}
      <div className="min-w-0 flex-1">
        <AnimatePresence mode="wait">
          {selectedPathway ? (
            <motion.div
              key={selectedPathway.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <PathwayDetail
                pathway={selectedPathway}
                mode={mode}
                expandedSequence={expandedSequence}
                onToggleSequence={(level) =>
                  setExpandedSequence(expandedSequence === level ? null : level)
                }
              />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <ParchmentCard variant="default" padding="lg">
                <div className="flex flex-col items-center gap-4 py-12">
                  <p
                    className="text-6xl"
                    style={{
                      fontFamily: '"MedievalSharp", serif',
                      color: "var(--accent-gold)",
                      opacity: 0.3,
                    }}
                  >
                    ☉
                  </p>
                  <p
                    className="text-center text-sm"
                    style={{
                      fontFamily: '"IM Fell English", serif',
                      color: "var(--text-muted)",
                    }}
                  >
                    Sélectionnez une voie dans le codex pour en explorer les
                    mystères.
                  </p>
                </div>
              </ParchmentCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Détail d'une Voie ───────────────────────────────────

function PathwayDetail({
  pathway,
  mode,
  expandedSequence,
  onToggleSequence,
}: {
  pathway: Pathway;
  mode: "gm" | "player";
  expandedSequence: number | null;
  onToggleSequence: (level: number) => void;
}) {
  const adjacents = getAdjacentPathways(pathway.id);

  return (
    <div className="space-y-4">
      {/* En-tête de la voie */}
      <ParchmentCard variant="elevated" padding="md">
        <div className="flex items-start gap-4">
          {/* Cercle de couleur */}
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
            style={{
              background: `radial-gradient(circle, ${pathway.color_hex}88, ${pathway.color_hex})`,
              boxShadow: `0 0 20px ${pathway.color_hex}44`,
            }}
          >
            <span
              className="text-2xl font-bold text-white"
              style={{ fontFamily: '"Cinzel Decorative", serif' }}
            >
              {pathway.id}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h2
              className="text-xl font-bold md:text-2xl"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: pathway.color_hex,
              }}
            >
              {pathway.name}
            </h2>
            {pathway.god_name && (
              <p
                className="text-sm"
                style={{
                  fontFamily: '"IM Fell English", serif',
                  color: "var(--text-secondary)",
                }}
              >
                Dieu tutélaire : <strong>{pathway.god_name}</strong>
              </p>
            )}
            {pathway.domain && (
              <p
                className="text-sm"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-muted)",
                }}
              >
                Domaine : {pathway.domain}
              </p>
            )}
          </div>
        </div>

        {pathway.description && (
          <>
            <MysticalDivider variant="ornate" />
            <p
              className="text-sm italic"
              style={{
                fontFamily: '"IM Fell English", serif',
                color: "var(--text-secondary)",
              }}
            >
              {pathway.description}
            </p>
          </>
        )}

        {/* Voies adjacentes */}
        {adjacents.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Adjacentes :
            </span>
            {adjacents.map((adj) => (
              <span
                key={adj.id}
                className="rounded-full px-2 py-0.5 text-xs"
                style={{
                  backgroundColor: `${adj.color_hex}22`,
                  color: adj.color_hex,
                  border: `1px solid ${adj.color_hex}44`,
                }}
              >
                {adj.name}
              </span>
            ))}
          </div>
        )}
      </ParchmentCard>

      {/* Arbre des Séquences */}
      <ParchmentCard variant="default" padding="md">
        <h3
          className="mb-4 text-lg"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          Arbre des Séquences
        </h3>

        <div className="space-y-2">
          {pathway.sequences.map((seq) => (
            <SequenceRow
              key={seq.level}
              sequence={seq}
              pathwayColor={pathway.color_hex}
              mode={mode}
              isExpanded={expandedSequence === seq.level}
              onToggle={() => onToggleSequence(seq.level)}
            />
          ))}
        </div>
      </ParchmentCard>
    </div>
  );
}

// ── Ligne d'une Séquence ────────────────────────────────

function SequenceRow({
  sequence,
  pathwayColor,
  mode,
  isExpanded,
  onToggle,
}: {
  sequence: SequenceData;
  pathwayColor: string;
  mode: "gm" | "player";
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className="overflow-hidden rounded-lg border"
      style={{ borderColor: isExpanded ? pathwayColor : "var(--border-light)" }}
    >
      {/* Barre de séquence cliquable */}
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-3 py-2 text-left transition-all"
        style={{
          backgroundColor: isExpanded
            ? `${pathwayColor}11`
            : "var(--bg-secondary)",
        }}
      >
        {/* Badge Séquence */}
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
          style={{
            backgroundColor: pathwayColor,
            color: "#fff",
          }}
        >
          {sequence.level}
        </span>

        <div className="min-w-0 flex-1">
          <p
            className="text-sm font-bold"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-primary)",
            }}
          >
            {sequence.name}
          </p>
          {mode === "gm" && (
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              SP: {sequence.spirituality_cost} • Digestion:{" "}
              {sequence.digestion_base}j
            </p>
          )}
        </div>

        <span
          className="text-sm transition-transform"
          style={{
            color: "var(--text-muted)",
            transform: isExpanded ? "rotate(90deg)" : "rotate(0)",
          }}
        >
          ▸
        </span>
      </button>

      {/* Détail des capacités */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div
              className="space-y-2 border-t px-3 py-3"
              style={{ borderColor: "var(--border-light)" }}
            >
              {sequence.abilities.map((ability, i) => (
                <AbilityCard
                  key={i}
                  ability={ability}
                  pathwayColor={pathwayColor}
                  mode={mode}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Carte d'une Capacité ────────────────────────────────

function AbilityCard({
  ability,
  pathwayColor,
  mode,
}: {
  ability: AbilityData;
  pathwayColor: string;
  mode: "gm" | "player";
}) {
  return (
    <div
      className="rounded border p-2"
      style={{
        borderColor: `${pathwayColor}33`,
        backgroundColor: "var(--bg-secondary)",
      }}
    >
      <div className="flex items-center justify-between">
        <p
          className="text-sm font-bold"
          style={{ fontFamily: '"Spectral", serif', color: pathwayColor }}
        >
          {ability.name}
        </p>
        {mode === "gm" && (
          <div
            className="flex gap-2 text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            <span>SP: {ability.spirituality_cost}</span>
            {ability.cooldown_rounds > 0 && (
              <span>CD: {ability.cooldown_rounds}r</span>
            )}
          </div>
        )}
      </div>
      <p
        className="mt-0.5 text-xs"
        style={{
          fontFamily: '"IM Fell English", serif',
          color: "var(--text-secondary)",
        }}
      >
        {ability.description}
      </p>
    </div>
  );
}
