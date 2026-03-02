"use client";

// ═══════════════════════════════════════════════════════════
// GoldenButton — Bouton style Steampunk / Or patiné
// Effet de lueur au survol, animation d'enfoncement au clic.
// ═══════════════════════════════════════════════════════════

import { motion } from "framer-motion";
import { type ReactNode, type ButtonHTMLAttributes } from "react";

interface GoldenButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "onAnimationStart" | "onDragStart" | "onDragEnd" | "onDrag"
  > {
  /** Contenu du bouton */
  children: ReactNode;
  /** Variante visuelle */
  variant?: "primary" | "secondary" | "danger" | "ghost";
  /** Taille du bouton */
  size?: "sm" | "md" | "lg";
  /** Icône optionnelle à gauche */
  icon?: ReactNode;
  /** État de chargement */
  loading?: boolean;
  /** Occupe toute la largeur du conteneur */
  fullWidth?: boolean;
  /** Classes CSS additionnelles */
  className?: string;
}

/** Styles par variante */
const variantStyles: Record<
  NonNullable<GoldenButtonProps["variant"]>,
  string
> = {
  primary: `
    bg-gradient-to-b from-[var(--accent-gold)] to-[var(--accent-bronze)]
    text-[#1a1208] font-bold
    border border-[var(--accent-gold-light)]
    shadow-[0_2px_8px_rgba(201,162,39,0.3)]
    hover:shadow-[0_4px_16px_rgba(201,162,39,0.5)]
    hover:from-[var(--accent-gold-light)] hover:to-[var(--accent-gold)]
  `,
  secondary: `
    bg-[var(--bg-secondary)]
    text-[var(--text-primary)]
    border border-[var(--border-ornate)]
    shadow-[var(--shadow-parchment)]
    hover:bg-[var(--bg-tertiary)]
    hover:shadow-[var(--shadow-gold)]
  `,
  danger: `
    bg-gradient-to-b from-[#8b0000] to-[#5c0000]
    text-[#e8d5a3] font-bold
    border border-[#a00000]
    shadow-[0_2px_8px_rgba(139,0,0,0.3)]
    hover:shadow-[0_4px_16px_rgba(139,0,0,0.5)]
    hover:from-[#a00000] hover:to-[#6b0000]
  `,
  ghost: `
    bg-transparent
    text-[var(--accent-gold)]
    border border-transparent
    hover:bg-[rgba(201,162,39,0.1)]
    hover:border-[var(--accent-gold)]
  `,
};

/** Tailles de bouton */
const sizeStyles: Record<NonNullable<GoldenButtonProps["size"]>, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-5 py-2.5 text-base",
  lg: "px-8 py-3.5 text-lg",
};

export default function GoldenButton({
  children,
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  fullWidth = false,
  className = "",
  disabled,
  ...buttonProps
}: GoldenButtonProps) {
  const isDisabled = disabled || loading;

  const sizeClass = sizeStyles[size];
  const variantClass = variantStyles[variant];

  const baseClasses = `
    relative inline-flex items-center justify-center gap-2
    rounded-md cursor-pointer select-none
    font-[var(--font-ui)] tracking-wide
    transition-all duration-200 ease-out
    disabled:opacity-50 disabled:cursor-not-allowed disabled:saturate-50
    ${sizeClass}
    ${variantClass}
    ${fullWidth ? "w-full" : ""}
    ${className}
  `;

  return (
    <motion.button
      className={baseClasses}
      disabled={isDisabled}
      whileTap={isDisabled ? {} : { scale: 0.96 }}
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      {...buttonProps}
    >
      {/* Indicateur de chargement */}
      {loading && (
        <svg
          className="mr-1 h-4 w-4 animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}

      {/* Icône optionnelle */}
      {!loading && icon && <span className="flex-shrink-0">{icon}</span>}

      {/* Texte du bouton */}
      <span style={{ fontFamily: '"Spectral", serif' }}>{children}</span>
    </motion.button>
  );
}
