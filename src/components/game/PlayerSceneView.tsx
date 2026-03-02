"use client";

// ═══════════════════════════════════════════════════════════
// PLAYER SCENE VIEW — Beyonder's Path
// Affiche la scène actuelle pour les joueurs : image de fond
// définie par le MJ + overlay Spirit World si actif.
// Perception gates basées sur le Spirituality du personnage.
// ═══════════════════════════════════════════════════════════

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Character, Campaign } from "@/types/game";

// ── Types ────────────────────────────────────────────────

interface PlayerSceneViewProps {
  campaign: Campaign;
  character: Character;
  /** URL de l'image de scène définie par le MJ */
  sceneUrl: string | null;
  /** Le Spirit World est-il actif actuellement ? */
  spiritWorldActive: boolean;
  /** Le personnage possède-t-il la capacité Spirit Vision ? */
  hasSpiritVision?: boolean;
}

// ── Composant principal ──────────────────────────────────

export default function PlayerSceneView({
  character,
  sceneUrl,
  spiritWorldActive,
  hasSpiritVision = false,
}: PlayerSceneViewProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showSpiritLayer, setShowSpiritLayer] = useState(false);

  // Le joueur peut voir le Spirit World s'il a Spirit Vision ou haute spiritualité
  const canSeeSpirits = useMemo(() => {
    if (hasSpiritVision) return true;
    if (character.is_evil_spirit) return true;
    if (character.spirituality_current >= 80) return true;
    if (character.sequence_level <= 4) return true;
    return false;
  }, [
    hasSpiritVision,
    character.is_evil_spirit,
    character.spirituality_current,
    character.sequence_level,
  ]);

  // Activer automatiquement le layer si le joueur peut voir et le Spirit World est actif
  useEffect(() => {
    if (spiritWorldActive && canSeeSpirits) {
      setShowSpiritLayer(true);
    } else {
      setShowSpiritLayer(false);
    }
  }, [spiritWorldActive, canSeeSpirits]);

  // Perception : filtre visuel selon la spiritualité
  const perceptionFilter = useMemo(() => {
    const spir = character.spirituality_current;
    if (spir >= 90) return "none";
    if (spir >= 70) return "brightness(0.95) contrast(1.05)";
    if (spir >= 50) return "brightness(0.85) contrast(1.1) saturate(0.9)";
    if (spir >= 30) return "brightness(0.7) contrast(1.15) saturate(0.7)";
    return "brightness(0.5) contrast(1.2) saturate(0.4) blur(1px)";
  }, [character.spirituality_current]);

  // Corruption : overlay rougeâtre
  const corruptionOverlayOpacity = useMemo(() => {
    return Math.min(0.4, character.corruption / 250);
  }, [character.corruption]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "400px",
        borderRadius: "8px",
        overflow: "hidden",
        background: "rgba(10, 5, 2, 0.9)",
        border: "1px solid rgba(218, 165, 32, 0.3)",
      }}
    >
      {/* ── Image de scène ── */}
      {sceneUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sceneUrl}
            alt="Scène actuelle"
            onLoad={() => setImageLoaded(true)}
            style={{
              width: "100%",
              height: "100%",
              minHeight: "400px",
              objectFit: "cover",
              filter: perceptionFilter,
              transition: "filter 1s ease",
              opacity: imageLoaded ? 1 : 0,
            }}
          />

          {!imageLoaded && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#706050",
                fontSize: "14px",
              }}
            >
              Chargement de la scène...
            </div>
          )}
        </>
      ) : (
        <div
          style={{
            width: "100%",
            minHeight: "400px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: "12px",
            background:
              "radial-gradient(ellipse at center, rgba(30, 20, 10, 0.8), rgba(10, 5, 2, 0.95))",
          }}
        >
          <span style={{ fontSize: "64px", opacity: 0.15 }}>🌑</span>
          <span
            style={{
              fontFamily: "'Cinzel Decorative', serif",
              color: "#504030",
              fontSize: "14px",
            }}
          >
            Aucune scène définie
          </span>
          <span style={{ color: "#403020", fontSize: "11px" }}>
            Le MJ n&apos;a pas encore défini d&apos;image pour la scène
            actuelle.
          </span>
        </div>
      )}

      {/* ── Overlay Spirit World ── */}
      <AnimatePresence>
        {showSpiritLayer && spiritWorldActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse at center, rgba(100, 60, 180, 0.15) 0%, rgba(40, 20, 80, 0.3) 100%)",
              pointerEvents: "none",
            }}
          >
            {/* Particules Spirit World */}
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  x: `${Math.random() * 100}%`,
                  y: `${Math.random() * 100}%`,
                  opacity: 0,
                }}
                animate={{
                  y: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
                  opacity: [0, 0.6, 0],
                }}
                transition={{
                  duration: 4 + Math.random() * 4,
                  repeat: Infinity,
                  delay: Math.random() * 3,
                }}
                style={{
                  position: "absolute",
                  width: `${2 + Math.random() * 4}px`,
                  height: `${2 + Math.random() * 4}px`,
                  borderRadius: "50%",
                  background: `radial-gradient(circle, ${
                    Math.random() > 0.5
                      ? "rgba(160, 120, 255, 0.8)"
                      : "rgba(80, 180, 255, 0.8)"
                  }, transparent)`,
                }}
              />
            ))}

            {/* Texte d'avertissement */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 3, repeat: Infinity }}
              style={{
                position: "absolute",
                top: "12px",
                right: "12px",
                padding: "6px 12px",
                borderRadius: "4px",
                background: "rgba(100, 60, 180, 0.3)",
                border: "1px solid rgba(160, 120, 255, 0.4)",
                color: "#c0a0ff",
                fontSize: "11px",
                fontFamily: "'Cinzel Decorative', serif",
              }}
            >
              👁️ Monde Spirituel Actif
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Overlay corruption ── */}
      {corruptionOverlayOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse at center, rgba(180, 0, 0, ${corruptionOverlayOpacity}) 0%, rgba(80, 0, 0, ${corruptionOverlayOpacity * 0.6}) 100%)`,
            pointerEvents: "none",
            mixBlendMode: "multiply",
          }}
        />
      )}

      {/* ── Indicateur Spirit World (joueur sans Spirit Vision) ── */}
      <AnimatePresence>
        {spiritWorldActive && !canSeeSpirits && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: "absolute",
              bottom: "12px",
              left: "50%",
              transform: "translateX(-50%)",
              padding: "8px 16px",
              borderRadius: "6px",
              background: "rgba(30, 15, 5, 0.85)",
              border: "1px solid rgba(218, 165, 32, 0.3)",
              color: "#b0a080",
              fontSize: "12px",
              textAlign: "center",
            }}
          >
            <div style={{ fontStyle: "italic" }}>
              Vous ressentez une étrange pression spirituelle...
            </div>
            <div
              style={{ fontSize: "10px", color: "#706050", marginTop: "4px" }}
            >
              Votre perception n&apos;est pas suffisante pour voir le Monde
              Spirituel.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Info bar en bas ── */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "8px 16px",
          background: "linear-gradient(transparent, rgba(10, 5, 2, 0.9))",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          pointerEvents: "none",
        }}
      >
        <div style={{ fontSize: "10px", color: "#706050" }}>
          Spiritualité : {character.spirituality_current}/
          {character.spirituality_max}
          {character.corruption > 0 && (
            <span style={{ color: "#c04040", marginLeft: "10px" }}>
              Corruption : {character.corruption}
            </span>
          )}
        </div>
        <div style={{ fontSize: "10px", color: "#504030" }}>
          {canSeeSpirits ? "👁️ Vision spirituelle" : "🔒 Perception limitée"}
        </div>
      </div>
    </div>
  );
}
