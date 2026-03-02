"use client";

// ═══════════════════════════════════════════════════════════
// ParchmentCard — Composant de base style parchemin vieilli
// Utilisé comme conteneur principal partout dans l'application.
// ═══════════════════════════════════════════════════════════

import { motion, type HTMLMotionProps } from "framer-motion";
import { type ReactNode } from "react";

interface ParchmentCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  /** Contenu de la carte */
  children: ReactNode;
  /** Variante visuelle */
  variant?: "default" | "elevated" | "sunken" | "burning";
  /** Taille du padding */
  padding?: "none" | "sm" | "md" | "lg";
  /** Afficher la bordure ornementale dorée */
  ornate?: boolean;
  /** Effet de brûlure sur les bords */
  burned?: boolean;
  /** Animation de pulsation mystique */
  pulsing?: boolean;
  /** Classes CSS additionnelles */
  className?: string;
}

/** Map des paddings par taille */
const paddingMap: Record<NonNullable<ParchmentCardProps["padding"]>, string> = {
  none: "",
  sm: "p-3",
  md: "p-5",
  lg: "p-8",
};

/** Map des variantes visuelles */
const variantMap: Record<NonNullable<ParchmentCardProps["variant"]>, string> = {
  default: "bg-[var(--bg-primary)] shadow-[var(--shadow-parchment)]",
  elevated: "bg-[var(--bg-primary)] shadow-[var(--shadow-deep)]",
  sunken: "bg-[var(--bg-secondary)] shadow-inner",
  burning: "bg-[var(--bg-primary)] shadow-[0_0_20px_rgba(139,0,0,0.3)]",
};

export default function ParchmentCard({
  children,
  variant = "default",
  padding = "md",
  ornate = false,
  burned = false,
  pulsing = false,
  className = "",
  ...motionProps
}: ParchmentCardProps) {
  // Construction des classes CSS
  const baseClasses = "relative rounded-lg overflow-hidden";
  const variantClasses = variantMap[variant];
  const paddingClasses = paddingMap[padding];
  const ornateClasses = ornate
    ? "border-ornate-gradient"
    : "border border-[var(--border-ornate)]";
  const burnedClasses = burned ? "parchment-burned" : "";
  const pulsingClasses = pulsing ? "animate-mystic-pulse" : "";

  const combinedClasses = [
    baseClasses,
    variantClasses,
    paddingClasses,
    ornateClasses,
    burnedClasses,
    pulsingClasses,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.div
      className={combinedClasses}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      {...motionProps}
    >
      {/* Texture de parchemin subtile en overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 2px,
              rgba(139, 105, 20, 0.1) 2px,
              rgba(139, 105, 20, 0.1) 4px
            )
          `,
        }}
      />
      {/* Contenu */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
