"use client";

// ═══════════════════════════════════════════════════════════
// PAGE D'ACCUEIL — Beyonder's Path : RPG Engine
// "Créer une partie" ou "Rejoindre une partie"
// Design parchemin immersif avec engrenages animés.
// ═══════════════════════════════════════════════════════════

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GearBackground,
  ParchmentCard,
  GoldenButton,
  MysticalDivider,
} from "@/components/ui";
import CreateCampaignForm from "@/components/home/CreateCampaignForm";
import JoinCampaignForm from "@/components/home/JoinCampaignForm";

type HomeView = "menu" | "create" | "join";

export default function HomePage() {
  const [view, setView] = useState<HomeView>("menu");

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      {/* Arrière-plan d'engrenages */}
      <GearBackground />

      {/* Contenu principal */}
      <div className="relative z-10 w-full max-w-lg">
        <AnimatePresence mode="wait">
          {view === "menu" && <MainMenu key="menu" onNavigate={setView} />}
          {view === "create" && (
            <CreateCampaignForm key="create" onBack={() => setView("menu")} />
          )}
          {view === "join" && (
            <JoinCampaignForm key="join" onBack={() => setView("menu")} />
          )}
        </AnimatePresence>
      </div>

      {/* Pied de page discret */}
      <footer
        className="relative z-10 mt-12 text-center text-sm opacity-40"
        style={{ color: "var(--text-muted)" }}
      >
        <p style={{ fontFamily: '"IM Fell English", serif' }}>
          &ldquo;Le monde est une pièce de théâtre. Chaque Beyonder joue un
          rôle.&rdquo;
        </p>
      </footer>
    </main>
  );
}

// ── Menu Principal ───────────────────────────────────────

function MainMenu({ onNavigate }: { onNavigate: (view: HomeView) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      <ParchmentCard variant="elevated" padding="lg" ornate>
        {/* Titre principal */}
        <div className="mb-8 text-center">
          <motion.h1
            className="mb-2 text-3xl font-bold md:text-4xl"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--accent-gold)",
              textShadow: "0 2px 4px rgba(0,0,0,0.2)",
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            Beyonder&apos;s Path
          </motion.h1>
          <motion.p
            className="text-sm tracking-widest uppercase"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-secondary)",
              letterSpacing: "0.2em",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            RPG Engine
          </motion.p>
        </div>

        <MysticalDivider variant="ornate" />

        {/* Sous-titre atmosphérique */}
        <motion.p
          className="mb-8 text-center text-sm italic"
          style={{
            fontFamily: '"IM Fell English", serif',
            color: "var(--text-muted)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          Au-delà du monde visible, les Séquences se dévoilent à ceux qui osent
          regarder...
        </motion.p>

        {/* Boutons d'action */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7, duration: 0.4 }}
          >
            <GoldenButton
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => onNavigate("create")}
              icon={
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              }
            >
              Créer une Partie
            </GoldenButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.4 }}
          >
            <GoldenButton
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => onNavigate("join")}
              icon={
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
              }
            >
              Rejoindre une Partie
            </GoldenButton>
          </motion.div>
        </div>

        <MysticalDivider variant="rune" className="mt-6" />

        {/* Indicateur de version */}
        <p
          className="text-center text-xs opacity-30"
          style={{
            fontFamily: '"Spectral", serif',
            color: "var(--text-muted)",
          }}
        >
          v0.1.0 — L&apos;Aube des Séquences
        </p>
      </ParchmentCard>
    </motion.div>
  );
}
