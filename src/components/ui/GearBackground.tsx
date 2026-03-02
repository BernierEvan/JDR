"use client";

// ═══════════════════════════════════════════════════════════
// GearBackground — Engrenages animés en arrière-plan
// Tourne lentement (0.3rpm) pour l'ambiance Steampunk.
// Optimisé GPU via will-change: transform
// Rendu client-only pour éviter le hydration mismatch des
// coordonnées SVG à virgule flottante.
// ═══════════════════════════════════════════════════════════

import { memo, useState, useEffect } from "react";

/**
 * SVG d'un engrenage style Steampunk
 * @param size - Taille du SVG
 * @param teeth - Nombre de dents
 */
function GearSVG({ size, teeth = 12 }: { size: number; teeth?: number }) {
  const outerRadius = size / 2 - 2;
  const innerRadius = outerRadius * 0.7;
  const holeRadius = outerRadius * 0.25;
  const toothDepth = outerRadius * 0.15;

  // Génération SVG du contour d'engrenage
  const points: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const angle = (i * Math.PI) / teeth;
    const radius = i % 2 === 0 ? outerRadius : outerRadius - toothDepth;
    const x = size / 2 + radius * Math.cos(angle);
    const y = size / 2 + radius * Math.sin(angle);
    points.push(`${x},${y}`);
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      {/* Contour de l'engrenage */}
      <polygon
        points={points.join(" ")}
        fill="none"
        stroke="var(--accent-bronze)"
        strokeWidth="1.5"
        opacity="0.12"
      />
      {/* Cercle intérieur */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={innerRadius}
        fill="none"
        stroke="var(--accent-bronze)"
        strokeWidth="1"
        opacity="0.08"
      />
      {/* Trou central */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={holeRadius}
        fill="none"
        stroke="var(--accent-bronze)"
        strokeWidth="1.5"
        opacity="0.1"
      />
    </svg>
  );
}

/**
 * Arrière-plan d'engrenages tournant lentement.
 * Purement décoratif — ne bloque pas les interactions (pointer-events: none).
 */
function GearBackground() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Engrenage principal — haut-droit */}
      <div
        className="animate-gear-slow absolute -right-20 -top-20"
        style={{ willChange: "transform" }}
      >
        <GearSVG size={300} teeth={16} />
      </div>

      {/* Engrenage secondaire — bas-gauche (rotation inversée) */}
      <div
        className="animate-gear-reverse absolute -bottom-16 -left-16"
        style={{ willChange: "transform" }}
      >
        <GearSVG size={220} teeth={12} />
      </div>

      {/* Petit engrenage — centre-droit */}
      <div
        className="animate-gear-slow absolute right-[15%] top-[60%]"
        style={{ willChange: "transform", animationDelay: "-30s" }}
      >
        <GearSVG size={120} teeth={8} />
      </div>

      {/* Petit engrenage — haut-gauche */}
      <div
        className="animate-gear-reverse absolute left-[10%] top-[20%]"
        style={{ willChange: "transform", animationDelay: "-50s" }}
      >
        <GearSVG size={160} teeth={10} />
      </div>

      {/* Brume flottante décorative */}
      <div
        className="animate-mist absolute left-0 top-1/3 h-64 w-96 rounded-full opacity-10"
        style={{
          background:
            "radial-gradient(ellipse, var(--accent-gold-glow), transparent)",
          filter: "blur(40px)",
        }}
      />
      <div
        className="animate-mist absolute bottom-1/4 right-0 h-48 w-80 rounded-full opacity-[0.07]"
        style={{
          background:
            "radial-gradient(ellipse, var(--accent-gold-glow), transparent)",
          filter: "blur(50px)",
          animationDelay: "-5s",
        }}
      />
    </div>
  );
}

// Mémoïsation — l'arrière-plan ne change jamais de props
export default memo(GearBackground);
