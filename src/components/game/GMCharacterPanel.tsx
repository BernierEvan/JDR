"use client";

// ═══════════════════════════════════════════════════════════
// GMCharacterPanel — Panneau MJ de gestion d'un personnage
// Modification de stats, voie, séquence, mental, etc.
// ═══════════════════════════════════════════════════════════

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { ALL_PATHWAYS, getSequenceName } from "@/data/pathways";
import { supabase } from "@/lib/supabase";
import type {
  Character,
  CharacterAttributes,
  SequenceLevel,
  PhysicalState,
} from "@/types/game";

interface GMCharacterPanelProps {
  character: Character;
  campaignId: string;
  onClose: () => void;
  onUpdated: (updated: Character) => void;
}

type PanelSection =
  | "stats"
  | "pathway"
  | "mental"
  | "physical"
  | "attributes"
  | "danger";

const ATTRIBUTE_LABELS: Record<keyof CharacterAttributes, string> = {
  strength: "Force",
  agility: "Agilité",
  constitution: "Constitution",
  intelligence: "Intelligence",
  perception: "Perception",
  charisma: "Charisme",
  spirituality: "Spiritualité",
  luck: "Chance",
};

export default function GMCharacterPanel({
  character,
  campaignId,
  onClose,
  onUpdated,
}: GMCharacterPanelProps) {
  const [activeSection, setActiveSection] = useState<PanelSection>("stats");
  const [saving, setSaving] = useState(false);

  // Clone local pour édition
  const [form, setForm] = useState<Character>({ ...character });

  function updateField<K extends keyof Character>(key: K, value: Character[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateAttribute(key: keyof CharacterAttributes, value: number) {
    setForm((prev) => ({
      ...prev,
      attributes: {
        ...prev.attributes,
        [key]: Math.max(1, Math.min(20, value)),
      },
    }));
  }

  async function saveChanges() {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("characters")
        .update({
          hp_current: form.hp_current,
          hp_max: form.hp_max,
          spirituality_current: form.spirituality_current,
          spirituality_max: form.spirituality_max,
          mental_stability: form.mental_stability,
          corruption: form.corruption,
          digestion_progress: form.digestion_progress,
          potion_consumed: form.potion_consumed,
          acting_journal: form.acting_journal,
          pathway_id: form.pathway_id,
          sequence_level: form.sequence_level,
          class_name: form.class_name,
          knows_sequences_exist: form.knows_sequences_exist,
          knows_sequence_zero: form.knows_sequence_zero,
          physical_state: form.physical_state,
          is_alive: form.is_alive,
          is_evil_spirit: form.is_evil_spirit,
          attributes: form.attributes,
          tarot_card: form.tarot_card,
          tarot_title: form.tarot_title,
          has_spirit_messenger: form.has_spirit_messenger,
          spirit_messenger_name: form.spirit_messenger_name,
        })
        .eq("id", character.id)
        .eq("campaign_id", campaignId);

      if (!error) {
        onUpdated(form);
      }
    } catch (err) {
      console.error("Erreur sauvegarde personnage:", err);
    } finally {
      setSaving(false);
    }
  }

  const pathwayObj = ALL_PATHWAYS.find((p) => p.id === form.pathway_id);

  const sections: { key: PanelSection; label: string; icon: string }[] = [
    { key: "stats", label: "Stats", icon: "❤️" },
    { key: "pathway", label: "Voie", icon: "✦" },
    { key: "mental", label: "Mental", icon: "🧠" },
    { key: "physical", label: "Physique", icon: "🩹" },
    { key: "attributes", label: "Attributs", icon: "📊" },
    { key: "danger", label: "Danger", icon: "⚠️" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-3xl overflow-hidden rounded-xl border"
        style={{
          borderColor: "var(--border-ornate)",
          backgroundColor: "var(--bg-primary)",
          maxHeight: "90vh",
        }}
      >
        {/* En-tête */}
        <div
          className="flex items-center justify-between border-b p-4"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <div>
            <h2
              className="text-lg font-bold"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: "var(--accent-gold)",
              }}
            >
              {character.name}
            </h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {pathwayObj?.name ?? "Citoyen Ordinaire"} — Séquence{" "}
              {form.sequence_level}
            </p>
          </div>
          <div className="flex gap-2">
            <GoldenButton
              variant="primary"
              size="sm"
              onClick={saveChanges}
              loading={saving}
            >
              Sauvegarder
            </GoldenButton>
            <GoldenButton variant="ghost" size="sm" onClick={onClose}>
              ✕
            </GoldenButton>
          </div>
        </div>

        {/* Navigation sections */}
        <div
          className="flex gap-1 border-b p-2"
          style={{ borderColor: "var(--border-light)" }}
        >
          {sections.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveSection(s.key)}
              className="flex items-center gap-1 rounded px-3 py-1.5 text-xs font-bold transition-all"
              style={{
                fontFamily: '"Spectral", serif',
                backgroundColor:
                  activeSection === s.key
                    ? "var(--accent-gold)"
                    : "transparent",
                color:
                  activeSection === s.key ? "#1a1208" : "var(--text-secondary)",
              }}
            >
              <span>{s.icon}</span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>

        {/* Contenu (scrollable) */}
        <div
          className="overflow-y-auto p-4"
          style={{ maxHeight: "calc(90vh - 140px)" }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {activeSection === "stats" && (
                <StatsSection form={form} updateField={updateField} />
              )}
              {activeSection === "pathway" && (
                <PathwaySection form={form} updateField={updateField} />
              )}
              {activeSection === "mental" && (
                <MentalSection form={form} updateField={updateField} />
              )}
              {activeSection === "physical" && (
                <PhysicalSection form={form} updateField={updateField} />
              )}
              {activeSection === "attributes" && (
                <AttributesSection
                  form={form}
                  updateAttribute={updateAttribute}
                />
              )}
              {activeSection === "danger" && (
                <DangerSection form={form} updateField={updateField} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────

function NumericInput({
  label,
  value,
  min,
  max,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <div
      className="flex items-center justify-between rounded p-2"
      style={{ backgroundColor: "var(--bg-secondary)" }}
    >
      <label
        className="text-sm"
        style={{
          fontFamily: '"Spectral", serif',
          color: "var(--text-secondary)",
        }}
      >
        {label}
      </label>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex h-6 w-6 items-center justify-center rounded border text-xs"
          style={{
            borderColor: "var(--border-light)",
            color: "var(--text-muted)",
          }}
        >
          −
        </button>
        <input
          type="number"
          value={value}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (!isNaN(v)) onChange(Math.max(min, Math.min(max, v)));
          }}
          className="w-16 rounded border px-2 py-1 text-center text-sm"
          style={{
            backgroundColor: "var(--bg-tertiary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
          }}
        />
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex h-6 w-6 items-center justify-center rounded border text-xs"
          style={{
            borderColor: "var(--border-light)",
            color: "var(--text-muted)",
          }}
        >
          +
        </button>
        {suffix && (
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Stats (HP / SP) ─────────────────────────────────────

function StatsSection({
  form,
  updateField,
}: {
  form: Character;
  updateField: <K extends keyof Character>(key: K, value: Character[K]) => void;
}) {
  return (
    <div className="space-y-3">
      <h3
        className="text-base font-bold"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Points de Vie & Spiritualité
      </h3>
      <NumericInput
        label="PV actuels"
        value={form.hp_current}
        min={0}
        max={form.hp_max}
        onChange={(v) => updateField("hp_current", v)}
      />
      <NumericInput
        label="PV maximum"
        value={form.hp_max}
        min={1}
        max={9999}
        onChange={(v) => updateField("hp_max", v)}
      />
      <MysticalDivider variant="simple" />
      <NumericInput
        label="Spiritualité actuelle"
        value={form.spirituality_current}
        min={0}
        max={form.spirituality_max}
        onChange={(v) => updateField("spirituality_current", v)}
      />
      <NumericInput
        label="Spiritualité maximum"
        value={form.spirituality_max}
        min={1}
        max={9999}
        onChange={(v) => updateField("spirituality_max", v)}
      />
    </div>
  );
}

// ── Voie & Séquence ─────────────────────────────────────

function PathwaySection({
  form,
  updateField,
}: {
  form: Character;
  updateField: <K extends keyof Character>(key: K, value: Character[K]) => void;
}) {
  function changePathway(pathwayId: number | null) {
    updateField("pathway_id", pathwayId);
    if (pathwayId !== null) {
      const className = getSequenceName(pathwayId, form.sequence_level);
      updateField("class_name", className);
    } else {
      updateField("class_name", null);
    }
  }

  function changeSequence(level: number) {
    const seq = level as SequenceLevel;
    updateField("sequence_level", seq);
    if (form.pathway_id !== null) {
      const className = getSequenceName(form.pathway_id, seq);
      updateField("class_name", className);
    }
  }

  return (
    <div className="space-y-4">
      <h3
        className="text-base font-bold"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Voie Beyonder
      </h3>

      {/* Sélecteur de voie */}
      <div className="grid grid-cols-3 gap-1 sm:grid-cols-4">
        <button
          onClick={() => changePathway(null)}
          className="rounded border p-2 text-center text-xs transition-all"
          style={{
            borderColor:
              form.pathway_id === null
                ? "var(--accent-gold)"
                : "var(--border-light)",
            backgroundColor:
              form.pathway_id === null
                ? "rgba(201,162,39,0.1)"
                : "var(--bg-secondary)",
            color: "var(--text-primary)",
          }}
        >
          Aucune
        </button>
        {ALL_PATHWAYS.map((p) => (
          <button
            key={p.id}
            onClick={() => changePathway(p.id)}
            className="flex items-center gap-1 rounded border p-2 text-left text-xs transition-all"
            style={{
              borderColor:
                form.pathway_id === p.id ? p.color_hex : "var(--border-light)",
              backgroundColor:
                form.pathway_id === p.id
                  ? `${p.color_hex}20`
                  : "var(--bg-secondary)",
              color: "var(--text-primary)",
            }}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: p.color_hex }}
            />
            <span className="truncate">{p.name}</span>
          </button>
        ))}
      </div>

      {/* Séquence */}
      <div>
        <label
          className="mb-1 block text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Séquence : {form.sequence_level} —{" "}
          {form.class_name ?? "Citoyen Ordinaire"}
        </label>
        <input
          type="range"
          min={0}
          max={9}
          value={form.sequence_level}
          onChange={(e) => changeSequence(Number(e.target.value))}
          className="w-full"
        />
        <div
          className="flex justify-between text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <span>Seq 0 (Au-delà)</span>
          <span>Seq 9 (Novice)</span>
        </div>
      </div>

      {/* Connaissances */}
      <div className="space-y-2">
        <label
          className="flex items-center gap-2 text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          <input
            type="checkbox"
            checked={form.knows_sequences_exist}
            onChange={(e) =>
              updateField("knows_sequences_exist", e.target.checked)
            }
          />
          Sait que les Beyonders existent
        </label>
        <label
          className="flex items-center gap-2 text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          <input
            type="checkbox"
            checked={form.knows_sequence_zero}
            onChange={(e) =>
              updateField("knows_sequence_zero", e.target.checked)
            }
          />
          Connaît l&apos;existence de la Séquence 0
        </label>
      </div>

      {/* Spirit Messenger */}
      <MysticalDivider variant="simple" />
      <label
        className="flex items-center gap-2 text-sm"
        style={{ color: "var(--text-secondary)" }}
      >
        <input
          type="checkbox"
          checked={form.has_spirit_messenger}
          onChange={(e) =>
            updateField("has_spirit_messenger", e.target.checked)
          }
        />
        Possède un Messager Spirituel
      </label>
      {form.has_spirit_messenger && (
        <input
          type="text"
          value={form.spirit_messenger_name ?? ""}
          onChange={(e) =>
            updateField("spirit_messenger_name", e.target.value || null)
          }
          placeholder="Nom du messager..."
          className="w-full rounded border px-3 py-2 text-sm"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
          }}
        />
      )}
    </div>
  );
}

// ── Stabilité Mentale & Corruption ──────────────────────

function MentalSection({
  form,
  updateField,
}: {
  form: Character;
  updateField: <K extends keyof Character>(key: K, value: Character[K]) => void;
}) {
  return (
    <div className="space-y-3">
      <h3
        className="text-base font-bold"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        État Mental
      </h3>

      <NumericInput
        label="Stabilité mentale"
        value={form.mental_stability}
        min={0}
        max={100}
        onChange={(v) => updateField("mental_stability", v)}
        suffix="%"
      />

      {form.mental_stability < 30 && (
        <div
          className="rounded border p-2 text-xs"
          style={{
            borderColor: "var(--color-danger)",
            backgroundColor: "rgba(220,38,38,0.1)",
            color: "var(--color-danger)",
          }}
        >
          ⚠️ Zone critique — Risque d&apos;hallucinations et de perte de
          contrôle
        </div>
      )}

      <NumericInput
        label="Corruption"
        value={form.corruption}
        min={0}
        max={100}
        onChange={(v) => updateField("corruption", v)}
        suffix="%"
      />

      {form.corruption > 70 && (
        <div
          className="rounded border p-2 text-xs"
          style={{
            borderColor: "#a855f7",
            backgroundColor: "rgba(168,85,247,0.1)",
            color: "#a855f7",
          }}
        >
          ⚠️ Corruption élevée — Le personnage pourrait muter ou perdre le
          contrôle
        </div>
      )}

      <MysticalDivider variant="simple" />

      {/* Digestion */}
      <h4
        className="text-sm font-bold"
        style={{ color: "var(--text-secondary)" }}
      >
        Digestion
      </h4>

      <label
        className="flex items-center gap-2 text-sm"
        style={{ color: "var(--text-secondary)" }}
      >
        <input
          type="checkbox"
          checked={form.potion_consumed}
          onChange={(e) => updateField("potion_consumed", e.target.checked)}
        />
        Potion en cours de digestion
      </label>

      {form.potion_consumed && (
        <NumericInput
          label="Progrès de digestion"
          value={form.digestion_progress}
          min={0}
          max={100}
          onChange={(v) => updateField("digestion_progress", v)}
          suffix="%"
        />
      )}

      {/* Journal d'acting */}
      <div>
        <label
          className="mb-1 block text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Journal d&apos;Acting
        </label>
        <textarea
          value={form.acting_journal}
          onChange={(e) => updateField("acting_journal", e.target.value)}
          rows={3}
          placeholder="Notes de jeu de rôle pour la digestion..."
          className="w-full rounded border px-3 py-2 text-sm"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
            fontFamily: '"IM Fell English", serif',
          }}
        />
      </div>
    </div>
  );
}

// ── État Physique ───────────────────────────────────────

function PhysicalSection({
  form,
  updateField,
}: {
  form: Character;
  updateField: <K extends keyof Character>(key: K, value: Character[K]) => void;
}) {
  const physicalStates: { key: PhysicalState; label: string; color: string }[] =
    [
      { key: "healthy", label: "Sain", color: "#4ade80" },
      { key: "injured", label: "Blessé", color: "#fbbf24" },
      { key: "crippled", label: "Estropié", color: "#f97316" },
      { key: "dying", label: "Mourant", color: "#ef4444" },
    ];

  return (
    <div className="space-y-4">
      <h3
        className="text-base font-bold"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        État Physique
      </h3>

      {/* État */}
      <div className="flex gap-2">
        {physicalStates.map((ps) => (
          <button
            key={ps.key}
            onClick={() => updateField("physical_state", ps.key)}
            className="flex-1 rounded border p-2 text-center text-xs transition-all"
            style={{
              borderColor:
                form.physical_state === ps.key
                  ? ps.color
                  : "var(--border-light)",
              backgroundColor:
                form.physical_state === ps.key
                  ? `${ps.color}20`
                  : "var(--bg-secondary)",
              color:
                form.physical_state === ps.key ? ps.color : "var(--text-muted)",
            }}
          >
            {ps.label}
          </button>
        ))}
      </div>

      {/* Mutations */}
      <div>
        <h4
          className="mb-2 text-sm font-bold"
          style={{ color: "var(--text-secondary)" }}
        >
          Mutations ({form.mutations.length})
        </h4>
        {form.mutations.length === 0 ? (
          <p className="text-xs italic" style={{ color: "var(--text-muted)" }}>
            Aucune mutation active.
          </p>
        ) : (
          <div className="space-y-2">
            {form.mutations.map((m, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded border p-2"
                style={{
                  borderColor: "rgba(168,85,247,0.3)",
                  backgroundColor: "rgba(168,85,247,0.05)",
                }}
              >
                <div className="flex-1">
                  <p className="text-sm font-bold" style={{ color: "#a855f7" }}>
                    {m.name}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {m.description}
                  </p>
                </div>
                <button
                  onClick={() => {
                    const newMutations = form.mutations.filter(
                      (_, idx) => idx !== i,
                    );
                    updateField("mutations", newMutations);
                  }}
                  className="text-xs"
                  style={{ color: "var(--color-danger)" }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tarot */}
      <MysticalDivider variant="simple" />
      <div>
        <label
          className="mb-1 block text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Carte de Tarot
        </label>
        <input
          type="text"
          value={form.tarot_card ?? ""}
          onChange={(e) => updateField("tarot_card", e.target.value || null)}
          placeholder="Ex: The Fool"
          className="w-full rounded border px-3 py-2 text-sm"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
          }}
        />
      </div>
    </div>
  );
}

// ── Attributs ───────────────────────────────────────────

function AttributesSection({
  form,
  updateAttribute,
}: {
  form: Character;
  updateAttribute: (key: keyof CharacterAttributes, value: number) => void;
}) {
  return (
    <div className="space-y-3">
      <h3
        className="text-base font-bold"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Attributs du Personnage
      </h3>
      {(Object.keys(ATTRIBUTE_LABELS) as (keyof CharacterAttributes)[]).map(
        (key) => (
          <NumericInput
            key={key}
            label={ATTRIBUTE_LABELS[key]}
            value={form.attributes[key]}
            min={1}
            max={20}
            onChange={(v) => updateAttribute(key, v)}
          />
        ),
      )}
    </div>
  );
}

// ── Zone de Danger ──────────────────────────────────────

function DangerSection({
  form,
  updateField,
}: {
  form: Character;
  updateField: <K extends keyof Character>(key: K, value: Character[K]) => void;
}) {
  return (
    <div className="space-y-4">
      <h3
        className="text-base font-bold"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--color-danger)",
        }}
      >
        Zone de Danger
      </h3>

      <div className="space-y-3">
        {/* Tuer / Ressusciter */}
        <div
          className="flex items-center justify-between rounded border p-3"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <div>
            <p
              className="text-sm font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              {form.is_alive
                ? "Tuer le personnage"
                : "Ressusciter le personnage"}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {form.is_alive
                ? "Le personnage sera marqué comme mort."
                : "Ramener le personnage à la vie."}
            </p>
          </div>
          <GoldenButton
            variant={form.is_alive ? "danger" : "secondary"}
            size="sm"
            onClick={() => updateField("is_alive", !form.is_alive)}
          >
            {form.is_alive ? "💀 Tuer" : "✨ Ressusciter"}
          </GoldenButton>
        </div>

        {/* Transformer en Evil Spirit */}
        {!form.is_alive && (
          <div
            className="flex items-center justify-between rounded border p-3"
            style={{
              borderColor: "rgba(168,85,247,0.3)",
              backgroundColor: "rgba(168,85,247,0.05)",
            }}
          >
            <div>
              <p className="text-sm font-bold" style={{ color: "#a855f7" }}>
                Transformation en Evil Spirit
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Le Beyonder perd le contrôle et devient une créature du
                spirituel.
              </p>
            </div>
            <GoldenButton
              variant={form.is_evil_spirit ? "secondary" : "danger"}
              size="sm"
              onClick={() =>
                updateField("is_evil_spirit", !form.is_evil_spirit)
              }
            >
              {form.is_evil_spirit ? "Annuler" : "👁️ Transformer"}
            </GoldenButton>
          </div>
        )}

        {/* Perte de contrôle mentale */}
        <div
          className="flex items-center justify-between rounded border p-3"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <div>
            <p
              className="text-sm font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Perte de contrôle totale
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Réinitialise la stabilité mentale à 0 et la corruption à 100.
            </p>
          </div>
          <GoldenButton
            variant="danger"
            size="sm"
            onClick={() => {
              updateField("mental_stability", 0);
              updateField("corruption", 100);
            }}
          >
            ☠️ Perte de contrôle
          </GoldenButton>
        </div>
      </div>
    </div>
  );
}
