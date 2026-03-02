"use client";

// ═══════════════════════════════════════════════════════════
// SessionChronicle — Chronique de session (MJ)
// Journal de bord du MJ pour documenter la session en cours.
// Notes de scène, événements marquants, rappels, XP tracking.
// Sauvegardé en temps réel dans Supabase.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { supabase } from "@/lib/supabase";

// ── Types ────────────────────────────────────────────

export interface ChronicleEntry {
  id: string;
  campaign_id: string;
  session_number: number;
  entry_type: "scene" | "event" | "note" | "npc" | "clue" | "reward";
  title: string;
  content: string;
  tags: string[];
  is_pinned: boolean;
  created_at: string;
}

interface SessionChronicleProps {
  campaignId: string;
  entries: ChronicleEntry[];
  currentSession: number;
  onEntryCreated?: (entry: ChronicleEntry) => void;
  onEntryDeleted?: (id: string) => void;
  onSessionAdvanced?: (newSessionNumber: number) => void;
}

const ENTRY_TYPES: {
  key: ChronicleEntry["entry_type"];
  label: string;
  icon: string;
  color: string;
}[] = [
  { key: "scene", label: "Scène", icon: "🎭", color: "#c9a227" },
  { key: "event", label: "Événement", icon: "⚡", color: "#ef4444" },
  { key: "note", label: "Note MJ", icon: "📝", color: "#9ca3af" },
  { key: "npc", label: "PNJ", icon: "👤", color: "#818cf8" },
  { key: "clue", label: "Indice", icon: "🔍", color: "#4ade80" },
  { key: "reward", label: "Récompense", icon: "🏆", color: "#fbbf24" },
];

// ── Composant principal ──────────────────────────────

export default function SessionChronicle({
  campaignId,
  entries,
  currentSession,
  onEntryCreated,
  onEntryDeleted,
  onSessionAdvanced,
}: SessionChronicleProps) {
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewSession, setViewSession] = useState(currentSession);

  const sessions = useMemo(() => {
    const set = new Set(entries.map((e) => e.session_number));
    set.add(currentSession);
    return Array.from(set).sort((a, b) => b - a);
  }, [entries, currentSession]);

  const filteredEntries = useMemo(() => {
    return entries
      .filter((e) => e.session_number === viewSession)
      .filter((e) => !filterType || e.entry_type === filterType)
      .filter((e) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        // Pinned first, then by date desc
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      });
  }, [entries, viewSession, filterType, searchQuery]);

  function advanceSession() {
    const next = currentSession + 1;
    onSessionAdvanced?.(next);
    setViewSession(next);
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
          📋 Chronique de Campagne
        </h3>
        <div className="flex items-center gap-2">
          <select
            value={viewSession}
            onChange={(e) => setViewSession(Number(e.target.value))}
            className="rounded border px-2 py-1 text-xs"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
            }}
          >
            {sessions.map((s) => (
              <option key={s} value={s}>
                Session {s} {s === currentSession ? "(en cours)" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Barre d'actions */}
      <div className="mb-3 flex flex-wrap gap-2">
        <GoldenButton
          variant="primary"
          size="sm"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "✕ Fermer" : "+ Nouvelle entrée"}
        </GoldenButton>
        <GoldenButton variant="secondary" size="sm" onClick={advanceSession}>
          Nouvelle Session →
        </GoldenButton>

        {/* Recherche */}
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher..."
          className="rounded border px-2 py-1 text-xs"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
            width: 140,
          }}
        />
      </div>

      {/* Filtres par type */}
      <div className="mb-3 flex flex-wrap gap-1">
        <button
          onClick={() => setFilterType(null)}
          className="rounded px-2 py-0.5 text-xs"
          style={{
            backgroundColor: !filterType
              ? "var(--accent-gold)"
              : "var(--bg-tertiary)",
            color: !filterType ? "#1a1208" : "var(--text-muted)",
          }}
        >
          Tous
        </button>
        {ENTRY_TYPES.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilterType(t.key === filterType ? null : t.key)}
            className="rounded px-2 py-0.5 text-xs"
            style={{
              backgroundColor:
                filterType === t.key ? t.color : "var(--bg-tertiary)",
              color: filterType === t.key ? "#1a1208" : "var(--text-muted)",
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Formulaire de création */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <ChronicleForm
              campaignId={campaignId}
              sessionNumber={currentSession}
              onCreated={(entry) => {
                onEntryCreated?.(entry);
                setShowForm(false);
              }}
            />
            <MysticalDivider variant="simple" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Liste des entrées */}
      <div className="max-h-[500px] space-y-2 overflow-y-auto">
        {filteredEntries.map((entry) => (
          <ChronicleEntryCard
            key={entry.id}
            entry={entry}
            onDelete={() => onEntryDeleted?.(entry.id)}
          />
        ))}

        {filteredEntries.length === 0 && (
          <p
            className="py-8 text-center text-sm italic"
            style={{ color: "var(--text-muted)" }}
          >
            {searchQuery
              ? "Aucune entrée ne correspond à votre recherche."
              : "Cette session n'a pas encore d'entrées. Commencez à documenter !"}
          </p>
        )}
      </div>

      {/* Stats de session */}
      <div
        className="mt-3 flex justify-around rounded border p-2 text-xs"
        style={{
          borderColor: "var(--border-light)",
          backgroundColor: "var(--bg-secondary)",
          color: "var(--text-muted)",
        }}
      >
        {ENTRY_TYPES.map((t) => {
          const count = entries.filter(
            (e) => e.session_number === viewSession && e.entry_type === t.key,
          ).length;
          return (
            <span key={t.key}>
              {t.icon} {count}
            </span>
          );
        })}
      </div>
    </ParchmentCard>
  );
}

// ── Formulaire de création ───────────────────────────

function ChronicleForm({
  campaignId,
  sessionNumber,
  onCreated,
}: {
  campaignId: string;
  sessionNumber: number;
  onCreated: (entry: ChronicleEntry) => void;
}) {
  const [entryType, setEntryType] =
    useState<ChronicleEntry["entry_type"]>("note");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsStr, setTagsStr] = useState("");
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);

    const entry: ChronicleEntry = {
      id: crypto.randomUUID(),
      campaign_id: campaignId,
      session_number: sessionNumber,
      entry_type: entryType,
      title: title.trim(),
      content: content.trim(),
      tags: tagsStr
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      is_pinned: pinned,
      created_at: new Date().toISOString(),
    };

    await supabase.from("session_chronicle").insert({
      id: entry.id,
      campaign_id: entry.campaign_id,
      session_number: entry.session_number,
      entry_type: entry.entry_type,
      title: entry.title,
      content: entry.content,
      tags: entry.tags,
      is_pinned: entry.is_pinned,
      created_at: entry.created_at,
    });

    onCreated(entry);
    setTitle("");
    setContent("");
    setTagsStr("");
    setSubmitting(false);
  }

  return (
    <div
      className="mb-3 space-y-3 rounded-lg border p-3"
      style={{
        borderColor: "var(--border-ornate)",
        backgroundColor: "var(--bg-secondary)",
      }}
    >
      {/* Type */}
      <div className="flex flex-wrap gap-1">
        {ENTRY_TYPES.map((t) => (
          <button
            key={t.key}
            onClick={() => setEntryType(t.key)}
            className="rounded px-2 py-1 text-xs"
            style={{
              backgroundColor:
                entryType === t.key ? t.color : "var(--bg-tertiary)",
              color: entryType === t.key ? "#1a1208" : "var(--text-muted)",
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Titre */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Titre de l'entrée..."
        className="w-full rounded border px-3 py-2 text-sm"
        style={{
          backgroundColor: "var(--bg-tertiary)",
          borderColor: "var(--border-light)",
          color: "var(--text-primary)",
          fontFamily: '"Spectral", serif',
        }}
      />

      {/* Contenu */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Détails, description, notes..."
        rows={4}
        className="w-full rounded border px-3 py-2 text-sm"
        style={{
          backgroundColor: "var(--bg-tertiary)",
          borderColor: "var(--border-light)",
          color: "var(--text-primary)",
          fontFamily: '"IM Fell English", serif',
        }}
      />

      {/* Tags + Pin */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={tagsStr}
          onChange={(e) => setTagsStr(e.target.value)}
          placeholder="Tags (séparés par virgule)"
          className="flex-1 rounded border px-3 py-1 text-xs"
          style={{
            backgroundColor: "var(--bg-tertiary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
          }}
        />
        <label
          className="flex items-center gap-1 text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
          />
          📌 Épingler
        </label>
      </div>

      <GoldenButton
        variant="primary"
        size="sm"
        onClick={submit}
        disabled={submitting || !title.trim()}
      >
        {submitting ? "Enregistrement..." : "Enregistrer"}
      </GoldenButton>
    </div>
  );
}

// ── Carte d'entrée ───────────────────────────────────

function ChronicleEntryCard({
  entry,
  onDelete,
}: {
  entry: ChronicleEntry;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const type =
    ENTRY_TYPES.find((t) => t.key === entry.entry_type) ?? ENTRY_TYPES[2];

  const dateStr = new Date(entry.created_at).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className="rounded-lg border p-2"
      style={{
        borderColor: entry.is_pinned
          ? "var(--accent-gold)"
          : "var(--border-light)",
        backgroundColor: entry.is_pinned
          ? "rgba(201,162,39,0.03)"
          : "var(--bg-secondary)",
        borderLeft: `3px solid ${type.color}`,
      }}
    >
      <div
        className="flex cursor-pointer items-center gap-2"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-sm">{type.icon}</span>
        <span
          className="flex-1 text-sm font-bold"
          style={{
            fontFamily: '"Spectral", serif',
            color: "var(--text-primary)",
          }}
        >
          {entry.is_pinned && "📌 "}
          {entry.title}
        </span>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {dateStr}
        </span>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {expanded ? "▲" : "▼"}
        </span>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p
              className="mt-2 whitespace-pre-wrap text-sm leading-relaxed"
              style={{
                fontFamily: '"IM Fell English", serif',
                color: "var(--text-secondary)",
              }}
            >
              {entry.content}
            </p>

            {entry.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {entry.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="rounded-full px-2 py-0.5 text-[10px]"
                    style={{
                      backgroundColor: "var(--bg-tertiary)",
                      color: "var(--text-muted)",
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-2 flex justify-end">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="text-xs"
                style={{ color: "var(--color-danger)" }}
              >
                Supprimer
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
