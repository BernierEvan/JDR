"use client";

// ═══════════════════════════════════════════════════════════
// PAGE MJ — Dashboard du Maître du Jeu
// Interface complète de contrôle de la campagne.
// ═══════════════════════════════════════════════════════════

import { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  GearBackground,
  ParchmentCard,
  GoldenButton,
  MysticalDivider,
} from "@/components/ui";
import GMCharacterPanel from "@/components/game/GMCharacterPanel";
import CombatTracker from "@/components/game/CombatTracker";
import RitualCircle from "@/components/game/RitualCircle";
import MindMap from "@/components/game/MindMap";
import SealedArtifactPanel from "@/components/game/SealedArtifactPanel";
import SpiritWorldOverlay, {
  type SpiritEntity,
} from "@/components/game/SpiritWorldOverlay";
import StellarMap from "@/components/game/StellarMap";
import MoonCycleControl from "@/components/game/MoonCycleControl";
import AudioAmbiancePanel from "@/components/game/AudioAmbiancePanel";
import SessionChronicle, {
  type ChronicleEntry,
} from "@/components/game/SessionChronicle";
import ActingJournal, {
  type JournalEntry,
} from "@/components/game/ActingJournal";
import LanguageDecoder, {
  type TextDocument,
} from "@/components/game/LanguageDecoder";
import OrganizationTracker, {
  type Organization,
} from "@/components/game/OrganizationTracker";
import { supabase } from "@/lib/supabase";
import { getMoonPhaseName, getMoonPhaseIcon } from "@/lib/game-logic/moonCycle";
import type {
  Campaign,
  Character,
  ChatMessage,
  Ritual,
  MindMapNode,
  MindMapEdge,
  InventoryItem,
  MoonPhase,
} from "@/types/game";

/** Onglets du dashboard MJ */
type GMTab =
  | "overview"
  | "players"
  | "combat"
  | "rituals"
  | "investigation"
  | "artifacts"
  | "stellar"
  | "moon"
  | "audio"
  | "chronicle"
  | "journal"
  | "scene"
  | "chat"
  | "secrets"
  | "langues"
  | "orgs";

export default function GMDashboardPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const campaignId = params.id as string;
  const gmToken = searchParams.get("token") ?? "";

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [rituals, setRituals] = useState<Ritual[]>([]);
  const [mindMapNodes, setMindMapNodes] = useState<MindMapNode[]>([]);
  const [mindMapEdges, setMindMapEdges] = useState<MindMapEdge[]>([]);
  const [artifacts, setArtifacts] = useState<InventoryItem[]>([]);
  const [chronicleEntries, setChronicleEntries] = useState<ChronicleEntry[]>(
    [],
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [documents, setDocuments] = useState<TextDocument[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [currentSession, setCurrentSession] = useState(1);
  const [spiritOverlay, setSpiritOverlay] = useState(false);
  const [activeTab, setActiveTab] = useState<GMTab>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Chargement initial des données ─────────────────

  useEffect(() => {
    async function loadData() {
      try {
        // Vérification du token MJ
        const { data: campaignData, error: cErr } = await supabase
          .from("campaigns")
          .select("*")
          .eq("id", campaignId)
          .eq("gm_token", gmToken)
          .single();

        if (cErr || !campaignData) {
          setError("Token MJ invalide. Accès refusé.");
          setLoading(false);
          return;
        }

        setCampaign(campaignData as Campaign);

        // Chargement des personnages
        const { data: chars } = await supabase
          .from("characters")
          .select("*")
          .eq("campaign_id", campaignId);

        setCharacters((chars ?? []) as Character[]);

        // Chargement des messages récents
        const { data: msgs } = await supabase
          .from("chat_messages")
          .select("*")
          .eq("campaign_id", campaignId)
          .order("created_at", { ascending: false })
          .limit(50);

        setMessages(((msgs ?? []) as ChatMessage[]).reverse());

        // Rituels
        const { data: rits } = await supabase
          .from("rituals")
          .select("*")
          .eq("campaign_id", campaignId);
        setRituals((rits ?? []) as Ritual[]);

        // Mind Map
        const { data: nodes } = await supabase
          .from("mind_map_nodes")
          .select("*")
          .eq("campaign_id", campaignId);
        setMindMapNodes((nodes ?? []) as MindMapNode[]);

        const { data: edges } = await supabase
          .from("mind_map_edges")
          .select("*")
          .eq("campaign_id", campaignId);
        setMindMapEdges((edges ?? []) as MindMapEdge[]);

        // Artefacts Scellés (items de type sealed_artifact)
        const { data: arts } = await supabase
          .from("inventory")
          .select("*")
          .eq("campaign_id", campaignId)
          .eq("item_type", "sealed_artifact");
        setArtifacts((arts ?? []) as InventoryItem[]);

        // Chronique de session
        const { data: chronicle } = await supabase
          .from("session_chronicle")
          .select("*")
          .eq("campaign_id", campaignId)
          .order("created_at", { ascending: false });
        setChronicleEntries((chronicle ?? []) as ChronicleEntry[]);

        // Journal d'Acting (tous les joueurs)
        const { data: journals } = await supabase
          .from("acting_journal")
          .select("*")
          .eq("campaign_id", campaignId)
          .order("created_at", { ascending: false });
        setJournalEntries((journals ?? []) as JournalEntry[]);
      } catch (err) {
        setError("Erreur lors du chargement.");
      } finally {
        setLoading(false);
      }
    }

    if (campaignId && gmToken) {
      loadData();
    }
  }, [campaignId, gmToken]);

  // ── Abonnements Realtime ───────────────────────────

  useEffect(() => {
    if (!campaignId) return;

    const channel = supabase
      .channel(`gm-dashboard:${campaignId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "characters",
          filter: `campaign_id=eq.${campaignId}`,
        },
        (payload) => {
          const updated = payload.new as Character;
          setCharacters((prev) =>
            prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)),
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `campaign_id=eq.${campaignId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as ChatMessage]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [campaignId]);

  // ── Rendu ──────────────────────────────────────────

  if (loading) {
    return (
      <main className="relative flex min-h-screen items-center justify-center">
        <GearBackground />
        <ParchmentCard variant="elevated" padding="lg">
          <p
            className="text-center"
            style={{
              fontFamily: '"IM Fell English", serif',
              color: "var(--text-secondary)",
            }}
          >
            Les engrenages du destin tournent...
          </p>
        </ParchmentCard>
      </main>
    );
  }

  if (error || !campaign) {
    return (
      <main className="relative flex min-h-screen items-center justify-center px-4">
        <GearBackground />
        <ParchmentCard variant="burning" padding="lg">
          <h2
            className="mb-4 text-center text-xl"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--color-danger)",
            }}
          >
            Accès Interdit
          </h2>
          <p
            className="text-center"
            style={{
              fontFamily: '"IM Fell English", serif',
              color: "var(--text-secondary)",
            }}
          >
            {error ?? "Le Brouillard Gris vous repousse."}
          </p>
        </ParchmentCard>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen">
      <GearBackground />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-6">
        {/* En-tête MJ */}
        <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1
              className="text-2xl font-bold md:text-3xl"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: "var(--accent-gold)",
              }}
            >
              {campaign.name}
            </h1>
            <p
              className="text-sm"
              style={{
                fontFamily: '"Spectral", serif',
                color: "var(--text-muted)",
              }}
            >
              Maître du Jeu — {characters.length} joueur
              {characters.length > 1 ? "s" : ""} connecté
              {characters.length > 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Phase de lune */}
            <div
              className="flex items-center gap-2 rounded-lg border px-3 py-2"
              style={{
                borderColor: "var(--border-ornate)",
                backgroundColor: "var(--bg-secondary)",
              }}
            >
              <span className="text-lg">
                {getMoonPhaseIcon(campaign.current_moon_phase)}
              </span>
              <span
                className="text-sm"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-secondary)",
                }}
              >
                {getMoonPhaseName(campaign.current_moon_phase)}
              </span>
            </div>

            {/* Mot de passe actuel */}
            <div
              className="rounded-lg border px-3 py-2"
              style={{
                borderColor: "var(--border-ornate)",
                backgroundColor: "var(--bg-secondary)",
              }}
            >
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                MDP :
              </p>
              <p
                className="text-sm font-bold"
                style={{ fontFamily: "monospace", color: "var(--accent-gold)" }}
              >
                {campaign.password_plain}
              </p>
            </div>
          </div>
        </header>

        {/* Onglets de navigation */}
        <nav
          className="mb-6 flex gap-1 overflow-x-auto rounded-lg border p-1"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          {(
            [
              { key: "overview", label: "⚙ Aperçu" },
              { key: "players", label: "👤 Joueurs" },
              { key: "combat", label: "⚔ Combat" },
              { key: "rituals", label: "🕯 Rituels" },
              { key: "investigation", label: "🔍 Enquête" },
              { key: "artifacts", label: "🔮 Artefacts" },
              { key: "stellar", label: "✦ Étoiles" },
              { key: "moon", label: "🌙 Lune" },
              { key: "audio", label: "🎵 Audio" },
              { key: "chronicle", label: "📋 Chronique" },
              { key: "journal", label: "📜 Acting" },
              { key: "langues", label: "📚 Langues" },
              { key: "orgs", label: "🏛️ Orgs" },
              { key: "scene", label: "🎭 Scène" },
              { key: "chat", label: "💬 Chat" },
              { key: "secrets", label: "🤫 Secrets" },
            ] as { key: GMTab; label: string }[]
          ).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className="whitespace-nowrap rounded-md px-4 py-2 text-sm transition-all"
              style={{
                fontFamily: '"Spectral", serif',
                backgroundColor:
                  activeTab === key ? "var(--accent-gold)" : "transparent",
                color: activeTab === key ? "#1a1208" : "var(--text-secondary)",
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Contenu selon l'onglet actif */}
        {activeTab === "overview" && (
          <OverviewTab campaign={campaign} characters={characters} />
        )}
        {activeTab === "players" && (
          <PlayersTab
            characters={characters}
            campaignId={campaignId}
            onCharacterUpdated={(updated) =>
              setCharacters((prev) =>
                prev.map((c) => (c.id === updated.id ? updated : c)),
              )
            }
          />
        )}
        {activeTab === "chat" && (
          <ChatTab messages={messages} campaignId={campaignId} />
        )}
        {activeTab === "secrets" && (
          <SecretsTab characters={characters} campaignId={campaignId} />
        )}
        {activeTab === "combat" && (
          <CombatTracker
            campaignId={campaignId}
            characters={characters}
            mode="gm"
          />
        )}
        {activeTab === "rituals" && (
          <RitualCircle
            campaignId={campaignId}
            characterId={characters[0]?.id ?? ""}
            rituals={rituals}
            currentMoonPhase={campaign.current_moon_phase}
            mode="gm"
            onRitualCreated={(r) => setRituals((prev) => [...prev, r])}
            onRitualResolved={(id) =>
              setRituals((prev) => prev.filter((x) => x.id !== id))
            }
          />
        )}
        {activeTab === "investigation" && (
          <MindMap
            campaignId={campaignId}
            characterId={characters[0]?.id ?? ""}
            nodes={mindMapNodes}
            edges={mindMapEdges}
            mode="gm"
            onNodeCreated={(n) => setMindMapNodes((prev) => [...prev, n])}
            onEdgeCreated={(e) => setMindMapEdges((prev) => [...prev, e])}
            onNodeDeleted={(id) =>
              setMindMapNodes((prev) => prev.filter((n) => n.id !== id))
            }
          />
        )}
        {activeTab === "artifacts" && (
          <SealedArtifactPanel
            artifacts={artifacts}
            mode="gm"
            campaignId={campaignId}
            onToggleAura={(id, active) =>
              setArtifacts((prev) =>
                prev.map((a) =>
                  a.id === id ? { ...a, aura_active: active } : a,
                ),
              )
            }
            onToggleSeal={(id, sealed) =>
              setArtifacts((prev) =>
                prev.map((a) =>
                  a.id === id ? { ...a, is_properly_sealed: sealed } : a,
                ),
              )
            }
          />
        )}
        {activeTab === "stellar" && (
          <StellarMap characters={characters} campaignName={campaign.name} />
        )}
        {activeTab === "moon" && (
          <MoonCycleControl
            campaignId={campaignId}
            currentPhase={campaign.current_moon_phase}
            onPhaseChanged={(phase) =>
              setCampaign((prev) =>
                prev ? { ...prev, current_moon_phase: phase } : prev,
              )
            }
          />
        )}
        {activeTab === "audio" && <AudioAmbiancePanel isGM />}
        {activeTab === "chronicle" && (
          <SessionChronicle
            campaignId={campaignId}
            entries={chronicleEntries}
            currentSession={currentSession}
            onEntryCreated={(e) => setChronicleEntries((prev) => [e, ...prev])}
            onEntryDeleted={(id) =>
              setChronicleEntries((prev) => prev.filter((e) => e.id !== id))
            }
            onSessionAdvanced={(n) => setCurrentSession(n)}
          />
        )}
        {activeTab === "journal" && characters.length > 0 && (
          <div className="space-y-4">
            {characters.map((char) => (
              <ActingJournal
                key={char.id}
                character={char}
                campaignId={campaignId}
                entries={journalEntries.filter(
                  (e) => e.character_id === char.id,
                )}
                mode="gm"
                onPointsAwarded={async (entryId, points, exceptional) => {
                  await supabase
                    .from("acting_journal")
                    .update({
                      acting_points: points,
                      is_exceptional: exceptional,
                    })
                    .eq("id", entryId);
                  setJournalEntries((prev) =>
                    prev.map((e) =>
                      e.id === entryId
                        ? {
                            ...e,
                            acting_points: points,
                            is_exceptional: exceptional,
                          }
                        : e,
                    ),
                  );
                }}
              />
            ))}
          </div>
        )}
        {activeTab === "scene" && (
          <SceneTab
            campaign={campaign}
            campaignId={campaignId}
            onToggleSpiritOverlay={() => setSpiritOverlay((v) => !v)}
            spiritOverlayActive={spiritOverlay}
          />
        )}
        {activeTab === "langues" && characters.length > 0 && (
          <LanguageDecoder
            character={characters[0]}
            knowledgeBase={[]}
            mode="gm"
            documents={documents}
            onDocumentCreated={(doc) => setDocuments((prev) => [...prev, doc])}
            onDocumentDeleted={(id) =>
              setDocuments((prev) => prev.filter((d) => d.id !== id))
            }
          />
        )}
        {activeTab === "orgs" && (
          <OrganizationTracker
            organizations={organizations}
            mode="gm"
            onOrganizationCreated={(org) =>
              setOrganizations((prev) => [...prev, org])
            }
            onOrganizationUpdated={(org) =>
              setOrganizations((prev) =>
                prev.map((o) => (o.id === org.id ? org : o)),
              )
            }
            onOrganizationDeleted={(id) =>
              setOrganizations((prev) => prev.filter((o) => o.id !== id))
            }
          />
        )}
      </div>

      {/* Spirit World Overlay — flottant par-dessus tout */}
      {spiritOverlay && campaign.spirit_world_active && (
        <SpiritWorldOverlay
          active
          moonPhase={campaign.current_moon_phase}
          mentalStability={80}
          sequenceLevel={5}
          onClose={() => setSpiritOverlay(false)}
          entities={[]}
        />
      )}
    </main>
  );
}

// ── Onglet Vue d'ensemble ────────────────────────────

function OverviewTab({
  campaign,
  characters,
}: {
  campaign: Campaign;
  characters: Character[];
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* Radar de surveillance — résumé de tous les joueurs */}
      <ParchmentCard
        variant="default"
        padding="md"
        className="md:col-span-2 lg:col-span-3"
      >
        <h3
          className="mb-4 text-lg"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          Radar de Surveillance
        </h3>
        {characters.length === 0 ? (
          <p className="text-sm italic" style={{ color: "var(--text-muted)" }}>
            Aucun joueur n&apos;a encore rejoint la table. Communiquez le mot de
            passe.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {characters.map((char) => (
              <PlayerRadarCard key={char.id} character={char} />
            ))}
          </div>
        )}
      </ParchmentCard>
    </div>
  );
}

/** Carte radar d'un joueur — affiche HP, Stabilité Mentale, Digestion */
function PlayerRadarCard({ character }: { character: Character }) {
  const hpPercent =
    character.hp_max > 0 ? (character.hp_current / character.hp_max) * 100 : 0;

  return (
    <div
      className="rounded-lg border p-3"
      style={{
        borderColor: character.is_alive
          ? "var(--border-light)"
          : "var(--color-danger)",
        backgroundColor: "var(--bg-secondary)",
        opacity: character.is_alive ? 1 : 0.5,
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <h4
          className="text-sm font-bold"
          style={{
            fontFamily: '"Spectral", serif',
            color: "var(--text-primary)",
          }}
        >
          {character.name}
        </h4>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          Séq. {character.sequence_level}
        </span>
      </div>

      {/* Barre HP */}
      <StatBar
        label="PV"
        current={character.hp_current}
        max={character.hp_max}
        color="var(--color-health)"
      />
      {/* Barre Spiritualité */}
      <StatBar
        label="Spiritu."
        current={character.spirituality_current}
        max={character.spirituality_max}
        color="var(--color-spirituality)"
      />
      {/* Jauge Stabilité Mentale */}
      <StatBar
        label="Mental"
        current={character.mental_stability}
        max={100}
        color="var(--color-mental)"
      />
      {/* Corruption */}
      {character.corruption > 0 && (
        <StatBar
          label="Corrupt."
          current={character.corruption}
          max={100}
          color="var(--color-corruption)"
        />
      )}
      {/* Digestion */}
      {character.potion_consumed && (
        <StatBar
          label="Digest."
          current={character.digestion_progress}
          max={100}
          color="var(--color-digestion)"
        />
      )}
    </div>
  );
}

/** Barre de statistique générique */
function StatBar({
  label,
  current,
  max,
  color,
}: {
  label: string;
  current: number;
  max: number;
  color: string;
}) {
  const percent = max > 0 ? Math.min(100, (current / max) * 100) : 0;

  return (
    <div className="mb-1.5">
      <div
        className="mb-0.5 flex justify-between text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        <span>{label}</span>
        <span>
          {current}/{max}
        </span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: "var(--bg-tertiary)" }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

// ── Onglet Joueurs ──────────────────────────────────

function PlayersTab({
  characters,
  campaignId,
  onCharacterUpdated,
}: {
  characters: Character[];
  campaignId: string;
  onCharacterUpdated: (c: Character) => void;
}) {
  const [editingCharId, setEditingCharId] = useState<string | null>(null);
  const editingChar = characters.find((c) => c.id === editingCharId) ?? null;

  return (
    <div className="space-y-4">
      {characters.map((char) => (
        <ParchmentCard key={char.id} variant="default" padding="md">
          <div className="flex items-center justify-between">
            <div>
              <h3
                className="text-lg font-bold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--accent-gold)",
                }}
              >
                {char.name}
              </h3>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                {char.class_name ?? "Citoyen Ordinaire"} — Séquence{" "}
                {char.sequence_level}
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {char.physical_state} •{" "}
                {char.is_alive
                  ? "Vivant"
                  : char.is_evil_spirit
                    ? "Evil Spirit"
                    : "Décédé"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="text-right text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                <p>
                  PV: {char.hp_current}/{char.hp_max}
                </p>
                <p>Mental: {char.mental_stability}%</p>
                <p>Corruption: {char.corruption}%</p>
              </div>
              <GoldenButton
                variant="secondary"
                size="sm"
                onClick={() => setEditingCharId(char.id)}
              >
                Modifier
              </GoldenButton>
            </div>
          </div>
        </ParchmentCard>
      ))}
      {characters.length === 0 && (
        <p
          className="text-center text-sm italic"
          style={{ color: "var(--text-muted)" }}
        >
          Aucun Beyonder n&apos;a encore franchi le seuil.
        </p>
      )}

      {/* Modal de modification de personnage */}
      {editingChar && (
        <GMCharacterPanel
          character={editingChar}
          campaignId={campaignId}
          onClose={() => setEditingCharId(null)}
          onUpdated={(updated) => {
            onCharacterUpdated(updated);
            setEditingCharId(null);
          }}
        />
      )}
    </div>
  );
}

// ── Onglet Chat ─────────────────────────────────────

function ChatTab({
  messages,
  campaignId,
}: {
  messages: ChatMessage[];
  campaignId: string;
}) {
  const [newMessage, setNewMessage] = useState("");

  async function sendMessage() {
    if (!newMessage.trim()) return;

    await supabase.from("chat_messages").insert({
      campaign_id: campaignId,
      author_name: "Maître du Jeu",
      message: newMessage.trim(),
      chat_type: "system",
    });

    setNewMessage("");
  }

  return (
    <ParchmentCard variant="default" padding="md">
      <h3
        className="mb-4 text-lg"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Journal de la Table
      </h3>

      {/* Messages */}
      <div
        className="mb-4 h-96 overflow-y-auto rounded border p-3"
        style={{
          borderColor: "var(--border-light)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        {messages.map((msg) => (
          <div key={msg.id} className="mb-2">
            <span
              className="text-xs font-bold"
              style={{
                color:
                  msg.chat_type === "system"
                    ? "var(--accent-gold)"
                    : "var(--text-secondary)",
              }}
            >
              {msg.author_name}
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {" "}
              —{" "}
            </span>
            <span className="text-sm" style={{ color: "var(--text-primary)" }}>
              {msg.message}
            </span>
          </div>
        ))}
      </div>

      {/* Envoi */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Parole du Maître du Jeu..."
          className="flex-1 rounded border px-3 py-2 text-sm"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
            fontFamily: '"IM Fell English", serif',
          }}
        />
        <GoldenButton variant="primary" size="sm" onClick={sendMessage}>
          Envoyer
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Onglet Secrets ──────────────────────────────────

function SecretsTab({
  characters,
  campaignId,
}: {
  characters: Character[];
  campaignId: string;
}) {
  const [targetId, setTargetId] = useState("");
  const [secretMessage, setSecretMessage] = useState("");
  const [messageType, setMessageType] = useState<string>("whisper");

  async function sendSecret() {
    if (!secretMessage.trim() || !targetId) return;

    await supabase.from("gm_whispers").insert({
      campaign_id: campaignId,
      target_character_id: targetId || null,
      message: secretMessage.trim(),
      message_type: messageType,
    });

    setSecretMessage("");
  }

  return (
    <ParchmentCard variant="default" padding="md">
      <h3
        className="mb-4 text-lg"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Murmures & Visions
      </h3>

      <div className="space-y-4">
        {/* Cible */}
        <div>
          <label
            className="mb-1 block text-sm"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-secondary)",
            }}
          >
            Destinataire
          </label>
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
            }}
          >
            <option value="">— Sélectionner un joueur —</option>
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Type de message */}
        <div>
          <label
            className="mb-1 block text-sm"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-secondary)",
            }}
          >
            Type
          </label>
          <select
            value={messageType}
            onChange={(e) => setMessageType(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
            }}
          >
            <option value="whisper">Murmure (Whisper)</option>
            <option value="vision">Vision</option>
            <option value="hallucination">Hallucination</option>
            <option value="god_voice">Voix divine</option>
            <option value="system_alert">Alerte système</option>
          </select>
        </div>

        {/* Message */}
        <div>
          <label
            className="mb-1 block text-sm"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-secondary)",
            }}
          >
            Message
          </label>
          <textarea
            value={secretMessage}
            onChange={(e) => setSecretMessage(e.target.value)}
            placeholder="Ce que seul le destinataire percevra..."
            rows={4}
            className="w-full rounded border px-3 py-2 text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
              fontFamily: '"IM Fell English", serif',
            }}
          />
        </div>

        <GoldenButton
          variant="primary"
          size="md"
          fullWidth
          onClick={sendSecret}
        >
          Envoyer le Murmure
        </GoldenButton>
      </div>
    </ParchmentCard>
  );
}

// ── Onglet Scène ────────────────────────────────────

function SceneTab({
  campaign,
  campaignId,
  onToggleSpiritOverlay,
  spiritOverlayActive,
}: {
  campaign: Campaign;
  campaignId: string;
  onToggleSpiritOverlay: () => void;
  spiritOverlayActive: boolean;
}) {
  const [sceneUrl, setSceneUrl] = useState(campaign.current_scene_url ?? "");

  async function updateScene() {
    await supabase
      .from("campaigns")
      .update({ current_scene_url: sceneUrl || null })
      .eq("id", campaignId);
  }

  async function toggleSpiritWorld() {
    await supabase
      .from("campaigns")
      .update({ spirit_world_active: !campaign.spirit_world_active })
      .eq("id", campaignId);
  }

  return (
    <div className="space-y-4">
      <ParchmentCard variant="default" padding="md">
        <h3
          className="mb-4 text-lg"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          Contrôle de Scène
        </h3>

        <div className="space-y-4">
          {/* URL de la scène */}
          <div>
            <label
              className="mb-1 block text-sm"
              style={{
                fontFamily: '"Spectral", serif',
                color: "var(--text-secondary)",
              }}
            >
              Image de la scène (URL)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={sceneUrl}
                onChange={(e) => setSceneUrl(e.target.value)}
                placeholder="https://exemple.com/scene.jpg"
                className="flex-1 rounded border px-3 py-2 text-sm"
                style={{
                  backgroundColor: "var(--bg-secondary)",
                  borderColor: "var(--border-light)",
                  color: "var(--text-primary)",
                }}
              />
              <GoldenButton variant="primary" size="sm" onClick={updateScene}>
                Appliquer
              </GoldenButton>
            </div>
          </div>

          {/* Prévisualisation */}
          {sceneUrl && (
            <div
              className="overflow-hidden rounded-lg border"
              style={{ borderColor: "var(--border-light)" }}
            >
              <img
                src={sceneUrl}
                alt="Scène actuelle"
                className="max-h-64 w-full object-cover"
              />
            </div>
          )}

          <MysticalDivider variant="simple" />

          {/* Spirit World Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p
                className="text-sm font-bold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-primary)",
                }}
              >
                Spirit World
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Activer le calque du monde spirituel pour les joueurs qualifiés.
              </p>
            </div>
            <div className="flex gap-2">
              <GoldenButton
                variant={campaign.spirit_world_active ? "danger" : "secondary"}
                size="sm"
                onClick={toggleSpiritWorld}
              >
                {campaign.spirit_world_active ? "Actif ✦" : "Désactivé"}
              </GoldenButton>
              {campaign.spirit_world_active && (
                <GoldenButton
                  variant={spiritOverlayActive ? "danger" : "primary"}
                  size="sm"
                  onClick={onToggleSpiritOverlay}
                >
                  {spiritOverlayActive ? "Fermer Overlay" : "Voir Overlay"}
                </GoldenButton>
              )}
            </div>
          </div>
        </div>
      </ParchmentCard>
    </div>
  );
}
