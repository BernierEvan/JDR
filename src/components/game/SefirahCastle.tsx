"use client";

// ═══════════════════════════════════════════════════════════
// SefirahCastlePanel — Château des Sefirah & Trônes Tarot
// Interface de la dimension personnelle de la Table Ronde.
// ═══════════════════════════════════════════════════════════

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import type {
  SefirahCastle,
  ThroneEntry,
  StoredItem,
  AnonymousMessage,
} from "@/types/game";

/** Cartes de Tarot majeures utilisées pour les trônes */
export const MAJOR_ARCANA: { name: string; title: string; symbol: string }[] = [
  { name: "The Fool", title: "Le Fou", symbol: "0" },
  { name: "The Magician", title: "Le Magicien", symbol: "I" },
  { name: "The High Priestess", title: "La Grande Prêtresse", symbol: "II" },
  { name: "The Empress", title: "L'Impératrice", symbol: "III" },
  { name: "The Emperor", title: "L'Empereur", symbol: "IV" },
  { name: "The Hierophant", title: "Le Hiérophante", symbol: "V" },
  { name: "The Lovers", title: "Les Amoureux", symbol: "VI" },
  { name: "The Chariot", title: "Le Chariot", symbol: "VII" },
  { name: "Strength", title: "La Force", symbol: "VIII" },
  { name: "The Hermit", title: "L'Hermite", symbol: "IX" },
  { name: "Wheel of Fortune", title: "La Roue de Fortune", symbol: "X" },
  { name: "Justice", title: "La Justice", symbol: "XI" },
  { name: "The Hanged Man", title: "Le Pendu", symbol: "XII" },
  { name: "Death", title: "La Mort", symbol: "XIII" },
  { name: "Temperance", title: "La Tempérance", symbol: "XIV" },
  { name: "The Devil", title: "Le Diable", symbol: "XV" },
  { name: "The Tower", title: "La Tour", symbol: "XVI" },
  { name: "The Star", title: "L'Étoile", symbol: "XVII" },
  { name: "The Moon", title: "La Lune", symbol: "XVIII" },
  { name: "The Sun", title: "Le Soleil", symbol: "XIX" },
  { name: "Judgement", title: "Le Jugement", symbol: "XX" },
  { name: "The World", title: "Le Monde", symbol: "XXI" },
];

interface SefirahCastlePanelProps {
  castle: SefirahCastle;
  isGM: boolean;
  currentCharacterId?: string;
  onSendMessage?: (content: string) => void;
  onStoreItem?: (itemName: string, description: string) => void;
}

export default function SefirahCastlePanel({
  castle,
  isGM,
  currentCharacterId,
  onSendMessage,
  onStoreItem,
}: SefirahCastlePanelProps) {
  const [activeView, setActiveView] = useState<
    "thrones" | "vault" | "messages"
  >("thrones");

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <ParchmentCard variant="elevated" padding="md">
        <div className="flex items-center justify-between">
          <div>
            <h2
              className="text-xl font-bold"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: "var(--accent-gold)",
              }}
            >
              Château des Sefirah
            </h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Dilatation temporelle : x{castle.time_dilation_factor} • Occupants
              : {castle.current_occupants.length}
            </p>
          </div>

          {/* Navigation */}
          <div className="flex gap-1">
            {(
              [
                { key: "thrones", label: "Trônes" },
                { key: "vault", label: "Coffre" },
                { key: "messages", label: "Messages" },
              ] as { key: typeof activeView; label: string }[]
            ).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveView(key)}
                className="rounded px-3 py-1.5 text-xs transition-all"
                style={{
                  fontFamily: '"Spectral", serif',
                  backgroundColor:
                    activeView === key
                      ? "var(--accent-gold)"
                      : "var(--bg-tertiary)",
                  color: activeView === key ? "#1a1208" : "var(--text-muted)",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </ParchmentCard>

      {/* Contenu */}
      <AnimatePresence mode="wait">
        {activeView === "thrones" && (
          <motion.div
            key="thrones"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ThronesView thrones={castle.throne_data} isGM={isGM} />
          </motion.div>
        )}
        {activeView === "vault" && (
          <motion.div
            key="vault"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <VaultView
              items={castle.stored_items}
              isGM={isGM}
              onStoreItem={onStoreItem}
            />
          </motion.div>
        )}
        {activeView === "messages" && (
          <motion.div
            key="messages"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <MessagesView
              messages={castle.anonymous_messages}
              currentCharacterId={currentCharacterId}
              onSendMessage={onSendMessage}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Vue des Trônes ──────────────────────────────────────

function ThronesView({
  thrones,
  isGM,
}: {
  thrones: ThroneEntry[];
  isGM: boolean;
}) {
  return (
    <ParchmentCard variant="default" padding="md">
      <h3
        className="mb-4 text-lg"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        Table Ronde des Tarot
      </h3>

      {/* Disposition circulaire des trônes */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {thrones.map((throne, i) => (
          <TarotThrone key={throne.character_id || i} throne={throne} />
        ))}

        {/* Trônes vides */}
        {thrones.length < 22 && thrones.length < 8 && (
          <div
            className="flex h-40 items-center justify-center rounded-lg border-2 border-dashed"
            style={{ borderColor: "var(--border-light)", opacity: 0.4 }}
          >
            <p
              className="text-center text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              Trône
              <br />
              vacant
            </p>
          </div>
        )}
      </div>

      {thrones.length === 0 && (
        <p
          className="text-center text-sm italic"
          style={{ color: "var(--text-muted)" }}
        >
          Aucun Beyonder n&apos;a encore reçu de carte de Tarot.
        </p>
      )}
    </ParchmentCard>
  );
}

/** Carte d'un trône individuel avec visuels Tarot */
function TarotThrone({ throne }: { throne: ThroneEntry }) {
  const arcana = MAJOR_ARCANA.find((a) => a.name === throne.tarot_card);

  return (
    <motion.div
      className="relative flex flex-col items-center overflow-hidden rounded-lg border p-3"
      style={{
        borderColor: throne.is_occupied
          ? "var(--accent-gold)"
          : "var(--border-light)",
        backgroundColor: throne.is_occupied
          ? "rgba(201, 162, 39, 0.05)"
          : "var(--bg-secondary)",
        boxShadow: throne.is_occupied
          ? "0 0 15px rgba(201, 162, 39, 0.2)"
          : "none",
      }}
      whileHover={{ scale: 1.02 }}
    >
      {/* Symbole Tarot */}
      <div
        className="mb-2 flex h-16 w-12 items-center justify-center rounded border"
        style={{
          borderColor: "var(--accent-gold)",
          background:
            "linear-gradient(180deg, rgba(201,162,39,0.1), rgba(139,109,63,0.1))",
        }}
      >
        <span
          className="text-lg font-bold"
          style={{
            fontFamily: '"Cinzel Decorative", serif',
            color: "var(--accent-gold)",
          }}
        >
          {arcana?.symbol ?? "?"}
        </span>
      </div>

      {/* Nom de la carte */}
      <p
        className="text-center text-xs font-bold"
        style={{
          fontFamily: '"Spectral", serif',
          color: "var(--text-primary)",
        }}
      >
        {throne.tarot_title || arcana?.title || "Inconnu"}
      </p>

      {/* Nom du personnage */}
      <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
        {throne.character_name}
      </p>

      {/* Indicateur de présence */}
      {throne.is_occupied && (
        <motion.div
          className="absolute right-1 top-1 h-2 w-2 rounded-full"
          style={{ backgroundColor: "var(--accent-gold)" }}
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}

// ── Vue du Coffre ───────────────────────────────────────

function VaultView({
  items,
  isGM,
  onStoreItem,
}: {
  items: StoredItem[];
  isGM: boolean;
  onStoreItem?: (name: string, desc: string) => void;
}) {
  const [newItemName, setNewItemName] = useState("");
  const [newItemDesc, setNewItemDesc] = useState("");

  function handleStore() {
    if (!newItemName.trim()) return;
    onStoreItem?.(newItemName.trim(), newItemDesc.trim());
    setNewItemName("");
    setNewItemDesc("");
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
        Coffre du Château
      </h3>

      {/* Liste des objets stockés */}
      <div className="mb-4 space-y-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded border p-2"
            style={{
              borderColor: "var(--border-light)",
              backgroundColor: "var(--bg-secondary)",
            }}
          >
            <div>
              <p
                className="text-sm font-bold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color: "var(--text-primary)",
                }}
              >
                {item.item_name}
              </p>
              {item.description && (
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {item.description}
                </p>
              )}
            </div>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {item.stored_by}
            </span>
          </div>
        ))}

        {items.length === 0 && (
          <p
            className="text-center text-sm italic"
            style={{ color: "var(--text-muted)" }}
          >
            Le coffre est vide. Déposez des artéfacts pour les protéger.
          </p>
        )}
      </div>

      {/* Formulaire de dépôt */}
      {(isGM || onStoreItem) && (
        <>
          <MysticalDivider variant="simple" />
          <div className="mt-3 space-y-2">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Nom de l'objet..."
              className="w-full rounded border px-3 py-2 text-sm"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-light)",
                color: "var(--text-primary)",
              }}
            />
            <input
              type="text"
              value={newItemDesc}
              onChange={(e) => setNewItemDesc(e.target.value)}
              placeholder="Description (optionnel)..."
              className="w-full rounded border px-3 py-2 text-sm"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-light)",
                color: "var(--text-primary)",
              }}
            />
            <GoldenButton
              variant="secondary"
              size="sm"
              fullWidth
              onClick={handleStore}
            >
              Déposer dans le Coffre
            </GoldenButton>
          </div>
        </>
      )}
    </ParchmentCard>
  );
}

// ── Vue des Messages Anonymes ───────────────────────────

function MessagesView({
  messages,
  currentCharacterId,
  onSendMessage,
}: {
  messages: AnonymousMessage[];
  currentCharacterId?: string;
  onSendMessage?: (content: string) => void;
}) {
  const [newMessage, setNewMessage] = useState("");

  function handleSend() {
    if (!newMessage.trim()) return;
    onSendMessage?.(newMessage.trim());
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
        Messages Anonymes
      </h3>

      <p className="mb-3 text-xs italic" style={{ color: "var(--text-muted)" }}>
        Les messages déposés ici sont anonymes. Aucun nom n&apos;est révélé.
      </p>

      {/* Liste des messages */}
      <div className="mb-4 max-h-60 space-y-2 overflow-y-auto">
        {messages.map((msg, i) => (
          <div
            key={i}
            className="rounded border p-2"
            style={{
              borderColor: "var(--border-light)",
              backgroundColor: "var(--bg-secondary)",
            }}
          >
            <p
              className="text-sm"
              style={{
                fontFamily: '"IM Fell English", serif',
                color: "var(--text-primary)",
              }}
            >
              &ldquo;{msg.content}&rdquo;
            </p>
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {new Date(msg.sent_at).toLocaleDateString("fr-FR")}
              {currentCharacterId &&
                msg.read_by.includes(currentCharacterId) && <span> · Lu</span>}
            </p>
          </div>
        ))}

        {messages.length === 0 && (
          <p
            className="text-center text-sm italic"
            style={{ color: "var(--text-muted)" }}
          >
            Silence dans le château. Aucun message anonyme.
          </p>
        )}
      </div>

      {/* Envoi de message */}
      {onSendMessage && (
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Écrire un message anonyme..."
            className="flex-1 rounded border px-3 py-2 text-sm"
            style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-light)",
              color: "var(--text-primary)",
              fontFamily: '"IM Fell English", serif',
            }}
          />
          <GoldenButton variant="primary" size="sm" onClick={handleSend}>
            Envoyer
          </GoldenButton>
        </div>
      )}
    </ParchmentCard>
  );
}
