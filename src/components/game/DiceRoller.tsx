"use client";

// ═══════════════════════════════════════════════════════════
// DiceRoller — Composant de lancer de D20
// Animation dramatique avec résultat stylisé LOTM.
// ═══════════════════════════════════════════════════════════

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton } from "@/components/ui";
import { performDiceRoll, interpretResult } from "@/lib/game-logic/combat";
import type { DiceResult } from "@/types/game";

interface DiceRollerProps {
  /** Bonus statique au jet (attribut + séquence, etc.) */
  bonus?: number;
  /** Malus mental actif */
  mentalMalus?: number;
  /** Label du jet (ex: "Attaque au corps à corps") */
  label?: string;
  /** Callback quand un résultat est obtenu */
  onResult?: (result: DiceResult) => void;
  /** Mode compact (mini) ou complet */
  compact?: boolean;
}

export default function DiceRoller({
  bonus = 0,
  mentalMalus = 0,
  label = "Jet de Dé",
  onResult,
  compact = false,
}: DiceRollerProps) {
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<DiceResult | null>(null);
  const [displayNumber, setDisplayNumber] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const roll = useCallback(() => {
    if (rolling) return;
    setRolling(true);
    setResult(null);

    // Animation de roulement — chiffres aléatoires rapides
    let ticks = 0;
    const maxTicks = 15;
    intervalRef.current = setInterval(() => {
      ticks++;
      setDisplayNumber(Math.floor(Math.random() * 20) + 1);

      if (ticks >= maxTicks) {
        if (intervalRef.current) clearInterval(intervalRef.current);

        // Résultat final
        const finalResult = performDiceRoll(bonus, mentalMalus);
        setResult(finalResult);
        setDisplayNumber(finalResult.base);
        setRolling(false);
        onResult?.(finalResult);
      }
    }, 80);
  }, [rolling, bonus, mentalMalus, onResult]);

  const interpretation = result ? interpretResult(result, 10) : null;

  if (compact) {
    return (
      <CompactDice
        rolling={rolling}
        result={result}
        displayNumber={displayNumber}
        onRoll={roll}
        label={label}
      />
    );
  }

  return (
    <ParchmentCard variant="default" padding="md">
      <h3
        className="mb-3 text-center text-lg"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        {label}
      </h3>

      {/* Zone du dé */}
      <div className="mb-4 flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={result?.total ?? "idle"}
            initial={{ scale: 0.5, rotate: -180, opacity: 0 }}
            animate={{
              scale: 1,
              rotate: 0,
              opacity: 1,
              ...(rolling ? { rotate: [0, 15, -15, 10, -10, 0] } : {}),
            }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{
              duration: rolling ? 0.15 : 0.5,
              repeat: rolling ? Infinity : 0,
              ease: rolling ? "linear" : "easeOut",
            }}
            className="flex items-center justify-center"
          >
            <DiceFace
              number={displayNumber ?? 20}
              isCritSuccess={result?.is_critical_success ?? false}
              isCritFail={result?.is_critical_fail ?? false}
              isRolling={rolling}
            />
          </motion.div>
        </AnimatePresence>

        {/* Détails du résultat */}
        <AnimatePresence>
          {result && !rolling && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              {/* Total */}
              <p
                className="text-3xl font-bold"
                style={{
                  fontFamily: '"Cinzel Decorative", serif',
                  color: result.is_critical_success
                    ? "var(--accent-gold)"
                    : result.is_critical_fail
                      ? "var(--color-danger)"
                      : "var(--text-primary)",
                }}
              >
                {result.total}
              </p>

              {/* Décomposition */}
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {result.base}
                {result.bonus !== 0 && (
                  <span>
                    {" "}
                    {result.bonus >= 0 ? "+" : ""}
                    {result.bonus}
                  </span>
                )}
                {result.mental_malus !== 0 && (
                  <span className="text-red-400">
                    {" "}
                    ({result.mental_malus} mental)
                  </span>
                )}
              </p>

              {/* Interprétation narratif */}
              {interpretation && (
                <p
                  className="mt-1 text-sm font-bold"
                  style={{
                    fontFamily: '"IM Fell English", serif',
                    color: interpretation.color,
                  }}
                >
                  {interpretation.label}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modificateurs visibles */}
      <div
        className="mb-3 flex flex-wrap justify-center gap-2 text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        {bonus !== 0 && (
          <span
            className="rounded-full border px-2 py-0.5"
            style={{ borderColor: "var(--border-light)" }}
          >
            Bonus: {bonus >= 0 ? "+" : ""}
            {bonus}
          </span>
        )}
        {mentalMalus !== 0 && (
          <span
            className="rounded-full border px-2 py-0.5"
            style={{
              borderColor: "var(--color-danger)",
              color: "var(--color-danger)",
            }}
          >
            Mental: {mentalMalus}
          </span>
        )}
      </div>

      <GoldenButton
        variant="primary"
        size="md"
        fullWidth
        onClick={roll}
        loading={rolling}
      >
        {rolling ? "Le Destin décide..." : "Lancer le Dé"}
      </GoldenButton>
    </ParchmentCard>
  );
}

// ── Version Compacte ────────────────────────────────────

function CompactDice({
  rolling,
  result,
  displayNumber,
  onRoll,
  label,
}: {
  rolling: boolean;
  result: DiceResult | null;
  displayNumber: number | null;
  onRoll: () => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onRoll}
        disabled={rolling}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border transition-all"
        style={{
          borderColor: result?.is_critical_success
            ? "var(--accent-gold)"
            : result?.is_critical_fail
              ? "var(--color-danger)"
              : "var(--border-ornate)",
          backgroundColor: "var(--bg-secondary)",
          cursor: rolling ? "wait" : "pointer",
        }}
      >
        <span
          className="text-lg font-bold"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: result?.is_critical_success
              ? "var(--accent-gold)"
              : result?.is_critical_fail
                ? "var(--color-danger)"
                : "var(--text-primary)",
            animation: rolling ? "mystic-pulse 0.2s infinite" : "none",
          }}
        >
          {displayNumber ?? "⚄"}
        </span>
      </button>

      <div className="min-w-0">
        <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>
          {label}
        </p>
        {result && (
          <p
            className="text-sm font-bold"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-primary)",
            }}
          >
            Total: {result.total}
          </p>
        )}
      </div>
    </div>
  );
}

// ── Visuel du dé D20 ────────────────────────────────────

function DiceFace({
  number,
  isCritSuccess,
  isCritFail,
  isRolling,
}: {
  number: number;
  isCritSuccess: boolean;
  isCritFail: boolean;
  isRolling: boolean;
}) {
  const borderColor = isCritSuccess
    ? "var(--accent-gold)"
    : isCritFail
      ? "#dc2626"
      : "var(--border-ornate)";

  const bgColor = isCritSuccess
    ? "rgba(201, 162, 39, 0.15)"
    : isCritFail
      ? "rgba(220, 38, 38, 0.15)"
      : "var(--bg-secondary)";

  const textColor = isCritSuccess
    ? "var(--accent-gold)"
    : isCritFail
      ? "#dc2626"
      : "var(--text-primary)";

  return (
    <div
      className="relative flex h-24 w-24 items-center justify-center"
      style={{
        background: bgColor,
        border: `2px solid ${borderColor}`,
        borderRadius: "12px",
        boxShadow: isCritSuccess
          ? "0 0 30px rgba(201, 162, 39, 0.5), inset 0 0 15px rgba(201, 162, 39, 0.2)"
          : isCritFail
            ? "0 0 30px rgba(220, 38, 38, 0.5), inset 0 0 15px rgba(220, 38, 38, 0.2)"
            : "0 4px 12px rgba(0,0,0,0.2)",
        transform: `rotate(${isRolling ? "0" : "0"}deg)`,
      }}
    >
      {/* Symbole D20 en fond */}
      <svg
        className="absolute opacity-10"
        width="80"
        height="80"
        viewBox="0 0 100 100"
      >
        <polygon
          points="50,5 95,35 80,90 20,90 5,35"
          fill="none"
          stroke={textColor}
          strokeWidth="2"
        />
      </svg>

      {/* Numéro */}
      <span
        className="relative z-10 text-3xl font-bold"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: textColor,
          textShadow: isCritSuccess
            ? "0 0 10px rgba(201, 162, 39, 0.8)"
            : isCritFail
              ? "0 0 10px rgba(220, 38, 38, 0.8)"
              : "none",
        }}
      >
        {number}
      </span>
    </div>
  );
}

// ── Utilitaires ─────────────────────────────────────────

function getOutcomeColor(outcome: string): string {
  switch (outcome) {
    case "critical_success":
      return "var(--accent-gold)";
    case "success":
      return "#22c55e";
    case "partial_success":
      return "#eab308";
    case "failure":
      return "#f97316";
    case "critical_failure":
      return "#dc2626";
    default:
      return "var(--text-muted)";
  }
}

function getOutcomeLabel(outcome: string): string {
  switch (outcome) {
    case "critical_success":
      return "✦ Réussite Critique ! ✦";
    case "success":
      return "Réussite";
    case "partial_success":
      return "Réussite Partielle";
    case "failure":
      return "Échec";
    case "critical_failure":
      return "✖ Échec Critique ✖";
    default:
      return outcome;
  }
}
