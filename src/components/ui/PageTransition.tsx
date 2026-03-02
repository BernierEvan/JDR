"use client";

// ═══════════════════════════════════════════════════════════
// PageTransition — Wrapper d'animation pour les transitions de page
// Effet "fondu enchaîné" avec légère distorsion.
// ═══════════════════════════════════════════════════════════

import { motion, AnimatePresence } from "framer-motion";
import { type ReactNode } from "react";

interface PageTransitionProps {
  children: ReactNode;
  /** Clé unique pour déclencher l'animation (ex: pathname) */
  transitionKey: string;
}

/** Variantes d'animation — fondu + léger décalage vertical */
const pageVariants = {
  initial: {
    opacity: 0,
    y: 8,
    filter: "blur(2px)",
  },
  enter: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    filter: "blur(2px)",
    transition: {
      duration: 0.3,
      ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
    },
  },
};

export default function PageTransition({
  children,
  transitionKey,
}: PageTransitionProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={transitionKey}
        variants={pageVariants}
        initial="initial"
        animate="enter"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
