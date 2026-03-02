"use client";

// ═══════════════════════════════════════════════════════════
// SpiritWorldOverlay — Calque du Monde Spirituel
// Overlay visuel semi-transparent qui représente le Spirit World
// avec des entités spectrales, un filtre ambiant et des alertes.
// Lore LOTM : seuls certains Beyonders peuvent percevoir le
// monde spirituel superposé au monde physique.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton } from "@/components/ui";
import { getMoonEffects } from "@/lib/game-logic/moonCycle";
import type { MoonPhase } from "@/types/game";

interface SpiritWorldOverlayProps {
  active: boolean;
  moonPhase: MoonPhase;
  mentalStability: number;
  sequenceLevel: number;
  onClose?: () => void;
  /** Entités visibles dans le spirit world pour cette scène */
  entities?: SpiritEntity[];
}

export interface SpiritEntity {
  id: string;
  name: string;
  type: "evil_spirit" | "wraith" | "angel" | "resentment" | "unknown";
  dangerLevel: "low" | "medium" | "high" | "extreme";
  description: string;
  x?: number;
  y?: number;
}

const ENTITY_STYLES: Record<
  SpiritEntity["type"],
  { icon: string; color: string; label: string }
> = {
  evil_spirit: { icon: "👻", color: "#ef4444", label: "Evil Spirit" },
  wraith: { icon: "💀", color: "#a855f7", label: "Spectre" },
  angel: { icon: "✦", color: "#c9a227", label: "Ange" },
  resentment: { icon: "🌑", color: "#64748b", label: "Ressentiment" },
  unknown: { icon: "❓", color: "#6b7280", label: "Inconnu" },
};

const DANGER_COLORS: Record<SpiritEntity["dangerLevel"], string> = {
  low: "#4ade80",
  medium: "#fbbf24",
  high: "#ef4444",
  extreme: "#ff0000",
};

export default function SpiritWorldOverlay({
  active,
  moonPhase,
  mentalStability,
  sequenceLevel,
  onClose,
  entities = [],
}: SpiritWorldOverlayProps) {
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const moonEffects = useMemo(() => getMoonEffects(moonPhase), [moonPhase]);

  const intensity = moonEffects.spiritWorldIntensity;
  const canPerceive = sequenceLevel <= 7; // Séquence 7+ peut voir le Spirit World

  if (!active) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="pointer-events-none fixed inset-0 z-40"
        style={{
          background: `radial-gradient(ellipse at center,
            rgba(88, 28, 135, ${0.05 * intensity}) 0%,
            rgba(30, 20, 50, ${0.12 * intensity}) 50%,
            rgba(15, 10, 30, ${0.2 * intensity}) 100%)`,
          mixBlendMode: "screen",
        }}
      >
        {/* Filtre animé de distorsion */}
        <svg
          className="absolute inset-0 h-full w-full"
          style={{ opacity: 0.15 * intensity }}
        >
          <defs>
            <filter id="spirit-noise">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.015"
                numOctaves="3"
                seed={42}
              >
                <animate
                  attributeName="seed"
                  from="0"
                  to="100"
                  dur="10s"
                  repeatCount="indefinite"
                />
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" scale={3 * intensity} />
            </filter>
          </defs>
          <rect
            width="100%"
            height="100%"
            filter="url(#spirit-noise)"
            fill="rgba(128,0,255,0.03)"
          />
        </svg>

        {/* Particules spectrales flottantes */}
        <div className="absolute inset-0 overflow-hidden">
          {Array.from({ length: Math.round(8 * intensity) }, (_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: 2 + Math.random() * 4,
                height: 2 + Math.random() * 4,
                backgroundColor: `rgba(168, 85, 247, ${0.3 + Math.random() * 0.4})`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                boxShadow: "0 0 6px rgba(168,85,247,0.5)",
              }}
              animate={{
                y: [0, -40 - Math.random() * 60, 0],
                x: [0, (Math.random() - 0.5) * 30, 0],
                opacity: [0.2, 0.7, 0.2],
              }}
              transition={{
                duration: 4 + Math.random() * 4,
                repeat: Infinity,
                delay: Math.random() * 3,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        {/* Entités du Spirit World */}
        <div className="pointer-events-auto absolute inset-0">
          {entities.map((entity) => {
            const style = ENTITY_STYLES[entity.type];
            const x = entity.x ?? 20 + Math.random() * 60;
            const y = entity.y ?? 20 + Math.random() * 60;
            const isSelected = selectedEntity === entity.id;

            return (
              <motion.button
                key={entity.id}
                onClick={() => setSelectedEntity(isSelected ? null : entity.id)}
                className="absolute flex flex-col items-center"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                animate={{
                  y: [0, -5, 0],
                  opacity: canPerceive ? [0.6, 1, 0.6] : [0.1, 0.3, 0.1],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                {/* Halo */}
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: `${style.color}20`,
                    border: `1px solid ${style.color}60`,
                    boxShadow: isSelected
                      ? `0 0 20px ${style.color}60`
                      : `0 0 10px ${style.color}30`,
                  }}
                >
                  <span className="text-xl">{style.icon}</span>
                </div>

                {canPerceive && (
                  <span
                    className="mt-1 whitespace-nowrap text-[10px] font-bold"
                    style={{
                      color: style.color,
                      textShadow: `0 0 4px ${style.color}`,
                    }}
                  >
                    {entity.name}
                  </span>
                )}

                {/* Indicateur de danger */}
                <span
                  className="mt-0.5 h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: DANGER_COLORS[entity.dangerLevel],
                    boxShadow: `0 0 4px ${DANGER_COLORS[entity.dangerLevel]}`,
                  }}
                />
              </motion.button>
            );
          })}
        </div>

        {/* Panneau de détail d'entité */}
        <AnimatePresence>
          {selectedEntity && canPerceive && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="pointer-events-auto absolute bottom-4 left-4 right-4 max-w-sm"
            >
              <EntityDetail
                entity={entities.find((e) => e.id === selectedEntity)!}
                onClose={() => setSelectedEntity(null)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Indicateur Spirit World */}
        <div className="pointer-events-auto absolute right-4 top-4 flex flex-col items-end gap-2">
          <div
            className="flex items-center gap-2 rounded-lg border px-3 py-2"
            style={{
              borderColor: "rgba(168,85,247,0.4)",
              backgroundColor: "rgba(15,10,30,0.8)",
              backdropFilter: "blur(8px)",
            }}
          >
            <span
              className="text-sm"
              style={{
                color: "#a855f7",
                animation: "mystic-pulse 2s infinite",
              }}
            >
              👁
            </span>
            <div>
              <p className="text-xs font-bold" style={{ color: "#a855f7" }}>
                Spirit World
              </p>
              <p
                className="text-[10px]"
                style={{ color: "rgba(168,85,247,0.7)" }}
              >
                Intensité : {Math.round(intensity * 100)}% — {entities.length}{" "}
                entité{entities.length > 1 ? "s" : ""}
              </p>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="ml-2 text-xs"
                style={{ color: "rgba(168,85,247,0.5)" }}
              >
                ✕
              </button>
            )}
          </div>

          {!canPerceive && (
            <div
              className="rounded border px-3 py-2"
              style={{
                borderColor: "rgba(251,191,36,0.3)",
                backgroundColor: "rgba(15,10,30,0.8)",
              }}
            >
              <p className="text-[10px]" style={{ color: "#fbbf24" }}>
                ⚠ Perception limitée (Séquence {sequenceLevel})
              </p>
            </div>
          )}

          {mentalStability < 50 && (
            <div
              className="rounded border px-3 py-2"
              style={{
                borderColor: "rgba(220,38,38,0.3)",
                backgroundColor: "rgba(15,10,30,0.8)",
              }}
            >
              <p
                className="text-[10px]"
                style={{ color: "var(--color-danger)" }}
              >
                ⚠ Stabilité mentale basse ({mentalStability}%) — Les visions
                peuvent ne pas être réelles
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Détail d'une entité ──────────────────────────────────

function EntityDetail({
  entity,
  onClose,
}: {
  entity: SpiritEntity;
  onClose: () => void;
}) {
  const style = ENTITY_STYLES[entity.type];

  return (
    <div
      className="rounded-lg border p-4"
      style={{
        borderColor: `${style.color}40`,
        backgroundColor: "rgba(15,10,30,0.9)",
        backdropFilter: "blur(12px)",
        boxShadow: `0 0 30px ${style.color}15`,
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{style.icon}</span>
          <div>
            <h4
              className="text-sm font-bold"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: style.color,
              }}
            >
              {entity.name}
            </h4>
            <p className="text-[10px]" style={{ color: `${style.color}80` }}>
              {style.label} — Danger :{" "}
              <span style={{ color: DANGER_COLORS[entity.dangerLevel] }}>
                {entity.dangerLevel.toUpperCase()}
              </span>
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-sm"
          style={{ color: "rgba(168,85,247,0.5)" }}
        >
          ✕
        </button>
      </div>

      <p
        className="text-xs italic"
        style={{
          fontFamily: '"IM Fell English", serif',
          color: "rgba(200,180,220,0.8)",
        }}
      >
        {entity.description}
      </p>
    </div>
  );
}
