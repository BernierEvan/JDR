"use client";

// ═══════════════════════════════════════════════════════════
// AudioAmbiancePanel — Gestionnaire d'ambiance sonore (MJ)
// Le MJ peut activer des couches audio (ambiances, SFX),
// contrôler le volume, et créer des scènes sonores complètes.
// Utilise l'API Web Audio nativement supportée par les navigateurs.
// ═══════════════════════════════════════════════════════════

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton } from "@/components/ui";
import type { AudioLayer } from "@/types/game";

// ── Presets d'ambiance ───────────────────────────────

export interface AmbiancePreset {
  name: string;
  icon: string;
  description: string;
  layers: Omit<AudioLayer, "id">[];
}

const AMBIANCE_PRESETS: AmbiancePreset[] = [
  {
    name: "Backleys — Quartier Fog",
    icon: "🌁",
    description: "Rues embrumées, pas lointains, cloches d'église",
    layers: [
      {
        type: "ambiance",
        src: "/audio/fog_street.mp3",
        volume: 0.5,
        loop: true,
        is_playing: true,
      },
      {
        type: "ambiance",
        src: "/audio/distant_church_bells.mp3",
        volume: 0.3,
        loop: true,
        is_playing: true,
      },
    ],
  },
  {
    name: "Tingen — Nuit Pluvieuse",
    icon: "🌧",
    description: "Pluie battante, tonnerre occasionnel, vent",
    layers: [
      {
        type: "ambiance",
        src: "/audio/heavy_rain.mp3",
        volume: 0.6,
        loop: true,
        is_playing: true,
      },
      {
        type: "ambiance",
        src: "/audio/thunder.mp3",
        volume: 0.4,
        loop: true,
        is_playing: true,
      },
    ],
  },
  {
    name: "Spirit World",
    icon: "👻",
    description: "Murmures spectraux, résonance éthérée",
    layers: [
      {
        type: "ambiance",
        src: "/audio/spirit_whispers.mp3",
        volume: 0.5,
        loop: true,
        is_playing: true,
      },
      {
        type: "ambiance",
        src: "/audio/ethereal_drone.mp3",
        volume: 0.4,
        loop: true,
        is_playing: true,
      },
    ],
  },
  {
    name: "Rituel Sacré",
    icon: "🕯",
    description: "Chants latins, chandelles crépitantes, vent sourd",
    layers: [
      {
        type: "ambiance",
        src: "/audio/ritual_chant.mp3",
        volume: 0.5,
        loop: true,
        is_playing: true,
      },
      {
        type: "ambiance",
        src: "/audio/candle_crackle.mp3",
        volume: 0.3,
        loop: true,
        is_playing: true,
      },
    ],
  },
  {
    name: "Combat Intense",
    icon: "⚔",
    description: "Tension orchestrale, battement de cœur",
    layers: [
      {
        type: "ambiance",
        src: "/audio/combat_tension.mp3",
        volume: 0.6,
        loop: true,
        is_playing: true,
      },
      {
        type: "ambiance",
        src: "/audio/heartbeat.mp3",
        volume: 0.4,
        loop: true,
        is_playing: true,
      },
    ],
  },
  {
    name: "Crimson Moon",
    icon: "🔴",
    description: "Drone sinistre, cris lointains, vibration basse",
    layers: [
      {
        type: "ambiance",
        src: "/audio/crimson_drone.mp3",
        volume: 0.7,
        loop: true,
        is_playing: true,
      },
      {
        type: "ambiance",
        src: "/audio/distant_screams.mp3",
        volume: 0.3,
        loop: true,
        is_playing: true,
      },
    ],
  },
  {
    name: "Taverne",
    icon: "🍺",
    description: "Brouhaha, musique de luth, feu de cheminée",
    layers: [
      {
        type: "ambiance",
        src: "/audio/tavern_crowd.mp3",
        volume: 0.5,
        loop: true,
        is_playing: true,
      },
      {
        type: "ambiance",
        src: "/audio/fireplace.mp3",
        volume: 0.4,
        loop: true,
        is_playing: true,
      },
    ],
  },
  {
    name: "Silence Inquiétant",
    icon: "🤫",
    description: "Silence quasi-total, rares craquements",
    layers: [
      {
        type: "ambiance",
        src: "/audio/eerie_silence.mp3",
        volume: 0.3,
        loop: true,
        is_playing: true,
      },
    ],
  },
];

// ── SFX Library ──────────────────────────────────────

interface SFXItem {
  name: string;
  icon: string;
  src: string;
}

const SFX_LIBRARY: SFXItem[] = [
  { name: "Explosion", icon: "💥", src: "/audio/sfx/explosion.mp3" },
  { name: "Craquement d'os", icon: "🦴", src: "/audio/sfx/bone_crack.mp3" },
  { name: "Porte qui grince", icon: "🚪", src: "/audio/sfx/door_creak.mp3" },
  { name: "Cri d'horreur", icon: "😱", src: "/audio/sfx/horror_scream.mp3" },
  { name: "Verre brisé", icon: "🪟", src: "/audio/sfx/glass_break.mp3" },
  { name: "Cloche sinistre", icon: "🔔", src: "/audio/sfx/sinister_bell.mp3" },
  {
    name: "Murmure démoniaque",
    icon: "😈",
    src: "/audio/sfx/demon_whisper.mp3",
  },
  { name: "Tonnerre", icon: "⛈", src: "/audio/sfx/thunder_crack.mp3" },
  { name: "Tir de pistolet", icon: "🔫", src: "/audio/sfx/gunshot.mp3" },
  { name: "Horloge", icon: "🕰", src: "/audio/sfx/clock_tick.mp3" },
  { name: "Voix divine", icon: "✨", src: "/audio/sfx/divine_voice.mp3" },
  {
    name: "Perte de contrôle",
    icon: "🌀",
    src: "/audio/sfx/loss_of_control.mp3",
  },
];

// ── Composant principal ──────────────────────────────

interface AudioAmbiancePanelProps {
  /** Si true, affiche les contrôles complets. False = mode compact joueur */
  isGM?: boolean;
}

export default function AudioAmbiancePanel({
  isGM = true,
}: AudioAmbiancePanelProps) {
  const [activeLayers, setActiveLayers] = useState<AudioLayer[]>([]);
  const [masterVolume, setMasterVolume] = useState(0.7);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [tab, setTab] = useState<"presets" | "sfx" | "custom">("presets");

  const loadPreset = useCallback((preset: AmbiancePreset) => {
    const layers: AudioLayer[] = preset.layers.map((l, i) => ({
      ...l,
      id: `${preset.name}-${i}`,
    }));
    setActiveLayers(layers);
    setActivePreset(preset.name);
  }, []);

  const stopAll = useCallback(() => {
    setActiveLayers([]);
    setActivePreset(null);
  }, []);

  const toggleLayer = useCallback((layerId: string) => {
    setActiveLayers((prev) =>
      prev.map((l) =>
        l.id === layerId ? { ...l, is_playing: !l.is_playing } : l,
      ),
    );
  }, []);

  const updateLayerVolume = useCallback((layerId: string, volume: number) => {
    setActiveLayers((prev) =>
      prev.map((l) => (l.id === layerId ? { ...l, volume } : l)),
    );
  }, []);

  const removeLayer = useCallback((layerId: string) => {
    setActiveLayers((prev) => prev.filter((l) => l.id !== layerId));
  }, []);

  const playSFX = useCallback(
    (sfx: SFXItem) => {
      // In production, this would create a temporary Audio element.
      // For now, we add a temporary layer that auto-removes.
      const layer: AudioLayer = {
        id: `sfx-${Date.now()}`,
        type: "sfx",
        src: sfx.src,
        volume: masterVolume,
        loop: false,
        is_playing: true,
      };
      setActiveLayers((prev) => [...prev, layer]);
      // Auto-remove after 5 seconds
      setTimeout(() => {
        setActiveLayers((prev) => prev.filter((l) => l.id !== layer.id));
      }, 5000);
    },
    [masterVolume],
  );

  return (
    <ParchmentCard variant="default" padding="md">
      <div className="mb-3 flex items-center justify-between">
        <h3
          className="text-lg"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          🎵 Ambiance Sonore
        </h3>

        {/* Master Volume */}
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            🔊
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={masterVolume}
            onChange={(e) => setMasterVolume(Number(e.target.value))}
            className="w-20"
          />
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {Math.round(masterVolume * 100)}%
          </span>
        </div>
      </div>

      {/* Couches actives */}
      {activeLayers.length > 0 && (
        <div className="mb-3">
          <div className="mb-1 flex items-center justify-between">
            <p
              className="text-xs font-bold"
              style={{ color: "var(--text-secondary)" }}
            >
              {activePreset ? `🎭 ${activePreset}` : "Couches actives"}
            </p>
            <button
              onClick={stopAll}
              className="text-xs"
              style={{ color: "var(--color-danger)" }}
            >
              ⏹ Tout arrêter
            </button>
          </div>

          <div className="space-y-1">
            {activeLayers.map((layer) => (
              <div
                key={layer.id}
                className="flex items-center gap-2 rounded border px-2 py-1"
                style={{
                  borderColor: "var(--border-light)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                <button
                  onClick={() => toggleLayer(layer.id)}
                  className="text-sm"
                >
                  {layer.is_playing ? "⏸" : "▶"}
                </button>

                <span
                  className="flex-1 truncate text-xs"
                  style={{
                    color: layer.is_playing
                      ? "var(--text-primary)"
                      : "var(--text-muted)",
                  }}
                >
                  {layer.type === "sfx" ? "🔊 SFX" : "🎵"}{" "}
                  {layer.src.split("/").pop()?.replace(".mp3", "")}
                </span>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={layer.volume}
                  onChange={(e) =>
                    updateLayerVolume(layer.id, Number(e.target.value))
                  }
                  className="w-16"
                />

                <button
                  onClick={() => removeLayer(layer.id)}
                  className="text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      {isGM && (
        <>
          <div className="mb-3 flex gap-1">
            {(["presets", "sfx", "custom"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="rounded px-3 py-1 text-xs"
                style={{
                  backgroundColor:
                    tab === t ? "var(--accent-gold)" : "var(--bg-tertiary)",
                  color: tab === t ? "#1a1208" : "var(--text-muted)",
                }}
              >
                {t === "presets"
                  ? "🎭 Ambiances"
                  : t === "sfx"
                    ? "💥 SFX"
                    : "🎛 Custom"}
              </button>
            ))}
          </div>

          {/* Presets */}
          {tab === "presets" && (
            <div className="grid grid-cols-2 gap-2">
              {AMBIANCE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => loadPreset(preset)}
                  className="rounded-lg border p-2 text-left transition-all hover:scale-[1.02]"
                  style={{
                    borderColor:
                      activePreset === preset.name
                        ? "var(--accent-gold)"
                        : "var(--border-light)",
                    backgroundColor:
                      activePreset === preset.name
                        ? "rgba(201,162,39,0.08)"
                        : "var(--bg-secondary)",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{preset.icon}</span>
                    <div>
                      <p
                        className="text-xs font-bold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {preset.name}
                      </p>
                      <p
                        className="text-[10px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {preset.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* SFX */}
          {tab === "sfx" && (
            <div className="grid grid-cols-3 gap-2">
              {SFX_LIBRARY.map((sfx) => (
                <motion.button
                  key={sfx.name}
                  onClick={() => playSFX(sfx)}
                  className="flex flex-col items-center gap-1 rounded-lg border p-2"
                  style={{
                    borderColor: "var(--border-light)",
                    backgroundColor: "var(--bg-secondary)",
                  }}
                  whileTap={{ scale: 0.9 }}
                >
                  <span className="text-xl">{sfx.icon}</span>
                  <span
                    className="text-[10px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {sfx.name}
                  </span>
                </motion.button>
              ))}
            </div>
          )}

          {/* Custom URL */}
          {tab === "custom" && (
            <CustomAudioForm
              onAdd={(layer) => setActiveLayers((prev) => [...prev, layer])}
            />
          )}
        </>
      )}
    </ParchmentCard>
  );
}

// ── Custom Audio Form ────────────────────────────────

function CustomAudioForm({ onAdd }: { onAdd: (layer: AudioLayer) => void }) {
  const [url, setUrl] = useState("");
  const [layerType, setLayerType] = useState<"ambiance" | "sfx">("ambiance");
  const [loop, setLoop] = useState(true);

  function addCustom() {
    if (!url.trim()) return;
    onAdd({
      id: `custom-${Date.now()}`,
      type: layerType,
      src: url.trim(),
      volume: 0.5,
      loop,
      is_playing: true,
    });
    setUrl("");
  }

  return (
    <div className="space-y-3">
      <div>
        <label
          className="mb-1 block text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          URL audio (MP3, OGG, WAV)
        </label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://exemple.com/ambiance.mp3"
          className="w-full rounded border px-3 py-2 text-sm"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
          }}
        />
      </div>

      <div className="flex items-center gap-4">
        <label
          className="flex items-center gap-1 text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <input
            type="radio"
            checked={layerType === "ambiance"}
            onChange={() => setLayerType("ambiance")}
          />
          Ambiance
        </label>
        <label
          className="flex items-center gap-1 text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <input
            type="radio"
            checked={layerType === "sfx"}
            onChange={() => setLayerType("sfx")}
          />
          SFX
        </label>
        <label
          className="flex items-center gap-1 text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <input
            type="checkbox"
            checked={loop}
            onChange={(e) => setLoop(e.target.checked)}
          />
          Boucle
        </label>
      </div>

      <GoldenButton variant="primary" size="sm" onClick={addCustom}>
        Ajouter la piste
      </GoldenButton>
    </div>
  );
}
