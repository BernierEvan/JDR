"use client";

// ═══════════════════════════════════════════════════════════
// LANGUAGE DECODER — Beyonder's Path
// Interface de lecture/déchiffrement de textes en langues
// anciennes. Hermes, Ancient Hermes, Jotun, Elfique, Dragon, Abyss.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Character, BookLanguage, LoreKnowledge } from "@/types/game";
import {
  LANGUAGES,
  canReadLanguage,
  applyComprehensionFilter,
  getReadingMentalRisk,
  getReadableLanguages,
} from "@/lib/game-logic/languages";

// ── Types ────────────────────────────────────────────────

export interface TextDocument {
  id: string;
  title: string;
  language: BookLanguage;
  content: string;
  author?: string;
  notes?: string;
}

type DecoderMode = "gm" | "player";

interface LanguageDecoderProps {
  character: Character;
  knowledgeBase: LoreKnowledge[];
  mode: DecoderMode;
  documents: TextDocument[];
  onDocumentCreated?: (doc: TextDocument) => void;
  onDocumentDeleted?: (id: string) => void;
}

// ── Framer-safe Omit (React 19 conflict) ─────────────────
type MotionDivProps = Omit<
  React.ComponentPropsWithoutRef<typeof motion.div>,
  "onAnimationStart" | "onDragStart" | "onDragEnd" | "onDrag"
>;

// ── Helpers ──────────────────────────────────────────────

const LANG_ICONS: Record<BookLanguage, string> = {
  modern: "📜",
  hermes: "Ω",
  ancient_hermes: "𐌀",
  jotun: "ᚠ",
  elvish: "᚛",
  dragon: "龍",
  abyss: "⸸",
};

const LANG_COLORS: Record<BookLanguage, string> = {
  modern: "#b0a080",
  hermes: "#daa520",
  ancient_hermes: "#c0a0ff",
  jotun: "#6090c0",
  elvish: "#60c080",
  dragon: "#ff6040",
  abyss: "#a020f0",
};

function generateId(): string {
  return `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ── Composant principal ──────────────────────────────────

export default function LanguageDecoder({
  character,
  knowledgeBase,
  mode,
  documents,
  onDocumentCreated,
  onDocumentDeleted,
}: LanguageDecoderProps) {
  const [selectedDoc, setSelectedDoc] = useState<TextDocument | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newLang, setNewLang] = useState<BookLanguage>("hermes");
  const [newContent, setNewContent] = useState("");
  const [newAuthor, setNewAuthor] = useState("");

  // ── Langues lisibles par le joueur ──
  const readableLanguages = useMemo(
    () =>
      getReadableLanguages(
        character.sequence_level,
        character.pathway_id,
        knowledgeBase,
      ),
    [character.sequence_level, character.pathway_id, knowledgeBase],
  );

  // ── Lecture d'un document ──
  const getDecodedText = useCallback(
    (doc: TextDocument) => {
      if (mode === "gm")
        return { text: doc.content, comprehension: 100, risk: 0, reason: "MJ" };

      const check = canReadLanguage(
        doc.language,
        character.sequence_level,
        character.pathway_id,
        knowledgeBase,
      );

      const decoded = applyComprehensionFilter(
        doc.content,
        check.comprehension,
      );
      const risk = getReadingMentalRisk(doc.language, check.comprehension);

      return {
        text: decoded,
        comprehension: check.comprehension,
        risk,
        reason: check.reason,
      };
    },
    [mode, character.sequence_level, character.pathway_id, knowledgeBase],
  );

  // ── Créer un document (GM) ──
  const handleCreate = () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    const doc: TextDocument = {
      id: generateId(),
      title: newTitle.trim(),
      language: newLang,
      content: newContent.trim(),
      author: newAuthor.trim() || undefined,
    };
    onDocumentCreated?.(doc);
    setNewTitle("");
    setNewContent("");
    setNewAuthor("");
    setShowCreateForm(false);
  };

  return (
    <div
      style={{
        display: "flex",
        gap: "16px",
        height: "100%",
        minHeight: "500px",
      }}
    >
      {/* ── Barre latérale : liste de documents ── */}
      <div
        style={{
          width: "260px",
          flexShrink: 0,
          background: "rgba(30, 20, 10, 0.6)",
          borderRadius: "8px",
          border: "1px solid rgba(218, 165, 32, 0.3)",
          padding: "12px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <h3
          style={{
            fontFamily: "'Cinzel Decorative', serif",
            color: "#daa520",
            fontSize: "14px",
            margin: 0,
          }}
        >
          📚 Bibliothèque
        </h3>

        {/* Langues connues */}
        <div
          style={{
            padding: "8px",
            background: "rgba(218, 165, 32, 0.08)",
            borderRadius: "6px",
            fontSize: "11px",
            color: "#b0a080",
          }}
        >
          <strong>Langues lisibles :</strong>
          {readableLanguages.length === 0 && <span> Aucune</span>}
          {readableLanguages.map((r) => (
            <div
              key={r.language.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "4px",
              }}
            >
              <span>
                {LANG_ICONS[r.language.id]} {r.language.name}
              </span>
              <span style={{ color: LANG_COLORS[r.language.id] }}>
                {r.comprehension}%
              </span>
            </div>
          ))}
        </div>

        {/* Liste de documents */}
        {documents.map((doc) => {
          const isActive = selectedDoc?.id === doc.id;
          return (
            <button
              key={doc.id}
              onClick={() => setSelectedDoc(doc)}
              style={{
                background: isActive
                  ? "rgba(218, 165, 32, 0.2)"
                  : "rgba(218, 165, 32, 0.05)",
                border: isActive
                  ? "1px solid rgba(218, 165, 32, 0.5)"
                  : "1px solid rgba(218, 165, 32, 0.15)",
                borderRadius: "6px",
                padding: "8px 10px",
                cursor: "pointer",
                textAlign: "left",
                color: "#e0d0b0",
                fontSize: "12px",
                transition: "all 0.2s",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "6px" }}
              >
                <span style={{ fontSize: "16px" }}>
                  {LANG_ICONS[doc.language]}
                </span>
                <span style={{ fontWeight: 600 }}>{doc.title}</span>
              </div>
              <div
                style={{
                  fontSize: "10px",
                  color: LANG_COLORS[doc.language],
                  marginTop: "3px",
                }}
              >
                {LANGUAGES.find((l) => l.id === doc.language)?.displayName ??
                  doc.language}
              </div>
            </button>
          );
        })}

        {documents.length === 0 && (
          <div
            style={{
              color: "#706050",
              fontSize: "12px",
              textAlign: "center",
              padding: "20px",
            }}
          >
            Aucun document dans la bibliothèque.
          </div>
        )}

        {/* Bouton créer (GM) */}
        {mode === "gm" && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            style={{
              marginTop: "auto",
              background: "rgba(218, 165, 32, 0.15)",
              border: "1px solid rgba(218, 165, 32, 0.4)",
              borderRadius: "6px",
              padding: "8px",
              color: "#daa520",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            + Nouveau Document
          </button>
        )}
      </div>

      {/* ── Zone principale ── */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <AnimatePresence mode="wait">
          {showCreateForm && mode === "gm" ? (
            <motion.div
              key="create-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                background: "rgba(30, 20, 10, 0.6)",
                borderRadius: "8px",
                border: "1px solid rgba(218, 165, 32, 0.3)",
                padding: "16px",
                flex: 1,
              }}
            >
              <h3
                style={{
                  fontFamily: "'Cinzel Decorative', serif",
                  color: "#daa520",
                  fontSize: "14px",
                  margin: "0 0 12px",
                }}
              >
                Créer un Document
              </h3>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Titre du document..."
                  style={{
                    background: "rgba(0,0,0,0.3)",
                    border: "1px solid rgba(218, 165, 32, 0.3)",
                    borderRadius: "4px",
                    padding: "8px 10px",
                    color: "#e0d0b0",
                    fontSize: "13px",
                    outline: "none",
                  }}
                />

                <div style={{ display: "flex", gap: "10px" }}>
                  <select
                    value={newLang}
                    onChange={(e) => setNewLang(e.target.value as BookLanguage)}
                    style={{
                      flex: 1,
                      background: "rgba(0,0,0,0.3)",
                      border: "1px solid rgba(218, 165, 32, 0.3)",
                      borderRadius: "4px",
                      padding: "8px 10px",
                      color: "#e0d0b0",
                      fontSize: "13px",
                      outline: "none",
                    }}
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.id} value={l.id}>
                        {LANG_ICONS[l.id]} {l.displayName}
                      </option>
                    ))}
                  </select>

                  <input
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Auteur (optionnel)"
                    style={{
                      flex: 1,
                      background: "rgba(0,0,0,0.3)",
                      border: "1px solid rgba(218, 165, 32, 0.3)",
                      borderRadius: "4px",
                      padding: "8px 10px",
                      color: "#e0d0b0",
                      fontSize: "13px",
                      outline: "none",
                    }}
                  />
                </div>

                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Contenu du document (texte en clair, le MJ écrit toujours en clair)..."
                  rows={10}
                  style={{
                    background: "rgba(0,0,0,0.3)",
                    border: "1px solid rgba(218, 165, 32, 0.3)",
                    borderRadius: "4px",
                    padding: "10px",
                    color: "#e0d0b0",
                    fontSize: "13px",
                    outline: "none",
                    resize: "vertical",
                    fontFamily: "'IM Fell English', serif",
                    lineHeight: 1.6,
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    onClick={() => setShowCreateForm(false)}
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      borderRadius: "4px",
                      padding: "8px 14px",
                      color: "#b0a080",
                      cursor: "pointer",
                      fontSize: "12px",
                    }}
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleCreate}
                    disabled={!newTitle.trim() || !newContent.trim()}
                    style={{
                      background: "rgba(218, 165, 32, 0.2)",
                      border: "1px solid rgba(218, 165, 32, 0.5)",
                      borderRadius: "4px",
                      padding: "8px 14px",
                      color: "#daa520",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: 600,
                      opacity: !newTitle.trim() || !newContent.trim() ? 0.4 : 1,
                    }}
                  >
                    Créer
                  </button>
                </div>
              </div>
            </motion.div>
          ) : selectedDoc ? (
            <motion.div
              key={`doc-${selectedDoc.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                background: "rgba(30, 20, 10, 0.6)",
                borderRadius: "8px",
                border: "1px solid rgba(218, 165, 32, 0.3)",
                padding: "20px",
                flex: 1,
                overflowY: "auto",
              }}
            >
              {(() => {
                const decoded = getDecodedText(selectedDoc);
                const langInfo = LANGUAGES.find(
                  (l) => l.id === selectedDoc.language,
                );

                return (
                  <>
                    {/* En-tête */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "16px",
                      }}
                    >
                      <div>
                        <h2
                          style={{
                            fontFamily: "'Cinzel Decorative', serif",
                            color: "#daa520",
                            fontSize: "18px",
                            margin: 0,
                          }}
                        >
                          {LANG_ICONS[selectedDoc.language]} {selectedDoc.title}
                        </h2>
                        {selectedDoc.author && (
                          <div
                            style={{
                              color: "#907050",
                              fontSize: "12px",
                              marginTop: "4px",
                            }}
                          >
                            par {selectedDoc.author}
                          </div>
                        )}
                        <div
                          style={{
                            color: LANG_COLORS[selectedDoc.language],
                            fontSize: "11px",
                            marginTop: "4px",
                          }}
                        >
                          {langInfo?.displayName} — Difficulté{" "}
                          {langInfo?.difficulty}/10
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          gap: "6px",
                          alignItems: "center",
                        }}
                      >
                        {/* Jauge de compréhension */}
                        <div
                          style={{
                            textAlign: "right",
                            fontSize: "11px",
                            color: "#b0a080",
                          }}
                        >
                          <div>
                            Compréhension :{" "}
                            <span
                              style={{
                                color:
                                  decoded.comprehension >= 80
                                    ? "#60c060"
                                    : decoded.comprehension >= 40
                                      ? "#c0a020"
                                      : "#c04040",
                                fontWeight: 600,
                              }}
                            >
                              {decoded.comprehension}%
                            </span>
                          </div>
                          {decoded.risk > 0 && (
                            <div style={{ color: "#c04040" }}>
                              ⚠ Risque mental : +{decoded.risk}
                            </div>
                          )}
                        </div>

                        {mode === "gm" && (
                          <button
                            onClick={() => {
                              onDocumentDeleted?.(selectedDoc.id);
                              setSelectedDoc(null);
                            }}
                            style={{
                              background: "rgba(200, 50, 50, 0.2)",
                              border: "1px solid rgba(200, 50, 50, 0.4)",
                              borderRadius: "4px",
                              padding: "4px 8px",
                              color: "#c04040",
                              cursor: "pointer",
                              fontSize: "11px",
                            }}
                          >
                            Supprimer
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Raison */}
                    <div
                      style={{
                        padding: "8px 12px",
                        background: "rgba(218, 165, 32, 0.08)",
                        borderRadius: "6px",
                        fontSize: "11px",
                        color: "#b0a080",
                        marginBottom: "16px",
                        fontStyle: "italic",
                      }}
                    >
                      {decoded.reason}
                    </div>

                    {/* Contenu du document */}
                    <div
                      style={{
                        fontFamily: "'IM Fell English', serif",
                        fontSize: "14px",
                        lineHeight: 1.8,
                        color: "#e0d0b0",
                        whiteSpace: "pre-wrap",
                        padding: "16px",
                        background: "rgba(0, 0, 0, 0.2)",
                        borderRadius: "6px",
                        border: `1px solid ${LANG_COLORS[selectedDoc.language]}33`,
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      {/* Overlay glitch pour basse compréhension */}
                      {decoded.comprehension < 40 && (
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            background: `radial-gradient(ellipse at center, transparent 30%, ${LANG_COLORS[selectedDoc.language]}10 100%)`,
                            pointerEvents: "none",
                          }}
                        />
                      )}
                      {decoded.text}
                    </div>

                    {/* Barre de compréhension visuelle */}
                    <div
                      style={{
                        marginTop: "12px",
                        height: "4px",
                        borderRadius: "2px",
                        background: "rgba(255,255,255,0.08)",
                        overflow: "hidden",
                      }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${decoded.comprehension}%` }}
                        transition={{
                          duration: 1,
                          ease: [0.16, 1, 0.3, 1] as [
                            number,
                            number,
                            number,
                            number,
                          ],
                        }}
                        style={{
                          height: "100%",
                          background:
                            decoded.comprehension >= 80
                              ? "linear-gradient(90deg, #4a8040, #60c060)"
                              : decoded.comprehension >= 40
                                ? "linear-gradient(90deg, #8a7020, #c0a020)"
                                : "linear-gradient(90deg, #8a3030, #c04040)",
                          borderRadius: "2px",
                        }}
                      />
                    </div>
                  </>
                );
              })()}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: "12px",
                color: "#706050",
                fontSize: "14px",
              }}
            >
              <span style={{ fontSize: "48px", opacity: 0.3 }}>📖</span>
              <span>Sélectionnez un document à lire</span>
              {mode === "gm" && (
                <span style={{ fontSize: "12px" }}>
                  ou créez-en un avec le bouton &quot;Nouveau Document&quot;
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
