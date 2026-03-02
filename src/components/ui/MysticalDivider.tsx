"use client";

// ═══════════════════════════════════════════════════════════
// MysticalDivider — Séparateur ornemental doré
// Utilisé entre les sections pour un effet parchemin raffiné.
// ═══════════════════════════════════════════════════════════

import { motion } from "framer-motion";

interface MysticalDividerProps {
  /** Variante du séparateur */
  variant?: "simple" | "ornate" | "rune";
  /** Classes CSS additionnelles */
  className?: string;
}

export default function MysticalDivider({
  variant = "ornate",
  className = "",
}: MysticalDividerProps) {
  if (variant === "simple") {
    return (
      <motion.div
        className={`my-6 h-px w-full bg-gradient-to-r from-transparent via-[var(--accent-gold)] to-transparent opacity-40 ${className}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    );
  }

  if (variant === "rune") {
    return (
      <motion.div
        className={`my-8 flex items-center justify-center gap-4 ${className}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--accent-gold)] opacity-30" />
        <span
          className="text-xl opacity-40"
          style={{
            fontFamily: '"MedievalSharp", cursive',
            color: "var(--accent-gold)",
          }}
        >
          ᚱ ᛏ ᛖ
        </span>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--accent-gold)] opacity-30" />
      </motion.div>
    );
  }

  // Variante ornate (par défaut)
  return (
    <motion.div
      className={`my-8 flex items-center justify-center gap-3 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Ligne gauche */}
      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--accent-bronze)] opacity-40" />

      {/* Ornement central — Losange doré */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        className="opacity-50"
      >
        <path
          d="M12 2L22 12L12 22L2 12Z"
          stroke="var(--accent-gold)"
          strokeWidth="1.5"
          fill="none"
        />
        <path
          d="M12 6L18 12L12 18L6 12Z"
          stroke="var(--accent-bronze)"
          strokeWidth="1"
          fill="none"
        />
        <circle cx="12" cy="12" r="2" fill="var(--accent-gold)" opacity="0.5" />
      </svg>

      {/* Ligne droite */}
      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--accent-bronze)] opacity-40" />
    </motion.div>
  );
}
