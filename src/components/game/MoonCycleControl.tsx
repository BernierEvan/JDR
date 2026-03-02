"use client";

// ═══════════════════════════════════════════════════════════
// MoonCycleControl — Contrôle du cycle lunaire (MJ)
// Le MJ avance manuellement les phases de la lune, ou
// déclenche la Crimson Moon (événement catastrophique).
// Affiche les effets mécaniques de la phase actuelle.
// Lore LOTM : La Crimson Moon est liée à l'Original Creator.
// ═══════════════════════════════════════════════════════════

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import {
  getNextMoonPhase,
  getMoonPhaseName,
  getMoonPhaseIcon,
  getMoonEffects,
} from "@/lib/game-logic/moonCycle";
import type { MoonPhase } from "@/types/game";

interface MoonCycleControlProps {
  campaignId: string;
  currentPhase: MoonPhase;
  onPhaseChanged: (newPhase: MoonPhase) => void;
}

const ALL_PHASES: MoonPhase[] = ["new", "waxing", "full", "crimson", "waning"];

const PHASE_COLORS: Record<MoonPhase, string> = {
  new: "#2d2d4e",
  waxing: "#7a7aad",
  full: "#e8e8f0",
  crimson: "#8b0000",
  waning: "#5a5a8a",
};

export default function MoonCycleControl({
  campaignId,
  currentPhase,
  onPhaseChanged,
}: MoonCycleControlProps) {
  const [updating, setUpdating] = useState(false);
  const [confirmCrimson, setConfirmCrimson] = useState(false);

  const effects = getMoonEffects(currentPhase);
  const nextPhase = getNextMoonPhase(currentPhase);

  async function advancePhase() {
    setUpdating(true);
    const next = getNextMoonPhase(currentPhase);

    await supabase
      .from("campaigns")
      .update({ current_moon_phase: next })
      .eq("id", campaignId);

    onPhaseChanged(next);
    setUpdating(false);
  }

  async function setCrimsonMoon() {
    setUpdating(true);
    setConfirmCrimson(false);

    await supabase
      .from("campaigns")
      .update({ current_moon_phase: "crimson" as MoonPhase })
      .eq("id", campaignId);

    onPhaseChanged("crimson");
    setUpdating(false);
  }

  async function setPhase(phase: MoonPhase) {
    if (phase === "crimson") {
      setConfirmCrimson(true);
      return;
    }
    setUpdating(true);

    await supabase
      .from("campaigns")
      .update({ current_moon_phase: phase })
      .eq("id", campaignId);

    onPhaseChanged(phase);
    setUpdating(false);
  }

  return (
    <ParchmentCard variant="default" padding="md">
      <h3
        className="mb-4 text-center text-lg"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        🌙 Cycle Lunaire
      </h3>

      {/* Visualisation du cycle */}
      <div
        className="relative mx-auto mb-4 flex items-center justify-center"
        style={{ height: 160 }}
      >
        <svg width="280" height="160" viewBox="0 0 280 160">
          {/* Arc du cycle */}
          <path
            d="M 30 130 Q 140 -20 250 130"
            fill="none"
            stroke="rgba(201,162,39,0.15)"
            strokeWidth="2"
          />

          {/* Points des phases */}
          {ALL_PHASES.map((phase, i) => {
            const t = i / (ALL_PHASES.length - 1);
            const x = 30 + t * 220;
            // Parabole
            const y = 130 - (1 - (2 * t - 1) ** 2) * 130;
            const isActive = phase === currentPhase;

            return (
              <g key={phase}>
                {/* Halo */}
                {isActive && (
                  <motion.circle
                    cx={x}
                    cy={y}
                    r={22}
                    fill={PHASE_COLORS[phase]}
                    opacity={0.2}
                    animate={{ r: [20, 26, 20], opacity: [0.15, 0.3, 0.15] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}

                {/* Cercle */}
                <circle
                  cx={x}
                  cy={y}
                  r={isActive ? 16 : 10}
                  fill={isActive ? PHASE_COLORS[phase] : "var(--bg-tertiary)"}
                  stroke={
                    isActive ? "var(--accent-gold)" : "var(--border-light)"
                  }
                  strokeWidth={isActive ? 2 : 1}
                  style={{ cursor: "pointer", transition: "all 0.3s" }}
                  onClick={() => setPhase(phase)}
                />

                {/* Emoji */}
                <text
                  x={x}
                  y={y + 1}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={isActive ? "14" : "10"}
                  style={{ pointerEvents: "none" }}
                >
                  {getMoonPhaseIcon(phase)}
                </text>

                {/* Label */}
                <text
                  x={x}
                  y={y + (isActive ? 28 : 22)}
                  textAnchor="middle"
                  fontSize="8"
                  fill={isActive ? "var(--accent-gold)" : "var(--text-muted)"}
                  fontFamily="Spectral, serif"
                >
                  {getMoonPhaseName(phase)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Effets actuels */}
      <div
        className="mb-4 rounded-lg border p-3"
        style={{
          borderColor:
            currentPhase === "crimson" ? "#8b0000" : "var(--border-light)",
          backgroundColor:
            currentPhase === "crimson"
              ? "rgba(139,0,0,0.08)"
              : "var(--bg-secondary)",
        }}
      >
        <p
          className="mb-2 text-sm italic leading-relaxed"
          style={{
            fontFamily: '"IM Fell English", serif',
            color:
              currentPhase === "crimson" ? "#ff4444" : "var(--text-secondary)",
          }}
        >
          {effects.narrativeDescription}
        </p>

        <div
          className="grid grid-cols-2 gap-2 text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <div className="flex items-center gap-1">
            <span>🎲 Risque rituel :</span>
            <span
              style={{
                color: effects.ritualRiskModifier > 1 ? "#ef4444" : "#4ade80",
              }}
            >
              ×{effects.ritualRiskModifier}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span>🧠 Stress mental :</span>
            <span
              style={{
                color:
                  effects.mentalStabilityModifier < -5
                    ? "#ef4444"
                    : "var(--text-secondary)",
              }}
            >
              {effects.mentalStabilityModifier}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span>👻 Spirit World :</span>
            <span
              style={{
                color:
                  effects.spiritWorldIntensity > 1
                    ? "#a855f7"
                    : "var(--text-secondary)",
              }}
            >
              ×{effects.spiritWorldIntensity}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span>⚡ Activité :</span>
            <span
              style={{
                color:
                  effects.supernaturalActivity === "extreme"
                    ? "#ef4444"
                    : effects.supernaturalActivity === "high"
                      ? "#fbbf24"
                      : "var(--text-secondary)",
              }}
            >
              {effects.supernaturalActivity}
            </span>
          </div>
        </div>
      </div>

      {/* Boutons d'action */}
      <div className="flex flex-wrap gap-2">
        <GoldenButton
          variant="primary"
          size="sm"
          onClick={advancePhase}
          disabled={updating}
        >
          Avancer → {getMoonPhaseIcon(nextPhase)} {getMoonPhaseName(nextPhase)}
        </GoldenButton>

        {currentPhase !== "crimson" && (
          <GoldenButton
            variant="danger"
            size="sm"
            onClick={() => setConfirmCrimson(true)}
            disabled={updating}
          >
            🔴 Déclencher Crimson Moon
          </GoldenButton>
        )}
      </div>

      {/* Confirmation Crimson Moon */}
      <AnimatePresence>
        {confirmCrimson && (
          <motion.div
            className="mt-3 rounded-lg border p-3"
            style={{
              borderColor: "#8b0000",
              backgroundColor: "rgba(139,0,0,0.1)",
            }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <p className="mb-2 text-sm font-bold" style={{ color: "#ef4444" }}>
              ⚠ La Lune Écarlate se lève !
            </p>
            <p className="mb-3 text-xs" style={{ color: "var(--text-muted)" }}>
              Cet événement causera -15 de stabilité mentale, doublera les
              risques de rituels, et déclenchera une activité surnaturelle
              extrême. Les Evil Spirits entreront en frénésie. Êtes-vous sûr ?
            </p>
            <div className="flex gap-2">
              <GoldenButton variant="danger" size="sm" onClick={setCrimsonMoon}>
                Confirmer
              </GoldenButton>
              <GoldenButton
                variant="secondary"
                size="sm"
                onClick={() => setConfirmCrimson(false)}
              >
                Annuler
              </GoldenButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ParchmentCard>
  );
}
