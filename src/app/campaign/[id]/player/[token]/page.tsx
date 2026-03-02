"use client";

// ═══════════════════════════════════════════════════════════
// PAGE JOUEUR — Interface du Beyonder
// Fiche de personnage, chat, inventaire, actions.
// ═══════════════════════════════════════════════════════════

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  GearBackground,
  ParchmentCard,
  GoldenButton,
  MysticalDivider,
} from "@/components/ui";
import DiceRoller from "@/components/game/DiceRoller";
import PathwayCodex from "@/components/game/PathwayCodex";
import ActingJournal, {
  type JournalEntry,
} from "@/components/game/ActingJournal";
import LanguageDecoder, {
  type TextDocument,
} from "@/components/game/LanguageDecoder";
import OrganizationTracker, {
  type Organization,
} from "@/components/game/OrganizationTracker";
import PlayerSceneView from "@/components/game/PlayerSceneView";
import InventoryPanel from "@/components/game/InventoryPanel";
import { supabase } from "@/lib/supabase";
import {
  getMentalEffects,
  getMentalCSSFilter,
  getGlitchIntensity,
} from "@/lib/game-logic/mentalHealth";
import { getDisplayedClassName } from "@/lib/game-logic/sequences";
import {
  containsForbiddenWord,
  detectForbiddenWords,
} from "@/lib/game-logic/forbiddenWords";
import type {
  Character,
  Campaign,
  ChatMessage,
  GMWhisper,
  InventoryItem,
  LoreKnowledge,
} from "@/types/game";

/** Onglets du joueur */
type PlayerTab =
  | "character"
  | "inventory"
  | "chat"
  | "lore"
  | "dice"
  | "codex"
  | "journal"
  | "scene"
  | "langues"
  | "orgs";

export default function PlayerPage() {
  const params = useParams();
  const campaignId = params.id as string;
  const playerToken = params.token as string;

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [character, setCharacter] = useState<Character | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [whispers, setWhispers] = useState<GMWhisper[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [lore, setLore] = useState<LoreKnowledge[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [documents, setDocuments] = useState<TextDocument[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [activeTab, setActiveTab] = useState<PlayerTab>("character");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ── Handler pour mise à jour d'inventaire ──────────

  const handleUpdateItem = useCallback(
    async (itemId: string, updates: Partial<InventoryItem>) => {
      setInventory((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, ...updates } : item,
        ),
      );
      await supabase.from("inventory").update(updates).eq("id", itemId);
    },
    [],
  );

  // ── Chargement initial ─────────────────────────────

  useEffect(() => {
    async function loadData() {
      try {
        // Récupérer le personnage via le token
        const { data: charData, error: cErr } = await supabase
          .from("characters")
          .select("*")
          .eq("player_token", playerToken)
          .single();

        if (cErr || !charData) {
          setError("Token invalide. Reconnectez-vous.");
          setLoading(false);
          return;
        }

        const character = charData as Character;
        setCharacter(character);

        // Charger la campagne
        const { data: campData } = await supabase
          .from("campaigns")
          .select("*")
          .eq("id", campaignId)
          .single();

        setCampaign(campData as Campaign);

        // Charger inventaire, lore, chat, whispers en parallèle
        const [invRes, loreRes, chatRes, whisperRes] = await Promise.all([
          supabase
            .from("inventory")
            .select("*")
            .eq("character_id", character.id),
          supabase
            .from("lore_knowledge")
            .select("*")
            .eq("character_id", character.id),
          supabase
            .from("chat_messages")
            .select("*")
            .eq("campaign_id", campaignId)
            .order("created_at", { ascending: false })
            .limit(50),
          supabase
            .from("gm_whispers")
            .select("*")
            .eq("target_character_id", character.id)
            .order("created_at", { ascending: false })
            .limit(20),
        ]);

        setInventory((invRes.data ?? []) as InventoryItem[]);
        setLore((loreRes.data ?? []) as LoreKnowledge[]);
        setMessages(((chatRes.data ?? []) as ChatMessage[]).reverse());
        setWhispers(((whisperRes.data ?? []) as GMWhisper[]).reverse());

        // Journal d'Acting
        const { data: journalData } = await supabase
          .from("acting_journal")
          .select("*")
          .eq("character_id", character.id)
          .order("created_at", { ascending: false });
        setJournalEntries((journalData ?? []) as JournalEntry[]);
      } catch {
        setError("Erreur de chargement.");
      } finally {
        setLoading(false);
      }
    }

    if (campaignId && playerToken) {
      loadData();
    }
  }, [campaignId, playerToken]);

  // ── Realtime ───────────────────────────────────────

  useEffect(() => {
    if (!character) return;

    const channel = supabase
      .channel(`player:${character.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "characters",
          filter: `id=eq.${character.id}`,
        },
        (payload) =>
          setCharacter((prev) =>
            prev ? { ...prev, ...(payload.new as Partial<Character>) } : prev,
          ),
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `campaign_id=eq.${campaignId}`,
        },
        (payload) =>
          setMessages((prev) => [...prev, payload.new as ChatMessage]),
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "gm_whispers",
          filter: `target_character_id=eq.${character.id}`,
        },
        (payload) => {
          setWhispers((prev) => [...prev, payload.new as GMWhisper]);
          // Afficher une notification visuelle pour les murmures
          setActiveWhisper(payload.new as GMWhisper);
          setTimeout(() => setActiveWhisper(null), 6000);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [character, campaignId]);

  const [activeWhisper, setActiveWhisper] = useState<GMWhisper | null>(null);

  // ── Filtres visuels liés à la santé mentale ────────

  const mentalFilter = character
    ? getMentalCSSFilter(character.mental_stability)
    : "";
  const glitchLevel = character
    ? getGlitchIntensity(character.mental_stability)
    : null;
  const mentalEffects = character
    ? getMentalEffects(character.mental_stability)
    : [];

  // Mapper l'intensité du glitch vers un multiplicateur numérique
  const glitchMultiplier =
    glitchLevel === "heavy"
      ? 3
      : glitchLevel === "medium"
        ? 2
        : glitchLevel === "low"
          ? 1
          : 0;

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
            Les Séfirah s&apos;éveillent...
          </p>
        </ParchmentCard>
      </main>
    );
  }

  if (error || !character) {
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
            Connexion Perdue
          </h2>
          <p
            className="text-center"
            style={{
              fontFamily: '"IM Fell English", serif',
              color: "var(--text-secondary)",
            }}
          >
            {error ?? "Le destin ne vous reconnaît pas."}
          </p>
        </ParchmentCard>
      </main>
    );
  }

  return (
    <main
      className="relative min-h-screen"
      style={{ filter: mentalFilter, transition: "filter 2s ease" }}
    >
      <GearBackground />

      {/* Overlay de Whisper */}
      <AnimatePresence>
        {activeWhisper && (
          <WhisperOverlay
            whisper={activeWhisper}
            onDismiss={() => setActiveWhisper(null)}
          />
        )}
      </AnimatePresence>

      {/* Glitch overlay pour faible santé mentale */}
      {glitchMultiplier > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-40"
          style={{
            animation: `sanity-glitch ${2 / glitchMultiplier}s infinite`,
            opacity: glitchMultiplier * 0.3,
            mixBlendMode: "multiply",
            background:
              "repeating-linear-gradient(0deg, rgba(139,0,0,0.1) 0px, transparent 2px, transparent 4px)",
          }}
        />
      )}

      <div className="relative z-10 mx-auto max-w-3xl px-4 py-6">
        {/* En-tête du personnage */}
        <CharacterHeader character={character} campaign={campaign} />

        {/* Navigation */}
        <nav
          className="mb-4 flex gap-1 overflow-x-auto rounded-lg border p-1"
          style={{
            borderColor: "var(--border-light)",
            backgroundColor: "var(--bg-secondary)",
          }}
        >
          {(
            [
              { key: "character", label: "📋 Perso" },
              { key: "inventory", label: "🎒 Inv." },
              { key: "journal", label: "📜 Acting" },
              { key: "dice", label: "🎲 Dés" },
              { key: "chat", label: "💬 Chat" },
              { key: "scene", label: "🖼️ Scène" },
              { key: "langues", label: "📚 Langues" },
              { key: "orgs", label: "🏛️ Orgs" },
              { key: "lore", label: "📖 Savoir" },
              { key: "codex", label: "🔮 Codex" },
            ] as { key: PlayerTab; label: string }[]
          ).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className="flex-1 whitespace-nowrap rounded-md px-3 py-2 text-sm transition-all"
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

        {/* Contenu */}
        {activeTab === "character" && (
          <CharacterSheet character={character} mentalEffects={mentalEffects} />
        )}
        {activeTab === "inventory" && character && (
          <InventoryPanel
            character={character}
            inventory={inventory}
            campaignId={campaignId}
            mode="player"
            onUpdateItem={handleUpdateItem}
          />
        )}
        {activeTab === "journal" && (
          <ActingJournal
            character={character}
            campaignId={campaignId}
            entries={journalEntries}
            mode="player"
            onEntryCreated={(e) => setJournalEntries((prev) => [e, ...prev])}
          />
        )}
        {activeTab === "dice" && <DiceRoller />}
        {activeTab === "chat" && (
          <PlayerChatTab
            messages={messages}
            character={character}
            campaignId={campaignId}
          />
        )}
        {activeTab === "scene" && campaign && (
          <PlayerSceneView
            campaign={campaign}
            character={character}
            sceneUrl={campaign.current_scene_url}
            spiritWorldActive={campaign.spirit_world_active}
          />
        )}
        {activeTab === "langues" && (
          <LanguageDecoder
            character={character}
            knowledgeBase={lore}
            mode="player"
            documents={documents}
          />
        )}
        {activeTab === "orgs" && (
          <OrganizationTracker organizations={organizations} mode="player" />
        )}
        {activeTab === "lore" && <LoreTab knowledge={lore} />}
        {activeTab === "codex" && (
          <PathwayCodex
            visiblePathwayIds={
              character.pathway_id ? [character.pathway_id] : []
            }
            mode="player"
          />
        )}
      </div>
    </main>
  );
}

// ── En-tête joueur ──────────────────────────────────

function CharacterHeader({
  character,
  campaign,
}: {
  character: Character;
  campaign: Campaign | null;
}) {
  const displayClass = getDisplayedClassName(
    character,
    [], // TODO: utiliser les lore_knowledge réelles du personnage
  );

  return (
    <header className="mb-4">
      <ParchmentCard variant="elevated" padding="md">
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-xl font-bold md:text-2xl"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: "var(--accent-gold)",
              }}
            >
              {character.name}
            </h1>
            <p
              className="text-sm"
              style={{
                fontFamily: '"Spectral", serif',
                color: "var(--text-secondary)",
              }}
            >
              {displayClass} — Séquence {character.sequence_level}
            </p>
            {campaign && (
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {campaign.name}
              </p>
            )}
          </div>

          {/* Jauges compactes */}
          <div className="flex gap-3">
            <CompactGauge
              label="PV"
              current={character.hp_current}
              max={character.hp_max}
              color="var(--color-health)"
            />
            <CompactGauge
              label="SP"
              current={character.spirituality_current}
              max={character.spirituality_max}
              color="var(--color-spirituality)"
            />
            <CompactGauge
              label="MN"
              current={character.mental_stability}
              max={100}
              color="var(--color-mental)"
            />
          </div>
        </div>
      </ParchmentCard>
    </header>
  );
}

/** Jauge circulaire compacte */
function CompactGauge({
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
  const percent = max > 0 ? (current / max) * 100 : 0;
  const circumference = 2 * Math.PI * 18;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width="48" height="48" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r="18"
          fill="none"
          stroke="var(--bg-tertiary)"
          strokeWidth="4"
        />
        <circle
          cx="24"
          cy="24"
          r="18"
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 24 24)"
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
        <text
          x="24"
          y="24"
          textAnchor="middle"
          dominantBaseline="central"
          style={{
            fontSize: "10px",
            fill: "var(--text-primary)",
            fontFamily: '"Spectral", serif',
          }}
        >
          {current}
        </text>
      </svg>
      <span className="text-xs" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
    </div>
  );
}

// ── Fiche de personnage ─────────────────────────────

function CharacterSheet({
  character,
  mentalEffects,
}: {
  character: Character;
  mentalEffects: ReturnType<typeof getMentalEffects>;
}) {
  const attrs = character.attributes ?? {
    strength: 10,
    agility: 10,
    constitution: 10,
    intelligence: 10,
    perception: 10,
    charisma: 10,
    spirituality: 10,
    luck: 10,
  };

  return (
    <div className="space-y-4">
      {/* Statistiques principales */}
      <ParchmentCard variant="default" padding="md">
        <h3
          className="mb-3 text-lg"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          Attributs
        </h3>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {[
            { label: "Force", value: attrs.strength },
            { label: "Agilité", value: attrs.agility },
            { label: "Constitution", value: attrs.constitution },
            { label: "Intelligence", value: attrs.intelligence },
            { label: "Perception", value: attrs.perception },
            { label: "Charisme", value: attrs.charisma },
            { label: "Spiritualité", value: attrs.spirituality },
            { label: "Chance", value: attrs.luck },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded border p-2 text-center"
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
          ))}
        </div>
      </ParchmentCard>

      {/* Digestion de Potion */}
      {character.potion_consumed && (
        <ParchmentCard variant="default" padding="md">
          <h3
            className="mb-3 text-lg"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--color-digestion)",
            }}
          >
            Digestion en cours
          </h3>
          <div className="mb-2">
            <div
              className="flex justify-between text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              <span>Progression</span>
              <span>{character.digestion_progress}%</span>
            </div>
            <div
              className="mt-1 h-3 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--bg-tertiary)" }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: "var(--color-digestion)" }}
                initial={{ width: 0 }}
                animate={{ width: `${character.digestion_progress}%` }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
          <p className="text-xs italic" style={{ color: "var(--text-muted)" }}>
            Continuez à incarner votre rôle. Notez vos actes dans le journal.
          </p>
        </ParchmentCard>
      )}

      {/* Effets Mentaux */}
      {mentalEffects.length > 0 && (
        <ParchmentCard variant="burning" padding="md">
          <h3
            className="mb-3 text-lg"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--color-mental)",
            }}
          >
            Afflictions Mentales
          </h3>
          <ul className="space-y-1">
            {mentalEffects.map((effect, i) => (
              <li
                key={i}
                className="text-sm"
                style={{
                  color: "var(--text-secondary)",
                  fontFamily: '"IM Fell English", serif',
                }}
              >
                • {effect.description}
              </li>
            ))}
          </ul>
        </ParchmentCard>
      )}
    </div>
  );
}

// ── Onglet Chat Joueur ──────────────────────────────

function PlayerChatTab({
  messages,
  character,
  campaignId,
}: {
  messages: ChatMessage[];
  character: Character;
  campaignId: string;
}) {
  const [newMessage, setNewMessage] = useState("");
  const [chatType, setChatType] = useState<string>("rp");
  const [forbiddenWarning, setForbiddenWarning] = useState<string | null>(null);

  async function sendMessage() {
    if (!newMessage.trim()) return;

    // Détection des mots interdits
    const hasForbidden = containsForbiddenWord(newMessage);
    const isForbidden = chatType === "rp" && hasForbidden;

    await supabase.from("chat_messages").insert({
      campaign_id: campaignId,
      character_id: character.id,
      author_name:
        chatType === "rp" ? character.name : `[HRP] ${character.name}`,
      message: newMessage.trim(),
      chat_type: chatType,
      is_forbidden_word: isForbidden,
    });

    if (isForbidden) {
      const matches = detectForbiddenWords(newMessage);
      const topMatch = matches[0];
      setForbiddenWarning(
        topMatch?.word.consequence ?? "Quelque chose a entendu...",
      );
      setTimeout(() => setForbiddenWarning(null), 5000);
    }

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
        className="mb-4 h-80 overflow-y-auto rounded border p-3"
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
                    : msg.chat_type === "ooc"
                      ? "var(--text-muted)"
                      : "var(--text-secondary)",
              }}
            >
              {msg.author_name}
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {" "}
              —{" "}
            </span>
            <span
              className="text-sm"
              style={{
                color: "var(--text-primary)",
                fontStyle: msg.chat_type === "rp" ? "italic" : "normal",
              }}
            >
              {msg.message}
            </span>
          </div>
        ))}
      </div>

      {/* Mode de chat */}
      <div className="mb-2 flex gap-2">
        <button
          onClick={() => setChatType("rp")}
          className="rounded px-3 py-1 text-xs"
          style={{
            backgroundColor:
              chatType === "rp" ? "var(--accent-gold)" : "var(--bg-tertiary)",
            color: chatType === "rp" ? "#1a1208" : "var(--text-muted)",
          }}
        >
          In Character
        </button>
        <button
          onClick={() => setChatType("ooc")}
          className="rounded px-3 py-1 text-xs"
          style={{
            backgroundColor:
              chatType === "ooc" ? "var(--accent-gold)" : "var(--bg-tertiary)",
            color: chatType === "ooc" ? "#1a1208" : "var(--text-muted)",
          }}
        >
          Hors RP
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder={
            chatType === "ic"
              ? "Parlez en tant que votre personnage..."
              : "Message hors roleplay..."
          }
          className="flex-1 rounded border px-3 py-2 text-sm"
          style={{
            backgroundColor: "var(--bg-secondary)",
            borderColor: "var(--border-light)",
            color: "var(--text-primary)",
            fontFamily:
              chatType === "ic"
                ? '"IM Fell English", serif'
                : '"Spectral", serif',
          }}
        />
        <GoldenButton variant="primary" size="sm" onClick={sendMessage}>
          Envoyer
        </GoldenButton>
      </div>

      {/* Avertissement mot interdit */}
      <AnimatePresence>
        {forbiddenWarning && (
          <motion.div
            className="mt-2 rounded-lg border p-2"
            style={{
              borderColor: "#8b0000",
              backgroundColor: "rgba(139,0,0,0.1)",
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <p
              className="text-xs italic"
              style={{
                color: "#ef4444",
                fontFamily: '"IM Fell English", serif',
              }}
            >
              ⚠ {forbiddenWarning}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </ParchmentCard>
  );
}

// ── Onglet Savoir / Lore ────────────────────────────

function LoreTab({ knowledge }: { knowledge: LoreKnowledge[] }) {
  const typeLabels: Record<string, string> = {
    pathway_existence: "Voies Connues",
    sequence_name: "Noms de Séquence",
    pathway_characteristic: "Caractéristiques",
    ritual_knowledge: "Connaissances Rituelles",
    organization_info: "Organisations",
    historical_event: "Événements Historiques",
    sealed_artifact: "Artéfacts Scellés",
    god_info: "Les Dieux",
    angel_info: "Anges & Saints",
    other: "Divers",
  };

  const grouped = knowledge.reduce<Record<string, LoreKnowledge[]>>(
    (acc, k) => {
      (acc[k.knowledge_type] ??= []).push(k);
      return acc;
    },
    {},
  );

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([type, items]) => (
        <ParchmentCard key={type} variant="default" padding="md">
          <h3
            className="mb-3 text-lg"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--accent-gold)",
            }}
          >
            {typeLabels[type] ?? type}
          </h3>
          <ul className="space-y-2">
            {items.map((k) => (
              <li
                key={k.id}
                className="rounded border p-2"
                style={{
                  borderColor: "var(--border-light)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                <p
                  className="text-sm font-bold"
                  style={{
                    fontFamily: '"Spectral", serif',
                    color: "var(--text-primary)",
                  }}
                >
                  {k.knowledge_key}
                </p>
                {k.knowledge_value && (
                  <p
                    className="text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {k.knowledge_value}
                  </p>
                )}
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {k.is_verified ? "Vérifié" : "Non vérifié"} — Découvert le{" "}
                  {new Date(k.discovered_at).toLocaleDateString("fr-FR")}
                </p>
              </li>
            ))}
          </ul>
        </ParchmentCard>
      ))}

      {knowledge.length === 0 && (
        <ParchmentCard variant="default" padding="md">
          <p
            className="text-center text-sm italic"
            style={{ color: "var(--text-muted)" }}
          >
            Votre esprit est encore vierge des mystères du monde.
          </p>
        </ParchmentCard>
      )}
    </div>
  );
}

// ── Overlay Whisper (Murmure du MJ) ─────────────────

function WhisperOverlay({
  whisper,
  onDismiss,
}: {
  whisper: GMWhisper;
  onDismiss: () => void;
}) {
  const bgByType: Record<string, string> = {
    whisper: "rgba(139, 109, 63, 0.95)",
    vision: "rgba(45, 27, 105, 0.95)",
    hallucination: "rgba(139, 0, 0, 0.92)",
    god_voice: "rgba(190, 170, 80, 0.95)",
    system_alert: "rgba(0, 0, 0, 0.9)",
  };

  const titleByType: Record<string, string> = {
    whisper: "Murmure Mystérieux",
    vision: "Vision",
    hallucination: "?̷?̶?̸",
    god_voice: "Voix Divine",
    system_alert: "Alerte",
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onDismiss}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(4px)",
        }}
      />

      <motion.div
        className="relative z-10 max-w-md rounded-xl border p-6"
        style={{
          backgroundColor: bgByType[whisper.message_type] ?? bgByType.whisper,
          borderColor: "var(--accent-gold)",
          boxShadow: "0 0 40px rgba(139, 109, 63, 0.5)",
        }}
        initial={{ scale: 0.8, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: -30, opacity: 0 }}
      >
        <h3
          className="mb-4 text-center text-lg"
          style={{
            fontFamily:
              whisper.message_type === "hallucination"
                ? '"MedievalSharp", serif'
                : '"Cinzel Decorative", serif',
            color: "#f0e6d0",
          }}
        >
          {titleByType[whisper.message_type] ?? "Message"}
        </h3>
        <p
          className="text-center"
          style={{
            fontFamily: '"IM Fell English", serif',
            color: "#f0e6d0",
            fontSize: whisper.message_type === "god_voice" ? "1.1em" : "0.95em",
            fontStyle: whisper.message_type === "whisper" ? "italic" : "normal",
          }}
        >
          {whisper.message}
        </p>
        <p
          className="mt-4 text-center text-xs"
          style={{ color: "rgba(240,230,208,0.5)" }}
        >
          Cliquez pour fermer
        </p>
      </motion.div>
    </motion.div>
  );
}
