"use client";

// ═══════════════════════════════════════════════════════════
// RitualCircle — Système de rituels & divinations
// Interface de préparation, exécution et résolution de rituels
// selon le lore LOTM (invocations, divinations par pièce/rêve/pendule).
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { getMoonEffects } from "@/lib/game-logic/moonCycle";
import { supabase } from "@/lib/supabase";
import type {
  Ritual,
  RitualType,
  RitualIngredient,
  MoonPhase,
} from "@/types/game";

interface RitualCircleProps {
  campaignId: string;
  characterId?: string;
  rituals: Ritual[];
  currentMoonPhase: MoonPhase;
  mode: "gm" | "player";
  onRitualCreated?: (ritual: Ritual) => void;
  onRitualResolved?: (ritualId: string) => void;
}

const RITUAL_TYPE_INFO: Record<
  RitualType,
  { label: string; icon: string; desc: string; ingredientSlots: number }
> = {
  summoning: {
    label: "Invocation",
    icon: "🕯️",
    desc: "Appelez une entité du Monde Spirituel. Danger : elle répondra peut-être.",
    ingredientSlots: 5,
  },
  divination_coin: {
    label: "Divination (Pièce)",
    icon: "🪙",
    desc: "Lancez une pièce pour obtenir une réponse Oui/Non d'un être supérieur.",
    ingredientSlots: 2,
  },
  divination_dream: {
    label: "Divination (Rêve)",
    icon: "💤",
    desc: "Entrez dans un sommeil prophétique pour recevoir des visions.",
    ingredientSlots: 3,
  },
  divination_pendulum: {
    label: "Divination (Pendule)",
    icon: "🔮",
    desc: "Utilisez un objet spirituel comme focus pour localiser une cible.",
    ingredientSlots: 3,
  },
  protection: {
    label: "Protection",
    icon: "🛡️",
    desc: "Créez un cercle de protection contre les influences surnaturelles.",
    ingredientSlots: 4,
  },
  offering: {
    label: "Offrande",
    icon: "🕯️",
    desc: "Offrez quelque chose à une entité en échange de faveurs.",
    ingredientSlots: 3,
  },
};

export default function RitualCircle({
  campaignId,
  characterId,
  rituals,
  currentMoonPhase,
  mode,
  onRitualCreated,
  onRitualResolved,
}: RitualCircleProps) {
  const [view, setView] = useState<"list" | "create" | "detail">("list");
  const [selectedRitualId, setSelectedRitualId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Formulaire de création
  const [ritualType, setRitualType] = useState<RitualType>("divination_coin");
  const [targetEntity, setTargetEntity] = useState("");
  const [ingredients, setIngredients] = useState<RitualIngredient[]>([]);

  const moonEffects = useMemo(
    () => getMoonEffects(currentMoonPhase),
    [currentMoonPhase],
  );
  const selectedRitual = rituals.find((r) => r.id === selectedRitualId);
  const pendingRituals = rituals.filter((r) => !r.is_resolved);
  const resolvedRituals = rituals.filter((r) => r.is_resolved);

  function initCreate(type: RitualType) {
    setRitualType(type);
    const info = RITUAL_TYPE_INFO[type];
    setIngredients(
      Array.from({ length: info.ingredientSlots }, (_, i) => ({
        name: "",
        position: i,
        is_correct: false,
      })),
    );
    setTargetEntity("");
    setView("create");
  }

  function updateIngredient(idx: number, name: string) {
    setIngredients((prev) =>
      prev.map((ing, i) => (i === idx ? { ...ing, name } : ing)),
    );
  }

  async function submitRitual() {
    if (creating) return;
    setCreating(true);

    try {
      const { data, error } = await supabase
        .from("rituals")
        .insert({
          campaign_id: campaignId,
          character_id: characterId ?? null,
          ritual_type: ritualType,
          target_entity: targetEntity.trim() || null,
          ingredients_placed: ingredients.filter((i) => i.name.trim()),
          is_resolved: false,
          backlash_triggered: false,
          attracted_attention: false,
          moon_phase_at_cast: currentMoonPhase,
        })
        .select()
        .single();

      if (error) throw error;
      onRitualCreated?.(data as Ritual);
      setView("list");
    } catch (err) {
      console.error("Erreur création rituel:", err);
    } finally {
      setCreating(false);
    }
  }

  async function resolveRitual(
    ritualId: string,
    success: boolean,
    backlash: boolean,
    attention: boolean,
    result: string,
  ) {
    await supabase
      .from("rituals")
      .update({
        is_resolved: true,
        success_result: result,
        backlash_triggered: backlash,
        attracted_attention: attention,
      })
      .eq("id", ritualId);

    onRitualResolved?.(ritualId);
  }

  return (
    <div className="space-y-4">
      {/* Indicateur de lune */}
      <div
        className="flex items-center justify-between rounded-lg border p-3"
        style={{
          borderColor:
            currentMoonPhase === "crimson"
              ? "var(--color-danger)"
              : "var(--border-ornate)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        <div>
          <p
            className="text-sm font-bold"
            style={{
              color: "var(--text-primary)",
              fontFamily: '"Spectral", serif',
            }}
          >
            Phase lunaire actuelle
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Risque rituel : ×{moonEffects.ritualRiskModifier} —{" "}
            {moonEffects.narrativeDescription}
          </p>
        </div>
        <span className="text-2xl">
          {currentMoonPhase === "crimson"
            ? "🔴"
            : currentMoonPhase === "full"
              ? "🌕"
              : currentMoonPhase === "new"
                ? "🌑"
                : currentMoonPhase === "waxing"
                  ? "🌓"
                  : "🌗"}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {view === "list" && (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <RitualListView
              pendingRituals={pendingRituals}
              resolvedRituals={resolvedRituals}
              onInit={initCreate}
              onSelect={(id) => {
                setSelectedRitualId(id);
                setView("detail");
              }}
              mode={mode}
            />
          </motion.div>
        )}
        {view === "create" && (
          <motion.div
            key="create"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <RitualCreateView
              ritualType={ritualType}
              targetEntity={targetEntity}
              setTargetEntity={setTargetEntity}
              ingredients={ingredients}
              updateIngredient={updateIngredient}
              moonEffects={moonEffects}
              creating={creating}
              onSubmit={submitRitual}
              onCancel={() => setView("list")}
            />
          </motion.div>
        )}
        {view === "detail" && selectedRitual && (
          <motion.div
            key="detail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <RitualDetailView
              ritual={selectedRitual}
              mode={mode}
              onResolve={resolveRitual}
              onBack={() => setView("list")}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Liste des rituels ────────────────────────────────────

function RitualListView({
  pendingRituals,
  resolvedRituals,
  onInit,
  onSelect,
  mode,
}: {
  pendingRituals: Ritual[];
  resolvedRituals: Ritual[];
  onInit: (type: RitualType) => void;
  onSelect: (id: string) => void;
  mode: "gm" | "player";
}) {
  return (
    <div className="space-y-4">
      {/* Boutons de création */}
      <ParchmentCard variant="elevated" padding="md">
        <h3
          className="mb-3 text-lg"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          Préparer un Rituel
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(
            Object.entries(RITUAL_TYPE_INFO) as [
              RitualType,
              (typeof RITUAL_TYPE_INFO)[RitualType],
            ][]
          ).map(([type, info]) => (
            <button
              key={type}
              onClick={() => onInit(type)}
              className="flex flex-col items-center rounded border p-3 text-center transition-all hover:border-[color:var(--accent-gold)]"
              style={{
                borderColor: "var(--border-light)",
                backgroundColor: "var(--bg-secondary)",
              }}
            >
              <span className="mb-1 text-xl">{info.icon}</span>
              <span
                className="text-xs font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                {info.label}
              </span>
            </button>
          ))}
        </div>
      </ParchmentCard>

      {/* Rituels en cours */}
      {pendingRituals.length > 0 && (
        <ParchmentCard variant="default" padding="md">
          <h3
            className="mb-3 text-sm font-bold uppercase"
            style={{ color: "var(--text-secondary)" }}
          >
            Rituels en Attente ({pendingRituals.length})
          </h3>
          <div className="space-y-2">
            {pendingRituals.map((ritual) => (
              <button
                key={ritual.id}
                onClick={() => onSelect(ritual.id)}
                className="flex w-full items-center justify-between rounded border p-3 text-left transition-all"
                style={{
                  borderColor: "var(--border-light)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {RITUAL_TYPE_INFO[ritual.ritual_type]?.icon ?? "🔮"}
                  </span>
                  <div>
                    <p
                      className="text-sm font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {RITUAL_TYPE_INFO[ritual.ritual_type]?.label ??
                        ritual.ritual_type}
                    </p>
                    {ritual.target_entity && (
                      <p
                        className="text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Cible : {ritual.target_entity}
                      </p>
                    )}
                  </div>
                </div>
                <span className="text-xs" style={{ color: "#fbbf24" }}>
                  ⏳ En attente
                </span>
              </button>
            ))}
          </div>
        </ParchmentCard>
      )}

      {/* Rituels résolus */}
      {resolvedRituals.length > 0 && (
        <ParchmentCard variant="sunken" padding="md">
          <h3
            className="mb-3 text-sm font-bold uppercase"
            style={{ color: "var(--text-muted)" }}
          >
            Rituels Résolus ({resolvedRituals.length})
          </h3>
          <div className="space-y-2">
            {resolvedRituals.slice(-5).map((ritual) => (
              <button
                key={ritual.id}
                onClick={() => onSelect(ritual.id)}
                className="flex w-full items-center justify-between rounded border p-2 text-left text-sm opacity-70"
                style={{ borderColor: "var(--border-light)" }}
              >
                <span style={{ color: "var(--text-muted)" }}>
                  {RITUAL_TYPE_INFO[ritual.ritual_type]?.icon}{" "}
                  {RITUAL_TYPE_INFO[ritual.ritual_type]?.label}
                </span>
                <span
                  className="text-xs"
                  style={{
                    color: ritual.backlash_triggered
                      ? "var(--color-danger)"
                      : "#4ade80",
                  }}
                >
                  {ritual.backlash_triggered ? "⚠ Backlash" : "✓ Résolu"}
                </span>
              </button>
            ))}
          </div>
        </ParchmentCard>
      )}
    </div>
  );
}

// ── Création de rituel ───────────────────────────────────

function RitualCreateView({
  ritualType,
  targetEntity,
  setTargetEntity,
  ingredients,
  updateIngredient,
  moonEffects,
  creating,
  onSubmit,
  onCancel,
}: {
  ritualType: RitualType;
  targetEntity: string;
  setTargetEntity: (v: string) => void;
  ingredients: RitualIngredient[];
  updateIngredient: (idx: number, name: string) => void;
  moonEffects: ReturnType<typeof getMoonEffects>;
  creating: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}) {
  const info = RITUAL_TYPE_INFO[ritualType];

  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h2
        className="mb-2 text-xl"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        {info.icon} {info.label}
      </h2>
      <p className="mb-4 text-xs italic" style={{ color: "var(--text-muted)" }}>
        {info.desc}
      </p>

      {/* Avertissement lune */}
      {moonEffects.ritualRiskModifier > 1.0 && (
        <div
          className="mb-4 rounded border p-2"
          style={{
            borderColor: "var(--color-danger)",
            backgroundColor: "rgba(220,38,38,0.05)",
          }}
        >
          <p className="text-xs" style={{ color: "var(--color-danger)" }}>
            ⚠️ Risque amplifié (×{moonEffects.ritualRiskModifier}) —{" "}
            {moonEffects.supernaturalActivity === "extreme"
              ? "LUNE ÉCARLATE ! Danger extrême !"
              : "Pleine lune active."}
          </p>
        </div>
      )}

      {/* Entité cible */}
      <div className="mb-4">
        <label
          className="mb-1 block text-sm"
          style={{
            color: "var(--text-secondary)",
            fontFamily: '"Spectral", serif',
          }}
        >
          Entité ou cible du rituel
        </label>
        <input
          type="text"
          value={targetEntity}
          onChange={(e) => setTargetEntity(e.target.value)}
          placeholder="Ex: L'Insaisissable, Le Roi Pâle, la localisation d'un artefact..."
          className="w-full rounded border px-3 py-2 text-sm"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
            fontFamily: '"IM Fell English", serif',
          }}
        />
      </div>

      <MysticalDivider variant="rune" />

      {/* Cercle d'ingrédients */}
      <h3
        className="mb-3 mt-4 text-sm font-bold uppercase"
        style={{ color: "var(--text-secondary)" }}
      >
        Cercle Rituel — Emplacements ({ingredients.length})
      </h3>
      <div className="relative mx-auto mb-4 flex h-48 w-48 items-center justify-center">
        {/* Cercle SVG */}
        <svg className="absolute inset-0" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="var(--border-ornate)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <circle
            cx="100"
            cy="100"
            r="60"
            fill="none"
            stroke="var(--accent-gold)"
            strokeWidth="0.5"
            opacity="0.3"
          />
          {/* Pentagramme */}
          {ingredients.length >= 5 && (
            <polygon
              points="100,15 178,128 37,55 163,55 22,128"
              fill="none"
              stroke="var(--accent-gold)"
              strokeWidth="0.5"
              opacity="0.2"
            />
          )}
        </svg>
        {/* Emplacements disposés en cercle */}
        {ingredients.map((ing, i) => {
          const angle = (i / ingredients.length) * Math.PI * 2 - Math.PI / 2;
          const x = 100 + Math.cos(angle) * 75;
          const y = 100 + Math.sin(angle) * 75;
          return (
            <div
              key={i}
              className="absolute flex h-8 w-8 items-center justify-center rounded-full border text-xs"
              style={{
                left: `${(x / 200) * 100}%`,
                top: `${(y / 200) * 100}%`,
                transform: "translate(-50%, -50%)",
                borderColor: ing.name.trim()
                  ? "var(--accent-gold)"
                  : "var(--border-light)",
                backgroundColor: ing.name.trim()
                  ? "rgba(201,162,39,0.15)"
                  : "var(--bg-secondary)",
                color: ing.name.trim()
                  ? "var(--accent-gold)"
                  : "var(--text-muted)",
              }}
            >
              {ing.name.trim() ? "✦" : i + 1}
            </div>
          );
        })}
        {/* Centre */}
        <span className="relative z-10 text-2xl">{info.icon}</span>
      </div>

      {/* Liste d'ingrédients à remplir */}
      <div className="mb-4 space-y-2">
        {ingredients.map((ing, i) => (
          <div key={i} className="flex items-center gap-2">
            <span
              className="w-8 text-center text-xs font-bold"
              style={{ color: "var(--accent-gold)" }}
            >
              {i + 1}
            </span>
            <input
              type="text"
              value={ing.name}
              onChange={(e) => updateIngredient(i, e.target.value)}
              placeholder={`Composant ${i + 1}...`}
              className="flex-1 rounded border px-3 py-1.5 text-sm"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-light)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-between">
        <GoldenButton variant="ghost" size="sm" onClick={onCancel}>
          ← Retour
        </GoldenButton>
        <GoldenButton
          variant="primary"
          size="md"
          onClick={onSubmit}
          loading={creating}
        >
          Exécuter le Rituel
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Détail d'un rituel ───────────────────────────────────

function RitualDetailView({
  ritual,
  mode,
  onResolve,
  onBack,
}: {
  ritual: Ritual;
  mode: "gm" | "player";
  onResolve: (
    ritualId: string,
    success: boolean,
    backlash: boolean,
    attention: boolean,
    result: string,
  ) => void;
  onBack: () => void;
}) {
  const [result, setResult] = useState(ritual.success_result ?? "");
  const [backlash, setBacklash] = useState(false);
  const [attention, setAttention] = useState(false);

  const info = RITUAL_TYPE_INFO[ritual.ritual_type] ?? {
    label: ritual.ritual_type,
    icon: "🔮",
    desc: "",
    ingredientSlots: 0,
  };

  return (
    <ParchmentCard variant="elevated" padding="lg">
      <div className="mb-4 flex items-center justify-between">
        <h2
          className="text-xl"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          {info.icon} {info.label}
        </h2>
        <span
          className="rounded-full px-2 py-0.5 text-xs font-bold"
          style={{
            backgroundColor: ritual.is_resolved
              ? "rgba(74,222,128,0.15)"
              : "rgba(251,191,36,0.15)",
            color: ritual.is_resolved ? "#4ade80" : "#fbbf24",
          }}
        >
          {ritual.is_resolved ? "Résolu" : "En attente"}
        </span>
      </div>

      {ritual.target_entity && (
        <p className="mb-2 text-sm" style={{ color: "var(--text-secondary)" }}>
          <strong>Cible :</strong> {ritual.target_entity}
        </p>
      )}

      {ritual.moon_phase_at_cast && (
        <p className="mb-3 text-xs" style={{ color: "var(--text-muted)" }}>
          Phase lunaire lors du lancer : {ritual.moon_phase_at_cast}
        </p>
      )}

      <MysticalDivider variant="rune" />

      {/* Ingrédients placés */}
      <h4
        className="mb-2 mt-3 text-xs font-bold uppercase"
        style={{ color: "var(--text-secondary)" }}
      >
        Composants placés
      </h4>
      <div className="mb-4 space-y-1">
        {ritual.ingredients_placed.map((ing, i) => (
          <div
            key={i}
            className="flex items-center gap-2 text-sm"
            style={{ color: "var(--text-primary)" }}
          >
            <span
              style={{
                color:
                  mode === "gm"
                    ? ing.is_correct
                      ? "#4ade80"
                      : "var(--color-danger)"
                    : "var(--accent-gold)",
              }}
            >
              {mode === "gm" ? (ing.is_correct ? "✓" : "✗") : "✦"}
            </span>
            Position {ing.position + 1} : {ing.name || "(vide)"}
          </div>
        ))}
      </div>

      {/* Résultat (visible si résolu) */}
      {ritual.is_resolved && ritual.success_result && (
        <div
          className="mb-4 rounded border p-3"
          style={{
            borderColor: "var(--border-ornate)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <h4
            className="mb-1 text-xs font-bold uppercase"
            style={{ color: "var(--text-secondary)" }}
          >
            Résultat
          </h4>
          <p
            className="text-sm italic"
            style={{
              fontFamily: '"IM Fell English", serif',
              color: "var(--text-primary)",
            }}
          >
            {ritual.success_result}
          </p>
        </div>
      )}

      {/* Indicateurs de danger */}
      {ritual.is_resolved && (
        <div className="mb-4 flex gap-3">
          {ritual.backlash_triggered && (
            <span
              className="rounded-full border px-2 py-0.5 text-xs"
              style={{
                borderColor: "var(--color-danger)",
                color: "var(--color-danger)",
              }}
            >
              ⚠ Backlash déclenché
            </span>
          )}
          {ritual.attracted_attention && (
            <span
              className="rounded-full border px-2 py-0.5 text-xs"
              style={{ borderColor: "#a855f7", color: "#a855f7" }}
            >
              👁 Attention attirée
            </span>
          )}
        </div>
      )}

      {/* Résolution (MJ uniquement) */}
      {mode === "gm" && !ritual.is_resolved && (
        <>
          <MysticalDivider variant="simple" />
          <h4
            className="mb-2 mt-3 text-xs font-bold uppercase"
            style={{ color: "var(--accent-gold)" }}
          >
            Résolution (MJ)
          </h4>
          <textarea
            value={result}
            onChange={(e) => setResult(e.target.value)}
            placeholder="Décrivez le résultat du rituel..."
            rows={3}
            className="mb-3 w-full rounded border px-3 py-2 text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
              fontFamily: '"IM Fell English", serif',
            }}
          />

          <div className="mb-4 space-y-2">
            <label
              className="flex items-center gap-2 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              <input
                type="checkbox"
                checked={backlash}
                onChange={(e) => setBacklash(e.target.checked)}
              />
              Backlash déclenché (dommages au ritualiste)
            </label>
            <label
              className="flex items-center gap-2 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              <input
                type="checkbox"
                checked={attention}
                onChange={(e) => setAttention(e.target.checked)}
              />
              Attention attirée (entités hostiles alertées)
            </label>
          </div>

          <div className="flex gap-2">
            <GoldenButton
              variant="primary"
              size="md"
              className="flex-1"
              onClick={() =>
                onResolve(ritual.id, true, backlash, attention, result)
              }
            >
              ✓ Succès
            </GoldenButton>
            <GoldenButton
              variant="danger"
              size="md"
              className="flex-1"
              onClick={() =>
                onResolve(ritual.id, false, backlash, attention, result)
              }
            >
              ✗ Échec
            </GoldenButton>
          </div>
        </>
      )}

      <div className="mt-4">
        <GoldenButton variant="ghost" size="sm" onClick={onBack}>
          ← Retour à la liste
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}
