"use client";

// ═══════════════════════════════════════════════════════════
// StellarMap — Carte stellaire des Beyonders
// Visualisation en temps réel de l'état de tous les joueurs
// sous forme de constellation. Chaque étoile représente un
// personnage, sa luminosité reflète sa puissance/santé.
// Lore LOTM : les étoiles des Beyonders brillent dans la
// constellation, s'assombrissent quand ils perdent le contrôle.
// ═══════════════════════════════════════════════════════════

import { useMemo } from "react";
import { motion } from "framer-motion";
import { ParchmentCard } from "@/components/ui";
import type { Character, StellarMapStar } from "@/types/game";
import { ALL_PATHWAYS } from "@/data/pathways";

interface StellarMapProps {
  characters: Character[];
  campaignName?: string;
}

function characterToStar(
  char: Character,
  index: number,
  total: number,
): StellarMapStar {
  // Disposer les étoiles en cercle
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  const radius = 120 + (char.sequence_level <= 5 ? 20 : 60);
  const x = 200 + Math.cos(angle) * radius + (Math.random() - 0.5) * 30;
  const y = 200 + Math.sin(angle) * radius + (Math.random() - 0.5) * 30;

  // Luminosité basée sur HP + mental + séquence
  const hpRatio = char.hp_max > 0 ? char.hp_current / char.hp_max : 0;
  const mentalRatio = char.mental_stability / 100;
  const seqPower = (10 - char.sequence_level) / 10;
  const brightness = hpRatio * 0.4 + mentalRatio * 0.3 + seqPower * 0.3;

  // Couleur basée sur la voie
  const pathway = char.pathway_id
    ? ALL_PATHWAYS.find((p) => p.id === char.pathway_id)
    : null;
  const pathwayColor = pathway?.color_hex ?? "#c9a227";

  // Statut
  let status: StellarMapStar["status"] = "alive";
  if (!char.is_alive) status = "dead";
  else if (char.mental_stability <= 0) status = "losing_control";
  else if (char.mental_stability <= 25) status = "losing_control";

  return {
    character_id: char.id,
    character_name: char.name,
    x,
    y,
    brightness: Math.max(0.1, brightness),
    color: pathwayColor,
    status,
    pathway_color: pathwayColor,
  };
}

export default function StellarMap({
  characters,
  campaignName,
}: StellarMapProps) {
  const stars = useMemo(
    () => characters.map((c, i) => characterToStar(c, i, characters.length)),
    [characters],
  );

  return (
    <ParchmentCard variant="default" padding="md">
      <h3
        className="mb-3 text-center text-lg"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        ✦ Constellation des Beyonders
      </h3>
      {campaignName && (
        <p
          className="mb-3 text-center text-xs italic"
          style={{ color: "var(--text-muted)" }}
        >
          {campaignName}
        </p>
      )}

      <div
        className="relative mx-auto overflow-hidden rounded-lg"
        style={{
          width: "100%",
          maxWidth: 420,
          height: 420,
          background:
            "radial-gradient(ellipse at center, rgba(15,12,30,1) 0%, rgba(5,3,15,1) 100%)",
          border: "1px solid rgba(201,162,39,0.15)",
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 400 400">
          {/* Fond étoilé statique */}
          <defs>
            <radialGradient id="star-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="white" stopOpacity="0.8" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <filter id="stellar-blur">
              <feGaussianBlur stdDeviation="1.5" />
            </filter>
          </defs>

          {/* Petites étoiles de fond */}
          {Array.from({ length: 60 }, (_, i) => (
            <circle
              key={`bg-${i}`}
              cx={Math.random() * 400}
              cy={Math.random() * 400}
              r={0.3 + Math.random() * 0.8}
              fill="white"
              opacity={0.1 + Math.random() * 0.3}
            />
          ))}

          {/* Lignes de constellation entre étoiles proches */}
          {stars.map((s1, i) =>
            stars.slice(i + 1).map((s2, j) => {
              const dx = s1.x - s2.x;
              const dy = s1.y - s2.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist > 120) return null;
              return (
                <line
                  key={`line-${i}-${j}`}
                  x1={s1.x}
                  y1={s1.y}
                  x2={s2.x}
                  y2={s2.y}
                  stroke="rgba(201,162,39,0.08)"
                  strokeWidth="0.5"
                />
              );
            }),
          )}

          {/* Étoiles des personnages */}
          {stars.map((star) => (
            <StarNode key={star.character_id} star={star} />
          ))}
        </svg>
      </div>

      {/* Légende */}
      <div
        className="mt-3 flex flex-wrap justify-center gap-3 text-[10px]"
        style={{ color: "var(--text-muted)" }}
      >
        <span className="flex items-center gap-1">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: "#4ade80", boxShadow: "0 0 4px #4ade80" }}
          />
          Vivant
        </span>
        <span className="flex items-center gap-1">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: "#fbbf24", boxShadow: "0 0 4px #fbbf24" }}
          />
          Perte de contrôle
        </span>
        <span className="flex items-center gap-1">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: "#ef4444" }}
          />
          Mort
        </span>
        <span className="flex items-center gap-1">
          <span
            className="inline-block h-2 w-2 rounded-full opacity-30"
            style={{ backgroundColor: "#6b7280" }}
          />
          Déconnecté
        </span>
      </div>
    </ParchmentCard>
  );
}

// ── Nœud stellaire ───────────────────────────────────────

function StarNode({ star }: { star: StellarMapStar }) {
  const isAlive = star.status === "alive";
  const isLosing = star.status === "losing_control";
  const isDead = star.status === "dead";

  const starSize = 3 + star.brightness * 5;
  const glowSize = starSize * 3;
  const opacity = isDead ? 0.2 : star.brightness;

  return (
    <g>
      {/* Halo extérieur */}
      <motion.circle
        cx={star.x}
        cy={star.y}
        r={glowSize}
        fill={star.color}
        opacity={opacity * 0.15}
        filter="url(#stellar-blur)"
        animate={
          isLosing
            ? {
                opacity: [opacity * 0.1, opacity * 0.3, opacity * 0.1],
                r: [glowSize, glowSize * 1.3, glowSize],
              }
            : {}
        }
        transition={
          isLosing ? { duration: 1.5, repeat: Infinity, ease: "easeInOut" } : {}
        }
      />

      {/* Étoile centrale */}
      <motion.circle
        cx={star.x}
        cy={star.y}
        r={starSize}
        fill={isDead ? "#4b5563" : star.color}
        opacity={opacity}
        animate={
          isAlive
            ? {
                opacity: [opacity * 0.8, opacity, opacity * 0.8],
              }
            : isLosing
              ? {
                  opacity: [0.3, 0.8, 0.3],
                  fill: [star.color, "#ef4444", star.color],
                }
              : {}
        }
        transition={{
          duration: isLosing ? 1 : 3 + Math.random() * 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Point blanc central */}
      {isAlive && star.brightness > 0.5 && (
        <circle
          cx={star.x}
          cy={star.y}
          r={starSize * 0.3}
          fill="white"
          opacity={star.brightness * 0.8}
        />
      )}

      {/* Nom du personnage */}
      <text
        x={star.x}
        y={star.y + starSize + 12}
        textAnchor="middle"
        fill={isDead ? "#4b5563" : star.color}
        fontSize="8"
        fontFamily="Spectral, serif"
        opacity={isDead ? 0.4 : 0.8}
      >
        {star.character_name}
      </text>

      {/* Indicateur de danger */}
      {isLosing && (
        <motion.text
          x={star.x}
          y={star.y - starSize - 6}
          textAnchor="middle"
          fill="#ef4444"
          fontSize="8"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          ⚠
        </motion.text>
      )}

      {isDead && (
        <text
          x={star.x}
          y={star.y - starSize - 6}
          textAnchor="middle"
          fill="#4b5563"
          fontSize="8"
          opacity={0.5}
        >
          ✝
        </text>
      )}
    </g>
  );
}
