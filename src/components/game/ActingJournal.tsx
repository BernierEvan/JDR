"use client";

// ═══════════════════════════════════════════════════════════
// ActingJournal — Journal de l'Acting Method
// Le joueur documente ses actes de roleplay qui incarnent
// le rôle de sa Séquence Beyonder. Chaque entrée contribue
// à la digestion de potion. Le MJ peut attribuer des points.
// Lore LOTM : Klein Moretti a inventé l'Acting Method.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import {
  calculateDigestionProgress,
  estimateRemainingDigestionDays,
  isReadyForSequenceUpgrade,
  formatActingJournalEntry,
} from "@/lib/game-logic/acting";
import type { Character, SequenceLevel } from "@/types/game";

// ── Types ────────────────────────────────────────────

export interface JournalEntry {
  id: string;
  character_id: string;
  campaign_id: string;
  content: string;
  acting_points: number;
  is_exceptional: boolean;
  gm_feedback: string | null;
  created_at: string;
}

interface ActingJournalProps {
  character: Character;
  campaignId: string;
  entries: JournalEntry[];
  mode: "player" | "gm";
  onEntryCreated?: (entry: JournalEntry) => void;
  onPointsAwarded?: (
    entryId: string,
    points: number,
    exceptional: boolean,
  ) => void;
}

// ── Composant principal ──────────────────────────────

export default function ActingJournal({
  character,
  campaignId,
  entries,
  mode,
  onEntryCreated,
  onPointsAwarded,
}: ActingJournalProps) {
  const [newEntry, setNewEntry] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [view, setView] = useState<"journal" | "stats">("journal");

  const sortedEntries = useMemo(
    () =>
      [...entries].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
    [entries],
  );

  const totalPoints = sortedEntries.reduce(
    (sum, e) => sum + e.acting_points,
    0,
  );
  const remainingDays = estimateRemainingDigestionDays(
    character.sequence_level,
    character.digestion_progress,
  );
  const upgradeCheck = isReadyForSequenceUpgrade(
    character.potion_consumed,
    character.digestion_progress,
    character.mental_stability,
  );

  async function submitEntry() {
    if (!newEntry.trim() || mode !== "player") return;
    setSubmitting(true);

    const entry: JournalEntry = {
      id: crypto.randomUUID(),
      character_id: character.id,
      campaign_id: campaignId,
      content: newEntry.trim(),
      acting_points: 0,
      is_exceptional: false,
      gm_feedback: null,
      created_at: new Date().toISOString(),
    };

    await supabase.from("acting_journal").insert({
      id: entry.id,
      character_id: entry.character_id,
      campaign_id: entry.campaign_id,
      content: entry.content,
      acting_points: 0,
      is_exceptional: false,
      created_at: entry.created_at,
    });

    onEntryCreated?.(entry);
    setNewEntry("");
    setSubmitting(false);
  }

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
          📜 Journal d&apos;Acting
        </h3>
        <div className="flex gap-1">
          <button
            onClick={() => setView("journal")}
            className="rounded px-2 py-1 text-xs"
            style={{
              backgroundColor:
                view === "journal"
                  ? "var(--accent-gold)"
                  : "var(--bg-tertiary)",
              color: view === "journal" ? "#1a1208" : "var(--text-muted)",
            }}
          >
            Entrées
          </button>
          <button
            onClick={() => setView("stats")}
            className="rounded px-2 py-1 text-xs"
            style={{
              backgroundColor:
                view === "stats" ? "var(--accent-gold)" : "var(--bg-tertiary)",
              color: view === "stats" ? "#1a1208" : "var(--text-muted)",
            }}
          >
            Progression
          </button>
        </div>
      </div>

      {view === "stats" && (
        <StatsView
          character={character}
          totalPoints={totalPoints}
          remainingDays={remainingDays}
          upgradeCheck={upgradeCheck}
          entryCount={sortedEntries.length}
        />
      )}

      {view === "journal" && (
        <>
          {/* Barre de progression compacte */}
          {character.potion_consumed && (
            <div className="mb-3">
              <div
                className="mb-1 flex justify-between text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                <span>Digestion</span>
                <span>
                  {character.digestion_progress}% — ~{remainingDays}j restants
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--bg-tertiary)" }}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: "var(--color-digestion)" }}
                  animate={{ width: `${character.digestion_progress}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
            </div>
          )}

          {/* Formulaire — joueur uniquement */}
          {mode === "player" && (
            <div className="mb-4">
              <textarea
                value={newEntry}
                onChange={(e) => setNewEntry(e.target.value)}
                placeholder="Décrivez comment vous avez incarné le rôle de votre Séquence aujourd'hui... Quels actes, quelles pensées, quelles habitudes de votre personnage avez-vous joué ?"
                rows={4}
                className="w-full rounded border px-3 py-2 text-sm"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-light)",
                  color: "var(--text-primary)",
                  fontFamily: '"IM Fell English", serif',
                }}
              />
              <div className="mt-2 flex items-center justify-between">
                <p
                  className="text-xs italic"
                  style={{ color: "var(--text-muted)" }}
                >
                  Le MJ évaluera vos actes et attribuera des points
                  d&apos;Acting.
                </p>
                <GoldenButton
                  variant="primary"
                  size="sm"
                  onClick={submitEntry}
                  disabled={!newEntry.trim() || submitting}
                >
                  {submitting ? "Envoi..." : "Soumettre"}
                </GoldenButton>
              </div>
            </div>
          )}

          {/* Liste des entrées */}
          <div className="max-h-96 space-y-3 overflow-y-auto">
            <AnimatePresence>
              {sortedEntries.map((entry) => (
                <JournalEntryCard
                  key={entry.id}
                  entry={entry}
                  mode={mode}
                  sequenceLevel={character.sequence_level}
                  onAwardPoints={onPointsAwarded}
                />
              ))}
            </AnimatePresence>

            {sortedEntries.length === 0 && (
              <p
                className="py-8 text-center text-sm italic"
                style={{ color: "var(--text-muted)" }}
              >
                {mode === "player"
                  ? "Votre journal est vierge. Commencez à documenter votre Acting Method."
                  : "Ce Beyonder n'a pas encore écrit dans son journal."}
              </p>
            )}
          </div>
        </>
      )}
    </ParchmentCard>
  );
}

// ── Carte d'entrée de journal ────────────────────────

function JournalEntryCard({
  entry,
  mode,
  sequenceLevel,
  onAwardPoints,
}: {
  entry: JournalEntry;
  mode: "player" | "gm";
  sequenceLevel: SequenceLevel;
  onAwardPoints?: (
    entryId: string,
    points: number,
    exceptional: boolean,
  ) => void;
}) {
  const [awardPoints, setAwardPoints] = useState(3);
  const [exceptional, setExceptional] = useState(false);

  const progressGain = calculateDigestionProgress(
    sequenceLevel,
    awardPoints,
    exceptional,
  );
  const dateStr = new Date(entry.created_at).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      className="rounded-lg border p-3"
      style={{
        borderColor: entry.is_exceptional
          ? "var(--accent-gold)"
          : "var(--border-light)",
        backgroundColor: entry.is_exceptional
          ? "rgba(201,162,39,0.05)"
          : "var(--bg-secondary)",
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
      {/* En-tête */}
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {dateStr}
        </span>
        <div className="flex items-center gap-2">
          {entry.acting_points > 0 && (
            <span
              className="rounded-full px-2 py-0.5 text-xs font-bold"
              style={{
                backgroundColor: entry.is_exceptional
                  ? "var(--accent-gold)"
                  : "var(--accent-bronze)",
                color: "#1a1208",
              }}
            >
              +{entry.acting_points} pts {entry.is_exceptional && "★"}
            </span>
          )}
          {entry.acting_points === 0 && mode === "player" && (
            <span
              className="text-xs italic"
              style={{ color: "var(--text-muted)" }}
            >
              En attente d&apos;évaluation
            </span>
          )}
        </div>
      </div>

      {/* Contenu */}
      <p
        className="text-sm leading-relaxed"
        style={{
          fontFamily: '"IM Fell English", serif',
          color: "var(--text-primary)",
        }}
      >
        {entry.content}
      </p>

      {/* Feedback du MJ */}
      {entry.gm_feedback && (
        <div
          className="mt-2 rounded border-l-2 py-1 pl-3"
          style={{ borderColor: "var(--accent-gold)" }}
        >
          <p
            className="text-xs"
            style={{
              color: "var(--accent-gold)",
              fontFamily: '"Spectral", serif',
            }}
          >
            MJ : {entry.gm_feedback}
          </p>
        </div>
      )}

      {/* Contrôles MJ — attribution de points */}
      {mode === "gm" && entry.acting_points === 0 && (
        <div
          className="mt-3 flex flex-wrap items-center gap-2 rounded border p-2"
          style={{
            borderColor: "var(--border-ornate)",
            backgroundColor: "var(--bg-tertiary)",
          }}
        >
          <label className="text-xs" style={{ color: "var(--text-muted)" }}>
            Points :
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={awardPoints}
            onChange={(e) => setAwardPoints(Number(e.target.value))}
            className="w-20"
          />
          <span
            className="text-xs font-bold"
            style={{ color: "var(--accent-gold)" }}
          >
            {awardPoints}
          </span>

          <label
            className="flex items-center gap-1 text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            <input
              type="checkbox"
              checked={exceptional}
              onChange={(e) => setExceptional(e.target.checked)}
            />
            Exceptionnel
          </label>

          <span className="text-xs" style={{ color: "var(--color-digestion)" }}>
            (+{progressGain.toFixed(1)}% digestion)
          </span>

          <GoldenButton
            variant="primary"
            size="sm"
            onClick={() => onAwardPoints?.(entry.id, awardPoints, exceptional)}
          >
            Valider
          </GoldenButton>
        </div>
      )}
    </motion.div>
  );
}

// ── Vue statistiques ─────────────────────────────────

function StatsView({
  character,
  totalPoints,
  remainingDays,
  upgradeCheck,
  entryCount,
}: {
  character: Character;
  totalPoints: number;
  remainingDays: number;
  upgradeCheck: ReturnType<typeof isReadyForSequenceUpgrade>;
  entryCount: number;
}) {
  return (
    <div className="space-y-3">
      {/* Progression circulaire */}
      <div className="flex items-center justify-center py-4">
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle
            cx="70"
            cy="70"
            r="60"
            fill="none"
            stroke="var(--bg-tertiary)"
            strokeWidth="8"
          />
          <circle
            cx="70"
            cy="70"
            r="60"
            fill="none"
            stroke="var(--color-digestion)"
            strokeWidth="8"
            strokeDasharray={2 * Math.PI * 60}
            strokeDashoffset={
              2 * Math.PI * 60 * (1 - character.digestion_progress / 100)
            }
            strokeLinecap="round"
            transform="rotate(-90 70 70)"
            style={{ transition: "stroke-dashoffset 1s ease" }}
          />
          <text
            x="70"
            y="62"
            textAnchor="middle"
            style={{
              fontSize: "22px",
              fill: "var(--text-primary)",
              fontFamily: '"Cinzel Decorative", serif',
            }}
          >
            {character.digestion_progress}%
          </text>
          <text
            x="70"
            y="82"
            textAnchor="middle"
            style={{
              fontSize: "10px",
              fill: "var(--text-muted)",
              fontFamily: '"Spectral", serif',
            }}
          >
            Digestion
          </text>
        </svg>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 text-center">
        <StatBox label="Total Points" value={String(totalPoints)} />
        <StatBox label="Entrées" value={String(entryCount)} />
        <StatBox label="Jours restants" value={`~${remainingDays}`} />
        <StatBox label="Séquence" value={String(character.sequence_level)} />
      </div>

      {/* Readiness check */}
      <div
        className="rounded-lg border p-3"
        style={{
          borderColor: upgradeCheck.ready
            ? "var(--accent-gold)"
            : "var(--border-light)",
          backgroundColor: upgradeCheck.ready
            ? "rgba(201,162,39,0.05)"
            : "var(--bg-secondary)",
        }}
      >
        <h4
          className="mb-2 text-sm font-bold"
          style={{
            color: upgradeCheck.ready
              ? "var(--accent-gold)"
              : "var(--text-secondary)",
          }}
        >
          {upgradeCheck.ready
            ? "✦ Prêt pour la montée en Séquence !"
            : "Conditions de montée"}
        </h4>
        {upgradeCheck.reasons.length > 0 ? (
          <ul
            className="space-y-1 text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            {upgradeCheck.reasons.map((r, i) => (
              <li key={i}>• {r}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs" style={{ color: "var(--accent-gold)" }}>
            Toutes les conditions sont remplies. Consultez votre MJ.
          </p>
        )}
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded border p-2"
      style={{
        borderColor: "var(--border-light)",
        backgroundColor: "var(--bg-secondary)",
      }}
    >
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
        {label}
      </p>
      <p
        className="text-lg font-bold"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--text-primary)",
        }}
      >
        {value}
      </p>
    </div>
  );
}
