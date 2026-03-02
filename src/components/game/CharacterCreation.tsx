"use client";

// ═══════════════════════════════════════════════════════════
// CharacterCreation — Création de personnage par le MJ
// Le MJ détermine la voie, les attributs, et le background.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { ALL_PATHWAYS, getSequenceName } from "@/data/pathways";
import { MAJOR_ARCANA } from "@/components/game/SefirahCastle";
import { supabase } from "@/lib/supabase";
import type { Pathway, CharacterAttributes } from "@/types/game";

interface CharacterCreationProps {
  campaignId: string;
  playerToken: string;
  playerName: string;
  onCreated?: (characterId: string) => void;
  onCancel?: () => void;
}

type Step = "identity" | "pathway" | "attributes" | "tarot" | "confirm";

const DEFAULT_ATTRIBUTES: CharacterAttributes = {
  strength: 10,
  agility: 10,
  constitution: 10,
  intelligence: 10,
  perception: 10,
  charisma: 10,
  spirituality: 10,
  luck: 10,
};

const ATTRIBUTE_LABELS: Record<
  keyof CharacterAttributes,
  { label: string; desc: string }
> = {
  strength: {
    label: "Force",
    desc: "Puissance physique et dégâts au corps à corps",
  },
  agility: {
    label: "Agilité",
    desc: "Vitesse, esquive et finesse de mouvement",
  },
  constitution: {
    label: "Constitution",
    desc: "Endurance, résistance aux poisons et PV",
  },
  intelligence: {
    label: "Intelligence",
    desc: "Raisonnement, mémoire et rituels",
  },
  perception: {
    label: "Perception",
    desc: "Sens aiguisés, détection du danger",
  },
  charisma: {
    label: "Charisme",
    desc: "Persuasion, présence sociale et acting",
  },
  spirituality: {
    label: "Spiritualité",
    desc: "Points de spiritualité et résistance mentale",
  },
  luck: { label: "Chance", desc: "Influence sur les événements aléatoires" },
};

const TOTAL_POINTS = 80;

export default function CharacterCreation({
  campaignId,
  playerToken,
  playerName,
  onCreated,
  onCancel,
}: CharacterCreationProps) {
  const [step, setStep] = useState<Step>("identity");
  const [saving, setSaving] = useState(false);

  // Données du personnage
  const [name, setName] = useState("");
  const [portraitUrl, setPortraitUrl] = useState("");
  const [selectedPathway, setSelectedPathway] = useState<Pathway | null>(null);
  const [startSequence, setStartSequence] = useState(9);
  const [attributes, setAttributes] = useState<CharacterAttributes>({
    ...DEFAULT_ATTRIBUTES,
  });
  const [tarotCard, setTarotCard] = useState<string | null>(null);
  const [tarotTitle, setTarotTitle] = useState("");
  const [knowsSequences, setKnowsSequences] = useState(false);

  const usedPoints = useMemo(
    () => Object.values(attributes).reduce((sum, v) => sum + v, 0),
    [attributes],
  );
  const remainingPoints = TOTAL_POINTS - usedPoints;

  function updateAttribute(key: keyof CharacterAttributes, delta: number) {
    setAttributes((prev) => {
      const newVal = prev[key] + delta;
      if (newVal < 1 || newVal > 20) return prev;
      const newTotal = usedPoints + delta;
      if (newTotal > TOTAL_POINTS) return prev;
      return { ...prev, [key]: newVal };
    });
  }

  async function handleConfirm() {
    if (!name.trim() || saving) return;
    setSaving(true);

    try {
      const className = selectedPathway
        ? getSequenceName(selectedPathway.id, startSequence)
        : null;

      const hpBase = 50 + attributes.constitution * 5;
      const spBase = 20 + attributes.spirituality * 5;

      const { data, error } = await supabase
        .from("characters")
        .insert({
          campaign_id: campaignId,
          player_token: playerToken,
          name: name.trim(),
          portrait_url: portraitUrl || null,
          pathway_id: selectedPathway?.id ?? null,
          sequence_level: startSequence,
          class_name: className,
          knows_sequences_exist: knowsSequences,
          hp_current: hpBase,
          hp_max: hpBase,
          spirituality_current: spBase,
          spirituality_max: spBase,
          mental_stability: 100,
          corruption: 0,
          digestion_progress: 0,
          potion_consumed: false,
          acting_journal: "",
          physical_state: "healthy",
          mutations: [],
          attributes,
          tarot_card: tarotCard,
          tarot_title: tarotTitle || null,
          has_spirit_messenger: false,
        })
        .select("id")
        .single();

      if (error) throw error;
      onCreated?.(data.id);
    } catch (err) {
      console.error("Erreur création personnage:", err);
    } finally {
      setSaving(false);
    }
  }

  const steps: { key: Step; label: string }[] = [
    { key: "identity", label: "Identité" },
    { key: "pathway", label: "Voie" },
    { key: "attributes", label: "Attributs" },
    { key: "tarot", label: "Tarot" },
    { key: "confirm", label: "Confirmation" },
  ];

  const currentIdx = steps.findIndex((s) => s.key === step);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Barre de progression */}
      <div
        className="flex items-center justify-between rounded-lg border p-2"
        style={{
          borderColor: "var(--border-light)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        {steps.map((s, i) => (
          <div key={s.key} className="flex items-center gap-1">
            <button
              onClick={() => i <= currentIdx && setStep(s.key)}
              className="flex items-center gap-1 rounded px-2 py-1 text-xs transition-all"
              style={{
                fontFamily: '"Spectral", serif',
                color:
                  i === currentIdx
                    ? "var(--accent-gold)"
                    : i < currentIdx
                      ? "var(--text-primary)"
                      : "var(--text-muted)",
                fontWeight: i === currentIdx ? 700 : 400,
                cursor: i <= currentIdx ? "pointer" : "default",
              }}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-xs"
                style={{
                  backgroundColor:
                    i <= currentIdx
                      ? "var(--accent-gold)"
                      : "var(--bg-tertiary)",
                  color: i <= currentIdx ? "#1a1208" : "var(--text-muted)",
                }}
              >
                {i < currentIdx ? "✓" : i + 1}
              </span>
              <span className="hidden md:inline">{s.label}</span>
            </button>
            {i < steps.length - 1 && (
              <div
                className="h-px w-4 md:w-8"
                style={{
                  backgroundColor:
                    i < currentIdx
                      ? "var(--accent-gold)"
                      : "var(--border-light)",
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Contenu de l'étape */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
        >
          {step === "identity" && (
            <IdentityStep
              name={name}
              setName={setName}
              portraitUrl={portraitUrl}
              setPortraitUrl={setPortraitUrl}
              onNext={() => setStep("pathway")}
              onCancel={onCancel}
            />
          )}
          {step === "pathway" && (
            <PathwayStep
              selectedPathway={selectedPathway}
              setSelectedPathway={setSelectedPathway}
              startSequence={startSequence}
              setStartSequence={setStartSequence}
              knowsSequences={knowsSequences}
              setKnowsSequences={setKnowsSequences}
              onNext={() => setStep("attributes")}
              onBack={() => setStep("identity")}
            />
          )}
          {step === "attributes" && (
            <AttributesStep
              attributes={attributes}
              remainingPoints={remainingPoints}
              onUpdate={updateAttribute}
              onNext={() => setStep("tarot")}
              onBack={() => setStep("pathway")}
            />
          )}
          {step === "tarot" && (
            <TarotStep
              tarotCard={tarotCard}
              setTarotCard={setTarotCard}
              tarotTitle={tarotTitle}
              setTarotTitle={setTarotTitle}
              onNext={() => setStep("confirm")}
              onBack={() => setStep("attributes")}
            />
          )}
          {step === "confirm" && (
            <ConfirmStep
              name={name}
              pathway={selectedPathway}
              startSequence={startSequence}
              attributes={attributes}
              tarotCard={tarotCard}
              tarotTitle={tarotTitle}
              saving={saving}
              onConfirm={handleConfirm}
              onBack={() => setStep("tarot")}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ── Étape 1 : Identité ─────────────────────────────────

function IdentityStep({
  name,
  setName,
  portraitUrl,
  setPortraitUrl,
  onNext,
  onCancel,
}: {
  name: string;
  setName: (v: string) => void;
  portraitUrl: string;
  setPortraitUrl: (v: string) => void;
  onNext: () => void;
  onCancel?: () => void;
}) {
  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h2
        className="mb-4 text-xl"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Identité du Personnage
      </h2>

      <div className="space-y-4">
        <div>
          <label
            className="mb-1 block text-sm"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-secondary)",
            }}
          >
            Nom complet
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Klein Moretti"
            className="w-full rounded border px-3 py-2"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
              fontFamily: '"IM Fell English", serif',
            }}
          />
        </div>

        <div>
          <label
            className="mb-1 block text-sm"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-secondary)",
            }}
          >
            Portrait (URL optionnelle)
          </label>
          <input
            type="text"
            value={portraitUrl}
            onChange={(e) => setPortraitUrl(e.target.value)}
            placeholder="https://exemple.com/portrait.jpg"
            className="w-full rounded border px-3 py-2 text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-between">
        {onCancel && (
          <GoldenButton variant="ghost" size="sm" onClick={onCancel}>
            Annuler
          </GoldenButton>
        )}
        <GoldenButton
          variant="primary"
          size="md"
          onClick={onNext}
          disabled={!name.trim()}
        >
          Suivant →
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Étape 2 : Voie Beyonder ─────────────────────────────

function PathwayStep({
  selectedPathway,
  setSelectedPathway,
  startSequence,
  setStartSequence,
  knowsSequences,
  setKnowsSequences,
  onNext,
  onBack,
}: {
  selectedPathway: Pathway | null;
  setSelectedPathway: (p: Pathway | null) => void;
  startSequence: number;
  setStartSequence: (n: number) => void;
  knowsSequences: boolean;
  setKnowsSequences: (b: boolean) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h2
        className="mb-4 text-xl"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Voie Beyonder
      </h2>

      <p className="mb-4 text-sm italic" style={{ color: "var(--text-muted)" }}>
        Choisissez &quot;Aucune&quot; si le personnage commence comme citoyen
        ordinaire.
      </p>

      {/* Sélecteur de voie */}
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <button
          onClick={() => setSelectedPathway(null)}
          className="rounded border p-2 text-center text-xs transition-all"
          style={{
            borderColor: !selectedPathway
              ? "var(--accent-gold)"
              : "var(--border-light)",
            backgroundColor: !selectedPathway
              ? "rgba(201,162,39,0.1)"
              : "var(--bg-secondary)",
            color: "var(--text-primary)",
          }}
        >
          Citoyen Ordinaire
        </button>
        {ALL_PATHWAYS.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPathway(p)}
            className="flex items-center gap-1 rounded border p-2 text-left text-xs transition-all"
            style={{
              borderColor:
                selectedPathway?.id === p.id
                  ? p.color_hex
                  : "var(--border-light)",
              backgroundColor:
                selectedPathway?.id === p.id
                  ? `${p.color_hex}15`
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

      {/* Séquence de départ */}
      {selectedPathway && (
        <div className="mb-4">
          <label
            className="mb-1 block text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Séquence de départ : {startSequence} —{" "}
            {getSequenceName(selectedPathway.id, startSequence)}
          </label>
          <input
            type="range"
            min={1}
            max={9}
            value={startSequence}
            onChange={(e) => setStartSequence(Number(e.target.value))}
            className="w-full"
          />
          <div
            className="flex justify-between text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            <span>Seq 9 (faible)</span>
            <span>Seq 1 (divin)</span>
          </div>
        </div>
      )}

      {/* Connaissance des séquences */}
      <label
        className="mb-4 flex items-center gap-2 text-sm"
        style={{ color: "var(--text-secondary)" }}
      >
        <input
          type="checkbox"
          checked={knowsSequences}
          onChange={(e) => setKnowsSequences(e.target.checked)}
        />
        Le personnage sait que les Beyonders existent
      </label>

      <div className="flex justify-between">
        <GoldenButton variant="ghost" size="sm" onClick={onBack}>
          ← Retour
        </GoldenButton>
        <GoldenButton variant="primary" size="md" onClick={onNext}>
          Suivant →
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Étape 3 : Attributs ─────────────────────────────────

function AttributesStep({
  attributes,
  remainingPoints,
  onUpdate,
  onNext,
  onBack,
}: {
  attributes: CharacterAttributes;
  remainingPoints: number;
  onUpdate: (key: keyof CharacterAttributes, delta: number) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h2
        className="mb-2 text-xl"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Attributs
      </h2>
      <p className="mb-4 text-sm" style={{ color: "var(--text-muted)" }}>
        Points restants :{" "}
        <strong
          style={{
            color:
              remainingPoints > 0
                ? "var(--accent-gold)"
                : remainingPoints < 0
                  ? "var(--color-danger)"
                  : "var(--text-primary)",
          }}
        >
          {remainingPoints}
        </strong>{" "}
        / {TOTAL_POINTS}
      </p>

      <div className="space-y-3">
        {(Object.keys(ATTRIBUTE_LABELS) as (keyof CharacterAttributes)[]).map(
          (key) => (
            <div key={key} className="flex items-center gap-3">
              <div className="w-28">
                <p
                  className="text-sm font-bold"
                  style={{
                    fontFamily: '"Spectral", serif',
                    color: "var(--text-primary)",
                  }}
                >
                  {ATTRIBUTE_LABELS[key].label}
                </p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {ATTRIBUTE_LABELS[key].desc}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onUpdate(key, -1)}
                  className="flex h-7 w-7 items-center justify-center rounded border text-sm"
                  style={{
                    borderColor: "var(--border-light)",
                    color: "var(--text-muted)",
                  }}
                >
                  −
                </button>

                <span
                  className="w-8 text-center text-lg font-bold"
                  style={{
                    fontFamily: '"Cinzel Decorative", serif',
                    color: "var(--text-primary)",
                  }}
                >
                  {attributes[key]}
                </span>

                <button
                  onClick={() => onUpdate(key, 1)}
                  className="flex h-7 w-7 items-center justify-center rounded border text-sm"
                  style={{
                    borderColor: "var(--border-light)",
                    color: "var(--text-muted)",
                  }}
                >
                  +
                </button>
              </div>

              {/* Barre visuelle */}
              <div
                className="h-2 min-w-0 flex-1 overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--bg-tertiary)" }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(attributes[key] / 20) * 100}%`,
                    backgroundColor: "var(--accent-gold)",
                  }}
                />
              </div>
            </div>
          ),
        )}
      </div>

      <div className="mt-6 flex justify-between">
        <GoldenButton variant="ghost" size="sm" onClick={onBack}>
          ← Retour
        </GoldenButton>
        <GoldenButton
          variant="primary"
          size="md"
          onClick={onNext}
          disabled={remainingPoints < 0}
        >
          Suivant →
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Étape 4 : Carte de Tarot ────────────────────────────

function TarotStep({
  tarotCard,
  setTarotCard,
  tarotTitle,
  setTarotTitle,
  onNext,
  onBack,
}: {
  tarotCard: string | null;
  setTarotCard: (c: string | null) => void;
  tarotTitle: string;
  setTarotTitle: (t: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h2
        className="mb-2 text-xl"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Carte de Tarot
      </h2>
      <p className="mb-4 text-sm italic" style={{ color: "var(--text-muted)" }}>
        Optionnel — attribué lors de l&apos;accès au Château des Sefirah.
      </p>

      {/* Grille de cartes */}
      <div className="mb-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
        <button
          onClick={() => {
            setTarotCard(null);
            setTarotTitle("");
          }}
          className="flex h-16 items-center justify-center rounded border text-xs transition-all"
          style={{
            borderColor: !tarotCard
              ? "var(--accent-gold)"
              : "var(--border-light)",
            backgroundColor: !tarotCard
              ? "rgba(201,162,39,0.1)"
              : "var(--bg-secondary)",
            color: "var(--text-muted)",
          }}
        >
          Aucune
        </button>
        {MAJOR_ARCANA.map((arcana) => (
          <button
            key={arcana.name}
            onClick={() => {
              setTarotCard(arcana.name);
              setTarotTitle(arcana.title);
            }}
            className="flex h-16 flex-col items-center justify-center rounded border text-center transition-all"
            style={{
              borderColor:
                tarotCard === arcana.name
                  ? "var(--accent-gold)"
                  : "var(--border-light)",
              backgroundColor:
                tarotCard === arcana.name
                  ? "rgba(201,162,39,0.1)"
                  : "var(--bg-secondary)",
              color:
                tarotCard === arcana.name
                  ? "var(--accent-gold)"
                  : "var(--text-primary)",
            }}
          >
            <span
              className="text-xs font-bold"
              style={{ fontFamily: '"Cinzel Decorative", serif' }}
            >
              {arcana.symbol}
            </span>
            <span
              className="text-[9px] leading-tight"
              style={{ color: "var(--text-muted)" }}
            >
              {arcana.title}
            </span>
          </button>
        ))}
      </div>

      {/* Titre personnalisé */}
      {tarotCard && (
        <div className="mb-4">
          <label
            className="mb-1 block text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Titre de Tarot personnalisé (optionnel)
          </label>
          <input
            type="text"
            value={tarotTitle}
            onChange={(e) => setTarotTitle(e.target.value)}
            placeholder={
              MAJOR_ARCANA.find((a) => a.name === tarotCard)?.title ?? ""
            }
            className="w-full rounded border px-3 py-2 text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      )}

      <div className="flex justify-between">
        <GoldenButton variant="ghost" size="sm" onClick={onBack}>
          ← Retour
        </GoldenButton>
        <GoldenButton variant="primary" size="md" onClick={onNext}>
          Suivant →
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Étape 5 : Confirmation ──────────────────────────────

function ConfirmStep({
  name,
  pathway,
  startSequence,
  attributes,
  tarotCard,
  tarotTitle,
  saving,
  onConfirm,
  onBack,
}: {
  name: string;
  pathway: Pathway | null;
  startSequence: number;
  attributes: CharacterAttributes;
  tarotCard: string | null;
  tarotTitle: string;
  saving: boolean;
  onConfirm: () => void;
  onBack: () => void;
}) {
  const className = pathway
    ? getSequenceName(pathway.id, startSequence)
    : "Citoyen Ordinaire";

  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h2
        className="mb-4 text-xl"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Confirmation
      </h2>

      <div
        className="space-y-3 text-sm"
        style={{
          fontFamily: '"IM Fell English", serif',
          color: "var(--text-secondary)",
        }}
      >
        <div className="flex justify-between">
          <span>Nom :</span>
          <strong>{name}</strong>
        </div>
        <div className="flex justify-between">
          <span>Voie :</span>
          <strong>{pathway?.name ?? "Aucune"}</strong>
        </div>
        <div className="flex justify-between">
          <span>Classe :</span>
          <strong>{className}</strong>
        </div>
        <div className="flex justify-between">
          <span>Séquence :</span>
          <strong>{startSequence}</strong>
        </div>

        <MysticalDivider variant="simple" />

        <div className="grid grid-cols-2 gap-1 text-xs">
          {(Object.keys(ATTRIBUTE_LABELS) as (keyof CharacterAttributes)[]).map(
            (key) => (
              <div key={key} className="flex justify-between">
                <span>{ATTRIBUTE_LABELS[key].label}</span>
                <strong>{attributes[key]}</strong>
              </div>
            ),
          )}
        </div>

        {tarotCard && (
          <>
            <MysticalDivider variant="simple" />
            <div className="flex justify-between">
              <span>Tarot :</span>
              <strong>{tarotTitle || tarotCard}</strong>
            </div>
          </>
        )}
      </div>

      <div className="mt-6 flex justify-between">
        <GoldenButton variant="ghost" size="sm" onClick={onBack}>
          ← Retour
        </GoldenButton>
        <GoldenButton
          variant="primary"
          size="md"
          onClick={onConfirm}
          loading={saving}
        >
          Créer le Personnage
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}
