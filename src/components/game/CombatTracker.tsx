"use client";

// ═══════════════════════════════════════════════════════════
// CombatTracker — Système de combat avec initiative, rounds,
// log narratif et intégration D20.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import {
  performDiceRoll,
  calculateInitiativeOrder,
  interpretResult,
} from "@/lib/game-logic/combat";
import { supabase } from "@/lib/supabase";
import type {
  Character,
  CombatLogEntry,
  ActionType,
  SequenceLevel,
  DiceResult,
} from "@/types/game";

interface CombatTrackerProps {
  campaignId: string;
  characters: Character[];
  mode: "gm" | "player";
  currentCharacterId?: string;
}

interface CombatParticipant {
  characterId: string;
  characterName: string;
  initiative: number;
  sequenceLevel: SequenceLevel;
  hpCurrent: number;
  hpMax: number;
  isActive: boolean;
  isDefeated: boolean;
}

type CombatPhase = "setup" | "initiative" | "combat" | "end";

const ACTION_LABELS: Record<ActionType, { label: string; icon: string }> = {
  attack: { label: "Attaque", icon: "⚔️" },
  skill: { label: "Compétence", icon: "✨" },
  ritual: { label: "Rituel", icon: "🔮" },
  move: { label: "Déplacement", icon: "🏃" },
  pass: { label: "Passe", icon: "⏭️" },
  defend: { label: "Défense", icon: "🛡️" },
  dodge: { label: "Esquive", icon: "💨" },
};

const DIFFICULTY_PRESETS = [
  { label: "Facile", value: 5 },
  { label: "Moyen", value: 10 },
  { label: "Difficile", value: 15 },
  { label: "Très difficile", value: 18 },
  { label: "Quasi-impossible", value: 22 },
];

export default function CombatTracker({
  campaignId,
  characters,
  mode,
  currentCharacterId,
}: CombatTrackerProps) {
  const [phase, setPhase] = useState<CombatPhase>("setup");
  const [participants, setParticipants] = useState<CombatParticipant[]>([]);
  const [round, setRound] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [combatLog, setCombatLog] = useState<CombatLogEntry[]>([]);
  const [selectedAction, setSelectedAction] = useState<ActionType>("attack");
  const [gmBonus, setGmBonus] = useState(0);
  const [difficulty, setDifficulty] = useState(10);
  const [narration, setNarration] = useState("");
  const [lastRoll, setLastRoll] = useState<DiceResult | null>(null);

  // Sélection des participants (phase setup)
  const [selectedCharIds, setSelectedCharIds] = useState<Set<string>>(
    new Set(),
  );
  const [npcName, setNpcName] = useState("");
  const [npcs, setNpcs] = useState<{ name: string; level: SequenceLevel }[]>(
    [],
  );

  // ── Setup : choix des combattants ──────────────────

  function toggleCharacter(id: string) {
    setSelectedCharIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function addNPC() {
    if (!npcName.trim()) return;
    setNpcs((prev) => [...prev, { name: npcName.trim(), level: 9 }]);
    setNpcName("");
  }

  function removeNPC(idx: number) {
    setNpcs((prev) => prev.filter((_, i) => i !== idx));
  }

  // ── Lancer l'initiative ────────────────────────────

  function rollInitiative() {
    const charParticipants = characters
      .filter((c) => selectedCharIds.has(c.id))
      .map((c) => ({
        characterId: c.id,
        characterName: c.name,
        sequenceLevel: c.sequence_level,
        mentalStability: c.mental_stability,
        gmBonus: 0,
      }));

    const npcParticipants = npcs.map((npc, i) => ({
      characterId: `npc-${i}`,
      characterName: npc.name,
      sequenceLevel: npc.level,
      mentalStability: 100,
      gmBonus: 0,
    }));

    const allParticipants = [...charParticipants, ...npcParticipants];
    const order = calculateInitiativeOrder(allParticipants);

    const mapped: CombatParticipant[] = order.map((entry) => {
      const sourceChar = characters.find((c) => c.id === entry.characterId);
      return {
        characterId: entry.characterId,
        characterName: entry.characterName,
        initiative: entry.initiative,
        sequenceLevel: entry.sequenceLevel,
        hpCurrent: sourceChar?.hp_current ?? 50,
        hpMax: sourceChar?.hp_max ?? 50,
        isActive: true,
        isDefeated: false,
      };
    });

    setParticipants(mapped);
    setPhase("initiative");
  }

  function startCombat() {
    setRound(1);
    setActiveIndex(0);
    setPhase("combat");
  }

  // ── Tour de combat ─────────────────────────────────

  const activeParticipant = participants[activeIndex] ?? null;
  const isMyTurn =
    mode === "player" && activeParticipant?.characterId === currentCharacterId;
  const canAct = mode === "gm" || isMyTurn;

  async function executeAction() {
    if (!activeParticipant) return;

    const sourceChar = characters.find(
      (c) => c.id === activeParticipant.characterId,
    );
    const roll = performDiceRoll(
      gmBonus,
      sourceChar?.mental_stability ?? 100,
      activeParticipant.sequenceLevel,
    );
    const interp = interpretResult(roll, difficulty);

    setLastRoll(roll);

    const logEntry: CombatLogEntry = {
      id: crypto.randomUUID(),
      campaign_id: campaignId,
      round_number: round,
      actor_character_id: activeParticipant.characterId.startsWith("npc-")
        ? null
        : activeParticipant.characterId,
      actor_name: activeParticipant.characterName,
      action_type: selectedAction,
      dice_base: roll.base,
      dice_bonus: roll.bonus,
      dice_total: roll.total,
      is_gm_hidden: false,
      narration:
        narration.trim() ||
        `${activeParticipant.characterName} utilise ${ACTION_LABELS[selectedAction].label}. Résultat : ${interp.label}.`,
      created_at: new Date().toISOString(),
    };

    setCombatLog((prev) => [...prev, logEntry]);

    // Persister dans Supabase
    await supabase.from("combat_log").insert({
      campaign_id: logEntry.campaign_id,
      round_number: logEntry.round_number,
      actor_character_id: logEntry.actor_character_id,
      actor_name: logEntry.actor_name,
      action_type: logEntry.action_type,
      dice_base: logEntry.dice_base,
      dice_bonus: logEntry.dice_bonus,
      dice_total: logEntry.dice_total,
      is_gm_hidden: logEntry.is_gm_hidden,
      narration: logEntry.narration,
    });

    setNarration("");
    setGmBonus(0);
    nextTurn();
  }

  function passTurn() {
    const logEntry: CombatLogEntry = {
      id: crypto.randomUUID(),
      campaign_id: campaignId,
      round_number: round,
      actor_character_id: activeParticipant?.characterId.startsWith("npc-")
        ? null
        : (activeParticipant?.characterId ?? null),
      actor_name: activeParticipant?.characterName ?? "",
      action_type: "pass",
      dice_base: null,
      dice_bonus: 0,
      dice_total: null,
      is_gm_hidden: false,
      narration: `${activeParticipant?.characterName ?? ""} passe son tour.`,
      created_at: new Date().toISOString(),
    };
    setCombatLog((prev) => [...prev, logEntry]);
    nextTurn();
  }

  function nextTurn() {
    setLastRoll(null);
    const nextIdx = activeIndex + 1;
    if (
      nextIdx >= participants.filter((p) => p.isActive && !p.isDefeated).length
    ) {
      // Nouveau round
      setRound((r) => r + 1);
      setActiveIndex(0);
    } else {
      setActiveIndex(nextIdx);
    }
  }

  function endCombat() {
    setPhase("end");
  }

  // ── Rendu ──────────────────────────────────────────

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {phase === "setup" && (
          <motion.div
            key="setup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SetupPhase
              characters={characters}
              selectedCharIds={selectedCharIds}
              toggleCharacter={toggleCharacter}
              npcs={npcs}
              npcName={npcName}
              setNpcName={setNpcName}
              addNPC={addNPC}
              removeNPC={removeNPC}
              onRollInitiative={rollInitiative}
              isGM={mode === "gm"}
            />
          </motion.div>
        )}
        {phase === "initiative" && (
          <motion.div
            key="initiative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <InitiativePhase
              participants={participants}
              onStart={startCombat}
            />
          </motion.div>
        )}
        {phase === "combat" && (
          <motion.div
            key="combat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <CombatPhaseUI
              participants={participants}
              activeIndex={activeIndex}
              round={round}
              combatLog={combatLog}
              selectedAction={selectedAction}
              setSelectedAction={setSelectedAction}
              gmBonus={gmBonus}
              setGmBonus={setGmBonus}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              narration={narration}
              setNarration={setNarration}
              lastRoll={lastRoll}
              canAct={canAct}
              isGM={mode === "gm"}
              onExecute={executeAction}
              onPass={passTurn}
              onEndCombat={endCombat}
            />
          </motion.div>
        )}
        {phase === "end" && (
          <motion.div
            key="end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <EndPhase
              combatLog={combatLog}
              totalRounds={round}
              onReset={() => {
                setPhase("setup");
                setCombatLog([]);
                setRound(1);
                setActiveIndex(0);
                setParticipants([]);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Phase : Setup ────────────────────────────────────────

function SetupPhase({
  characters,
  selectedCharIds,
  toggleCharacter,
  npcs,
  npcName,
  setNpcName,
  addNPC,
  removeNPC,
  onRollInitiative,
  isGM,
}: {
  characters: Character[];
  selectedCharIds: Set<string>;
  toggleCharacter: (id: string) => void;
  npcs: { name: string; level: SequenceLevel }[];
  npcName: string;
  setNpcName: (v: string) => void;
  addNPC: () => void;
  removeNPC: (i: number) => void;
  onRollInitiative: () => void;
  isGM: boolean;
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
        ⚔️ Préparation au Combat
      </h2>

      {/* Sélection des joueurs */}
      <h3
        className="mb-2 text-sm font-bold uppercase"
        style={{ color: "var(--text-secondary)" }}
      >
        Beyonders
      </h3>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {characters.map((char) => (
          <button
            key={char.id}
            onClick={() => toggleCharacter(char.id)}
            className="flex items-center gap-2 rounded border p-2 text-left text-sm transition-all"
            style={{
              borderColor: selectedCharIds.has(char.id)
                ? "var(--accent-gold)"
                : "var(--border-light)",
              backgroundColor: selectedCharIds.has(char.id)
                ? "rgba(201,162,39,0.1)"
                : "var(--bg-secondary)",
              color: "var(--text-primary)",
              opacity: char.is_alive ? 1 : 0.4,
            }}
          >
            <span className="text-lg">
              {selectedCharIds.has(char.id) ? "✅" : "⬜"}
            </span>
            <div>
              <p
                className="font-bold"
                style={{ fontFamily: '"Spectral", serif' }}
              >
                {char.name}
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Séq. {char.sequence_level}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Ajout de PNJ */}
      {isGM && (
        <>
          <MysticalDivider variant="simple" />
          <h3
            className="mb-2 mt-4 text-sm font-bold uppercase"
            style={{ color: "var(--text-secondary)" }}
          >
            PNJ / Ennemis
          </h3>
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={npcName}
              onChange={(e) => setNpcName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addNPC()}
              placeholder="Nom du PNJ..."
              className="flex-1 rounded border px-3 py-2 text-sm"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-light)",
                color: "var(--text-primary)",
              }}
            />
            <GoldenButton variant="secondary" size="sm" onClick={addNPC}>
              +
            </GoldenButton>
          </div>
          {npcs.map((npc, i) => (
            <div
              key={i}
              className="mb-1 flex items-center justify-between rounded p-2 text-sm"
              style={{ backgroundColor: "var(--bg-secondary)" }}
            >
              <span style={{ color: "var(--text-primary)" }}>{npc.name}</span>
              <button
                onClick={() => removeNPC(i)}
                className="text-xs"
                style={{ color: "var(--color-danger)" }}
              >
                ✕
              </button>
            </div>
          ))}
        </>
      )}

      <div className="mt-6">
        <GoldenButton
          variant="primary"
          size="md"
          fullWidth
          onClick={onRollInitiative}
          disabled={selectedCharIds.size + npcs.length < 2}
        >
          Lancer l&apos;Initiative
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Phase : Initiative ───────────────────────────────────

function InitiativePhase({
  participants,
  onStart,
}: {
  participants: CombatParticipant[];
  onStart: () => void;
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
        Ordre d&apos;Initiative
      </h2>

      <div className="space-y-2">
        {participants.map((p, i) => (
          <motion.div
            key={p.characterId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.12 }}
            className="flex items-center justify-between rounded border p-3"
            style={{
              borderColor: "var(--border-light)",
              backgroundColor: "var(--bg-secondary)",
            }}
          >
            <div className="flex items-center gap-3">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold"
                style={{
                  backgroundColor: "var(--accent-gold)",
                  color: "#1a1208",
                }}
              >
                {i + 1}
              </span>
              <div>
                <p
                  className="font-bold"
                  style={{
                    fontFamily: '"Spectral", serif',
                    color: "var(--text-primary)",
                  }}
                >
                  {p.characterName}
                </p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Séq. {p.sequenceLevel}
                </p>
              </div>
            </div>
            <span
              className="text-lg font-bold"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: "var(--accent-gold)",
              }}
            >
              {p.initiative}
            </span>
          </motion.div>
        ))}
      </div>

      <div className="mt-6">
        <GoldenButton variant="primary" size="md" fullWidth onClick={onStart}>
          Commencer le Combat
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Phase : Combat ───────────────────────────────────────

function CombatPhaseUI({
  participants,
  activeIndex,
  round,
  combatLog,
  selectedAction,
  setSelectedAction,
  gmBonus,
  setGmBonus,
  difficulty,
  setDifficulty,
  narration,
  setNarration,
  lastRoll,
  canAct,
  isGM,
  onExecute,
  onPass,
  onEndCombat,
}: {
  participants: CombatParticipant[];
  activeIndex: number;
  round: number;
  combatLog: CombatLogEntry[];
  selectedAction: ActionType;
  setSelectedAction: (a: ActionType) => void;
  gmBonus: number;
  setGmBonus: (n: number) => void;
  difficulty: number;
  setDifficulty: (n: number) => void;
  narration: string;
  setNarration: (s: string) => void;
  lastRoll: DiceResult | null;
  canAct: boolean;
  isGM: boolean;
  onExecute: () => void;
  onPass: () => void;
  onEndCombat: () => void;
}) {
  const active = participants[activeIndex];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Colonne gauche : ordre de tour */}
      <div className="space-y-2">
        <div
          className="flex items-center justify-between rounded-lg border p-2"
          style={{
            borderColor: "var(--border-ornate)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <span
            className="text-xs font-bold uppercase"
            style={{ color: "var(--text-muted)" }}
          >
            Round
          </span>
          <span
            className="text-lg font-bold"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--accent-gold)",
            }}
          >
            {round}
          </span>
        </div>

        {participants.map((p, i) => (
          <div
            key={p.characterId}
            className="flex items-center justify-between rounded border p-2 text-sm transition-all"
            style={{
              borderColor:
                i === activeIndex
                  ? "var(--accent-gold)"
                  : p.isDefeated
                    ? "var(--color-danger)"
                    : "var(--border-light)",
              backgroundColor:
                i === activeIndex
                  ? "rgba(201,162,39,0.1)"
                  : "var(--bg-secondary)",
              opacity: p.isDefeated ? 0.4 : 1,
            }}
          >
            <div className="flex items-center gap-2">
              {i === activeIndex && (
                <span className="animate-pulse text-xs">▶</span>
              )}
              <span
                style={{
                  color: "var(--text-primary)",
                  fontFamily: '"Spectral", serif',
                }}
              >
                {p.characterName}
              </span>
            </div>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {p.hpCurrent}/{p.hpMax} PV
            </span>
          </div>
        ))}

        {isGM && (
          <GoldenButton
            variant="danger"
            size="sm"
            fullWidth
            onClick={onEndCombat}
          >
            Fin du Combat
          </GoldenButton>
        )}
      </div>

      {/* Colonne centrale : actions */}
      <ParchmentCard variant="elevated" padding="md">
        <h3
          className="mb-3 text-center text-lg"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          {active?.characterName ?? "—"}
        </h3>

        {/* Actions */}
        <div className="mb-3 grid grid-cols-4 gap-1">
          {(Object.keys(ACTION_LABELS) as ActionType[]).map((action) => (
            <button
              key={action}
              onClick={() => canAct && setSelectedAction(action)}
              className="flex flex-col items-center rounded border p-1.5 text-center text-xs transition-all"
              style={{
                borderColor:
                  selectedAction === action
                    ? "var(--accent-gold)"
                    : "var(--border-light)",
                backgroundColor:
                  selectedAction === action
                    ? "rgba(201,162,39,0.1)"
                    : "transparent",
                color:
                  selectedAction === action
                    ? "var(--accent-gold)"
                    : "var(--text-muted)",
                opacity: canAct ? 1 : 0.5,
              }}
            >
              <span className="text-base">{ACTION_LABELS[action].icon}</span>
              <span>{ACTION_LABELS[action].label}</span>
            </button>
          ))}
        </div>

        {/* Difficulté */}
        {isGM && (
          <div className="mb-3">
            <label
              className="mb-1 block text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              Difficulté : {difficulty}
            </label>
            <div className="flex flex-wrap gap-1">
              {DIFFICULTY_PRESETS.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setDifficulty(d.value)}
                  className="rounded border px-2 py-0.5 text-xs transition-all"
                  style={{
                    borderColor:
                      difficulty === d.value
                        ? "var(--accent-gold)"
                        : "var(--border-light)",
                    color:
                      difficulty === d.value
                        ? "var(--accent-gold)"
                        : "var(--text-muted)",
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bonus MJ */}
        {isGM && (
          <div className="mb-3 flex items-center gap-2">
            <label className="text-xs" style={{ color: "var(--text-muted)" }}>
              Bonus MJ :
            </label>
            <input
              type="number"
              value={gmBonus}
              onChange={(e) => setGmBonus(Number(e.target.value))}
              className="w-16 rounded border px-2 py-1 text-center text-sm"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-light)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        )}

        {/* Narration */}
        <div className="mb-3">
          <textarea
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            placeholder="Narration de l'action..."
            rows={2}
            className="w-full rounded border px-3 py-2 text-xs"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
              fontFamily: '"IM Fell English", serif',
            }}
          />
        </div>

        {/* Résultat du dernier jet */}
        {lastRoll && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-3 rounded border p-3 text-center"
            style={{
              borderColor: lastRoll.is_critical_success
                ? "var(--accent-gold)"
                : lastRoll.is_critical_fail
                  ? "var(--color-danger)"
                  : "var(--border-ornate)",
              backgroundColor: lastRoll.is_critical_success
                ? "rgba(201,162,39,0.1)"
                : lastRoll.is_critical_fail
                  ? "rgba(220,38,38,0.1)"
                  : "var(--bg-secondary)",
            }}
          >
            <p
              className="text-2xl font-bold"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: lastRoll.is_critical_success
                  ? "var(--accent-gold)"
                  : lastRoll.is_critical_fail
                    ? "var(--color-danger)"
                    : "var(--text-primary)",
              }}
            >
              {lastRoll.total}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              d20({lastRoll.base}) + bonus({lastRoll.bonus})
            </p>
          </motion.div>
        )}

        {/* Boutons d'action */}
        <div className="flex gap-2">
          <GoldenButton
            variant="primary"
            size="md"
            className="flex-1"
            onClick={onExecute}
            disabled={!canAct}
          >
            {ACTION_LABELS[selectedAction].icon} Exécuter
          </GoldenButton>
          <GoldenButton
            variant="ghost"
            size="md"
            onClick={onPass}
            disabled={!canAct}
          >
            Passer
          </GoldenButton>
        </div>
      </ParchmentCard>

      {/* Colonne droite : journal de combat */}
      <div
        className="h-[500px] overflow-y-auto rounded-lg border p-3"
        style={{
          borderColor: "var(--border-light)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        <h4
          className="mb-3 text-xs font-bold uppercase"
          style={{ color: "var(--text-muted)" }}
        >
          Journal de Combat
        </h4>
        {combatLog.length === 0 ? (
          <p className="text-xs italic" style={{ color: "var(--text-muted)" }}>
            Le combat n&apos;a pas encore commencé...
          </p>
        ) : (
          <div className="space-y-2">
            {combatLog.map((entry) => (
              <div
                key={entry.id}
                className="rounded border-l-2 p-2 text-xs"
                style={{
                  borderColor:
                    entry.action_type === "attack"
                      ? "var(--color-danger)"
                      : entry.action_type === "ritual"
                        ? "#a855f7"
                        : "var(--border-light)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {ACTION_LABELS[entry.action_type]?.icon} {entry.actor_name}
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    R{entry.round_number}
                  </span>
                </div>
                {entry.dice_total !== null && (
                  <span
                    className="font-bold"
                    style={{ color: "var(--accent-gold)" }}
                  >
                    {" "}
                    [{entry.dice_total}]
                  </span>
                )}
                {entry.narration && (
                  <p
                    className="mt-1 italic"
                    style={{
                      color: "var(--text-muted)",
                      fontFamily: '"IM Fell English", serif',
                    }}
                  >
                    {entry.narration}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Phase : Fin ──────────────────────────────────────────

function EndPhase({
  combatLog,
  totalRounds,
  onReset,
}: {
  combatLog: CombatLogEntry[];
  totalRounds: number;
  onReset: () => void;
}) {
  const attackCount = combatLog.filter(
    (e) => e.action_type === "attack",
  ).length;
  const ritualCount = combatLog.filter(
    (e) => e.action_type === "ritual",
  ).length;
  const criticals = combatLog.filter((e) => e.dice_base === 20).length;

  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h2
        className="mb-4 text-center text-xl"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        ⚔️ Combat Terminé
      </h2>

      <div
        className="mb-4 grid grid-cols-2 gap-3 text-center text-sm"
        style={{ color: "var(--text-secondary)" }}
      >
        <div
          className="rounded border p-3"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <p
            className="text-2xl font-bold"
            style={{ color: "var(--accent-gold)" }}
          >
            {totalRounds}
          </p>
          <p className="text-xs">Rounds</p>
        </div>
        <div
          className="rounded border p-3"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <p
            className="text-2xl font-bold"
            style={{ color: "var(--accent-gold)" }}
          >
            {combatLog.length}
          </p>
          <p className="text-xs">Actions</p>
        </div>
        <div
          className="rounded border p-3"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <p
            className="text-2xl font-bold"
            style={{ color: "var(--color-danger)" }}
          >
            {attackCount}
          </p>
          <p className="text-xs">Attaques</p>
        </div>
        <div
          className="rounded border p-3"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          <p className="text-2xl font-bold" style={{ color: "#a855f7" }}>
            {criticals}
          </p>
          <p className="text-xs">Critiques</p>
        </div>
      </div>

      <GoldenButton variant="primary" size="md" fullWidth onClick={onReset}>
        Nouveau Combat
      </GoldenButton>
    </ParchmentCard>
  );
}
