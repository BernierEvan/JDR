"use client";

// ═══════════════════════════════════════════════════════════
// ORGANIZATION TRACKER — Beyonder's Path
// Suivi des organisations, églises, sociétés secrètes du
// monde LOTM. Membres, relations, influence, statut.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Types ────────────────────────────────────────────────

export type OrgCategory =
  | "church"
  | "secret_society"
  | "government"
  | "underground"
  | "neutral"
  | "cosmic";

export type RelationType =
  | "ally"
  | "neutral"
  | "enemy"
  | "unknown"
  | "infiltrated";

export interface OrganizationMember {
  id: string;
  name: string;
  role: string;
  sequenceLevel?: number;
  pathwayName?: string;
  notes?: string;
  isAlive: boolean;
  isKnown: boolean; // le joueur connaît-il son identité ?
}

export interface Organization {
  id: string;
  name: string;
  category: OrgCategory;
  description: string;
  influence: number; // 1-10
  members: OrganizationMember[];
  knownByPlayers: boolean;
  relationToParty: RelationType;
  headquarters?: string;
  deity?: string; // divinité associée
  notes: string;
}

type TrackerMode = "gm" | "player";

interface OrganizationTrackerProps {
  organizations: Organization[];
  mode: TrackerMode;
  onOrganizationCreated?: (org: Organization) => void;
  onOrganizationUpdated?: (org: Organization) => void;
  onOrganizationDeleted?: (id: string) => void;
}

// ── Constantes ───────────────────────────────────────────

const CATEGORY_META: Record<
  OrgCategory,
  { label: string; icon: string; color: string }
> = {
  church: { label: "Église", icon: "⛪", color: "#daa520" },
  secret_society: { label: "Société Secrète", icon: "🔮", color: "#a060c0" },
  government: { label: "Gouvernement", icon: "🏛️", color: "#6090c0" },
  underground: { label: "Monde Souterrain", icon: "🗡️", color: "#c04040" },
  neutral: { label: "Neutre", icon: "⚖️", color: "#80a080" },
  cosmic: { label: "Entité Cosmique", icon: "🌌", color: "#6040a0" },
};

const RELATION_META: Record<
  RelationType,
  { label: string; color: string; icon: string }
> = {
  ally: { label: "Allié", color: "#60c060", icon: "🤝" },
  neutral: { label: "Neutre", color: "#b0a080", icon: "⚖️" },
  enemy: { label: "Ennemi", color: "#c04040", icon: "⚔️" },
  unknown: { label: "Inconnu", color: "#706050", icon: "❓" },
  infiltrated: { label: "Infiltré", color: "#c0a020", icon: "🕵️" },
};

function generateId(): string {
  return `org_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ── Composant principal ──────────────────────────────────

export default function OrganizationTracker({
  organizations,
  mode,
  onOrganizationCreated,
  onOrganizationUpdated,
  onOrganizationDeleted,
}: OrganizationTrackerProps) {
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [filterCategory, setFilterCategory] = useState<OrgCategory | "all">(
    "all",
  );
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // ── Formulaire de création ──
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] =
    useState<OrgCategory>("secret_society");
  const [formDescription, setFormDescription] = useState("");
  const [formDeity, setFormDeity] = useState("");
  const [formHQ, setFormHQ] = useState("");
  const [formInfluence, setFormInfluence] = useState(5);
  const [formKnown, setFormKnown] = useState(true);
  const [formRelation, setFormRelation] = useState<RelationType>("unknown");

  // ── Formulaire d'ajout de membre ──
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState("");
  const [memberNotes, setMemberNotes] = useState("");

  // ── Filtrage ──
  const visibleOrgs = useMemo(() => {
    let filtered = organizations;

    // Joueurs ne voient que les orgs connues
    if (mode === "player") {
      filtered = filtered.filter((o) => o.knownByPlayers);
    }

    if (filterCategory !== "all") {
      filtered = filtered.filter((o) => o.category === filterCategory);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.name.toLowerCase().includes(term) ||
          o.description.toLowerCase().includes(term) ||
          o.members.some((m) => m.name.toLowerCase().includes(term)),
      );
    }

    return filtered.sort((a, b) => b.influence - a.influence);
  }, [organizations, mode, filterCategory, searchTerm]);

  // ── Créer une organisation ──
  const handleCreate = () => {
    if (!formName.trim()) return;
    const org: Organization = {
      id: generateId(),
      name: formName.trim(),
      category: formCategory,
      description: formDescription.trim(),
      influence: formInfluence,
      members: [],
      knownByPlayers: formKnown,
      relationToParty: formRelation,
      headquarters: formHQ.trim() || undefined,
      deity: formDeity.trim() || undefined,
      notes: "",
    };
    onOrganizationCreated?.(org);
    resetForm();
  };

  const resetForm = () => {
    setFormName("");
    setFormCategory("secret_society");
    setFormDescription("");
    setFormDeity("");
    setFormHQ("");
    setFormInfluence(5);
    setFormKnown(true);
    setFormRelation("unknown");
    setShowCreateForm(false);
  };

  // ── Ajouter un membre ──
  const handleAddMember = () => {
    if (!selectedOrg || !memberName.trim()) return;
    const member: OrganizationMember = {
      id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: memberName.trim(),
      role: memberRole.trim() || "Membre",
      notes: memberNotes.trim() || undefined,
      isAlive: true,
      isKnown: true,
    };
    const updated = {
      ...selectedOrg,
      members: [...selectedOrg.members, member],
    };
    onOrganizationUpdated?.(updated);
    setSelectedOrg(updated);
    setMemberName("");
    setMemberRole("");
    setMemberNotes("");
    setShowAddMember(false);
  };

  // ── Toggle visibilité ──
  const toggleKnown = () => {
    if (!selectedOrg) return;
    const updated = {
      ...selectedOrg,
      knownByPlayers: !selectedOrg.knownByPlayers,
    };
    onOrganizationUpdated?.(updated);
    setSelectedOrg(updated);
  };

  // ── Changer relation ──
  const cycleRelation = () => {
    if (!selectedOrg) return;
    const relations: RelationType[] = [
      "ally",
      "neutral",
      "enemy",
      "unknown",
      "infiltrated",
    ];
    const idx = relations.indexOf(selectedOrg.relationToParty);
    const next = relations[(idx + 1) % relations.length];
    const updated = { ...selectedOrg, relationToParty: next };
    onOrganizationUpdated?.(updated);
    setSelectedOrg(updated);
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
      {/* ── Panneau gauche : liste ── */}
      <div
        style={{
          width: "300px",
          flexShrink: 0,
          background: "rgba(30, 20, 10, 0.6)",
          borderRadius: "8px",
          border: "1px solid rgba(218, 165, 32, 0.3)",
          padding: "12px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          overflowY: "auto",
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
          🏛️ Organisations
        </h3>

        {/* Recherche */}
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher..."
          style={{
            background: "rgba(0,0,0,0.3)",
            border: "1px solid rgba(218, 165, 32, 0.2)",
            borderRadius: "4px",
            padding: "6px 8px",
            color: "#e0d0b0",
            fontSize: "12px",
            outline: "none",
          }}
        />

        {/* Filtres catégories */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
          <button
            onClick={() => setFilterCategory("all")}
            style={{
              background:
                filterCategory === "all"
                  ? "rgba(218, 165, 32, 0.2)"
                  : "rgba(255,255,255,0.03)",
              border: "1px solid rgba(218, 165, 32, 0.2)",
              borderRadius: "4px",
              padding: "3px 6px",
              color: filterCategory === "all" ? "#daa520" : "#706050",
              cursor: "pointer",
              fontSize: "10px",
            }}
          >
            Toutes
          </button>
          {(
            Object.entries(CATEGORY_META) as [
              OrgCategory,
              (typeof CATEGORY_META)[OrgCategory],
            ][]
          ).map(([cat, meta]) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              style={{
                background:
                  filterCategory === cat
                    ? `${meta.color}22`
                    : "rgba(255,255,255,0.03)",
                border: `1px solid ${filterCategory === cat ? meta.color : "rgba(218, 165, 32, 0.15)"}`,
                borderRadius: "4px",
                padding: "3px 6px",
                color: filterCategory === cat ? meta.color : "#706050",
                cursor: "pointer",
                fontSize: "10px",
              }}
            >
              {meta.icon}
            </button>
          ))}
        </div>

        {/* Liste */}
        {visibleOrgs.map((org) => {
          const catMeta = CATEGORY_META[org.category];
          const relMeta = RELATION_META[org.relationToParty];
          const isActive = selectedOrg?.id === org.id;

          return (
            <button
              key={org.id}
              onClick={() => {
                setSelectedOrg(org);
                setShowAddMember(false);
              }}
              style={{
                background: isActive
                  ? `${catMeta.color}22`
                  : "rgba(218, 165, 32, 0.04)",
                border: isActive
                  ? `1px solid ${catMeta.color}66`
                  : "1px solid rgba(218, 165, 32, 0.12)",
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
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <span>{catMeta.icon}</span>
                  <span style={{ fontWeight: 600 }}>{org.name}</span>
                </div>
                <span style={{ fontSize: "10px" }}>{relMeta.icon}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "4px",
                  fontSize: "10px",
                }}
              >
                <span style={{ color: catMeta.color }}>{catMeta.label}</span>
                <span style={{ color: "#706050" }}>
                  Influence : {org.influence}/10
                </span>
              </div>
              {mode === "gm" && !org.knownByPlayers && (
                <div
                  style={{
                    fontSize: "9px",
                    color: "#c04040",
                    marginTop: "2px",
                  }}
                >
                  🔒 Cachée aux joueurs
                </div>
              )}
            </button>
          );
        })}

        {visibleOrgs.length === 0 && (
          <div
            style={{
              color: "#706050",
              fontSize: "12px",
              textAlign: "center",
              padding: "20px",
            }}
          >
            Aucune organisation trouvée.
          </div>
        )}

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
            + Nouvelle Organisation
          </button>
        )}
      </div>

      {/* ── Panneau droit : détails / formulaire ── */}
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
              key="create"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                background: "rgba(30, 20, 10, 0.6)",
                borderRadius: "8px",
                border: "1px solid rgba(218, 165, 32, 0.3)",
                padding: "16px",
                flex: 1,
                overflowY: "auto",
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
                Nouvelle Organisation
              </h3>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Nom de l'organisation..."
                  style={inputStyle}
                />

                <div style={{ display: "flex", gap: "10px" }}>
                  <select
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(e.target.value as OrgCategory)
                    }
                    style={{ ...inputStyle, flex: 1 }}
                  >
                    {(
                      Object.entries(CATEGORY_META) as [
                        OrgCategory,
                        (typeof CATEGORY_META)[OrgCategory],
                      ][]
                    ).map(([cat, meta]) => (
                      <option key={cat} value={cat}>
                        {meta.icon} {meta.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={formRelation}
                    onChange={(e) =>
                      setFormRelation(e.target.value as RelationType)
                    }
                    style={{ ...inputStyle, flex: 1 }}
                  >
                    {(
                      Object.entries(RELATION_META) as [
                        RelationType,
                        (typeof RELATION_META)[RelationType],
                      ][]
                    ).map(([rel, meta]) => (
                      <option key={rel} value={rel}>
                        {meta.icon} {meta.label}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Description..."
                  rows={3}
                  style={{ ...inputStyle, resize: "vertical" }}
                />

                <div style={{ display: "flex", gap: "10px" }}>
                  <input
                    value={formDeity}
                    onChange={(e) => setFormDeity(e.target.value)}
                    placeholder="Divinité associée (optionnel)"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                  <input
                    value={formHQ}
                    onChange={(e) => setFormHQ(e.target.value)}
                    placeholder="QG (optionnel)"
                    style={{ ...inputStyle, flex: 1 }}
                  />
                </div>

                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <label style={{ color: "#b0a080", fontSize: "12px" }}>
                    Influence : {formInfluence}
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={formInfluence}
                    onChange={(e) => setFormInfluence(Number(e.target.value))}
                    style={{ flex: 1 }}
                  />
                  <label
                    style={{
                      color: "#b0a080",
                      fontSize: "12px",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={formKnown}
                      onChange={(e) => setFormKnown(e.target.checked)}
                    />
                    Visible
                  </label>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    justifyContent: "flex-end",
                  }}
                >
                  <button onClick={resetForm} style={cancelBtnStyle}>
                    Annuler
                  </button>
                  <button
                    onClick={handleCreate}
                    disabled={!formName.trim()}
                    style={confirmBtnStyle(!!formName.trim())}
                  >
                    Créer
                  </button>
                </div>
              </div>
            </motion.div>
          ) : selectedOrg ? (
            <motion.div
              key={`org-${selectedOrg.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                background: "rgba(30, 20, 10, 0.6)",
                borderRadius: "8px",
                border: `1px solid ${CATEGORY_META[selectedOrg.category].color}44`,
                padding: "20px",
                flex: 1,
                overflowY: "auto",
              }}
            >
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
                      color: CATEGORY_META[selectedOrg.category].color,
                      fontSize: "18px",
                      margin: 0,
                    }}
                  >
                    {CATEGORY_META[selectedOrg.category].icon}{" "}
                    {selectedOrg.name}
                  </h2>
                  {selectedOrg.deity && (
                    <div
                      style={{
                        color: "#907050",
                        fontSize: "12px",
                        marginTop: "4px",
                      }}
                    >
                      Divinité : {selectedOrg.deity}
                    </div>
                  )}
                  {selectedOrg.headquarters && (
                    <div
                      style={{
                        color: "#706050",
                        fontSize: "11px",
                        marginTop: "2px",
                      }}
                    >
                      📍 {selectedOrg.headquarters}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: "6px" }}>
                  {mode === "gm" && (
                    <>
                      <button onClick={toggleKnown} style={smallBtnStyle}>
                        {selectedOrg.knownByPlayers
                          ? "👁️ Visible"
                          : "🔒 Cachée"}
                      </button>
                      <button onClick={cycleRelation} style={smallBtnStyle}>
                        {RELATION_META[selectedOrg.relationToParty].icon}{" "}
                        {RELATION_META[selectedOrg.relationToParty].label}
                      </button>
                      <button
                        onClick={() => {
                          onOrganizationDeleted?.(selectedOrg.id);
                          setSelectedOrg(null);
                        }}
                        style={{
                          ...smallBtnStyle,
                          color: "#c04040",
                          borderColor: "rgba(200, 50, 50, 0.4)",
                        }}
                      >
                        🗑️
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Statistiques */}
              <div
                style={{
                  display: "flex",
                  gap: "16px",
                  marginBottom: "16px",
                  padding: "10px",
                  background: "rgba(0,0,0,0.2)",
                  borderRadius: "6px",
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "10px", color: "#706050" }}>
                    Catégorie
                  </div>
                  <div
                    style={{
                      color: CATEGORY_META[selectedOrg.category].color,
                      fontSize: "12px",
                    }}
                  >
                    {CATEGORY_META[selectedOrg.category].label}
                  </div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "10px", color: "#706050" }}>
                    Relation
                  </div>
                  <div
                    style={{
                      color: RELATION_META[selectedOrg.relationToParty].color,
                      fontSize: "12px",
                    }}
                  >
                    {RELATION_META[selectedOrg.relationToParty].label}
                  </div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "10px", color: "#706050" }}>
                    Influence
                  </div>
                  <div style={{ color: "#daa520", fontSize: "12px" }}>
                    {"★".repeat(selectedOrg.influence)}
                    {"☆".repeat(10 - selectedOrg.influence)}
                  </div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "10px", color: "#706050" }}>
                    Membres
                  </div>
                  <div style={{ color: "#e0d0b0", fontSize: "12px" }}>
                    {selectedOrg.members.length}
                  </div>
                </div>
              </div>

              {/* Description */}
              {selectedOrg.description && (
                <div
                  style={{
                    padding: "12px",
                    background: "rgba(218, 165, 32, 0.06)",
                    borderRadius: "6px",
                    fontSize: "13px",
                    color: "#c0b090",
                    lineHeight: 1.6,
                    marginBottom: "16px",
                    fontFamily: "'IM Fell English', serif",
                  }}
                >
                  {selectedOrg.description}
                </div>
              )}

              {/* Membres */}
              <h4
                style={{
                  fontFamily: "'Cinzel Decorative', serif",
                  color: "#daa520",
                  fontSize: "13px",
                  margin: "0 0 8px",
                }}
              >
                Membres Connus (
                {
                  selectedOrg.members.filter((m) => mode === "gm" || m.isKnown)
                    .length
                }
                )
              </h4>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  marginBottom: "16px",
                }}
              >
                {selectedOrg.members
                  .filter((m) => mode === "gm" || m.isKnown)
                  .map((member) => (
                    <div
                      key={member.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 10px",
                        background: "rgba(0,0,0,0.15)",
                        borderRadius: "4px",
                        border: "1px solid rgba(218, 165, 32, 0.1)",
                      }}
                    >
                      <div>
                        <span
                          style={{
                            color: member.isAlive ? "#e0d0b0" : "#706050",
                            fontSize: "12px",
                            fontWeight: 600,
                            textDecoration: member.isAlive
                              ? "none"
                              : "line-through",
                          }}
                        >
                          {member.name}
                        </span>
                        <span
                          style={{
                            color: "#907050",
                            fontSize: "11px",
                            marginLeft: "8px",
                          }}
                        >
                          — {member.role}
                        </span>
                        {member.pathwayName && (
                          <span
                            style={{
                              color: "#a060c0",
                              fontSize: "10px",
                              marginLeft: "8px",
                            }}
                          >
                            [{member.pathwayName}
                            {member.sequenceLevel !== undefined &&
                              ` S${member.sequenceLevel}`}
                            ]
                          </span>
                        )}
                      </div>
                      {mode === "gm" && !member.isKnown && (
                        <span style={{ fontSize: "10px", color: "#706050" }}>
                          🔒 Caché
                        </span>
                      )}
                    </div>
                  ))}

                {selectedOrg.members.filter((m) => mode === "gm" || m.isKnown)
                  .length === 0 && (
                  <div
                    style={{
                      color: "#706050",
                      fontSize: "12px",
                      textAlign: "center",
                      padding: "12px",
                    }}
                  >
                    Aucun membre connu.
                  </div>
                )}
              </div>

              {/* Ajouter un membre (GM) */}
              {mode === "gm" && (
                <AnimatePresence>
                  {showAddMember ? (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      style={{
                        padding: "12px",
                        background: "rgba(0,0,0,0.2)",
                        borderRadius: "6px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      <div style={{ display: "flex", gap: "8px" }}>
                        <input
                          value={memberName}
                          onChange={(e) => setMemberName(e.target.value)}
                          placeholder="Nom du membre..."
                          style={{ ...inputStyle, flex: 2 }}
                        />
                        <input
                          value={memberRole}
                          onChange={(e) => setMemberRole(e.target.value)}
                          placeholder="Rôle..."
                          style={{ ...inputStyle, flex: 1 }}
                        />
                      </div>
                      <input
                        value={memberNotes}
                        onChange={(e) => setMemberNotes(e.target.value)}
                        placeholder="Notes (optionnel)..."
                        style={inputStyle}
                      />
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          justifyContent: "flex-end",
                        }}
                      >
                        <button
                          onClick={() => setShowAddMember(false)}
                          style={cancelBtnStyle}
                        >
                          Annuler
                        </button>
                        <button
                          onClick={handleAddMember}
                          disabled={!memberName.trim()}
                          style={confirmBtnStyle(!!memberName.trim())}
                        >
                          Ajouter
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.button
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => setShowAddMember(true)}
                      style={{
                        background: "rgba(218, 165, 32, 0.1)",
                        border: "1px solid rgba(218, 165, 32, 0.3)",
                        borderRadius: "4px",
                        padding: "6px 12px",
                        color: "#daa520",
                        cursor: "pointer",
                        fontSize: "11px",
                      }}
                    >
                      + Ajouter un Membre
                    </motion.button>
                  )}
                </AnimatePresence>
              )}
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
              <span style={{ fontSize: "48px", opacity: 0.3 }}>🏛️</span>
              <span>Sélectionnez une organisation</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Styles utilitaires ───────────────────────────────────

const inputStyle: React.CSSProperties = {
  background: "rgba(0,0,0,0.3)",
  border: "1px solid rgba(218, 165, 32, 0.25)",
  borderRadius: "4px",
  padding: "7px 10px",
  color: "#e0d0b0",
  fontSize: "12px",
  outline: "none",
};

const cancelBtnStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: "4px",
  padding: "6px 12px",
  color: "#b0a080",
  cursor: "pointer",
  fontSize: "11px",
};

function confirmBtnStyle(enabled: boolean): React.CSSProperties {
  return {
    background: "rgba(218, 165, 32, 0.2)",
    border: "1px solid rgba(218, 165, 32, 0.5)",
    borderRadius: "4px",
    padding: "6px 12px",
    color: "#daa520",
    cursor: enabled ? "pointer" : "default",
    fontSize: "11px",
    fontWeight: 600,
    opacity: enabled ? 1 : 0.4,
  };
}

const smallBtnStyle: React.CSSProperties = {
  background: "rgba(218, 165, 32, 0.1)",
  border: "1px solid rgba(218, 165, 32, 0.25)",
  borderRadius: "4px",
  padding: "4px 8px",
  color: "#b0a080",
  cursor: "pointer",
  fontSize: "10px",
};
