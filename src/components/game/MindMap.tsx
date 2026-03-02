"use client";

// ═══════════════════════════════════════════════════════════
// MindMap — Tableau d'investigation interactif
// Permet au MJ et aux joueurs de créer, relier et explorer
// des nœuds de connaissance (personnes, lieux, rituels, entités).
// ═══════════════════════════════════════════════════════════

import { useState, useCallback, useRef, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import type {
  MindMapNode,
  MindMapEdge,
  NodeType,
  EdgeType,
} from "@/types/game";

interface MindMapProps {
  campaignId: string;
  characterId?: string;
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  mode: "gm" | "player";
  onNodeCreated?: (node: MindMapNode) => void;
  onEdgeCreated?: (edge: MindMapEdge) => void;
  onNodeDeleted?: (nodeId: string) => void;
}

const NODE_STYLES: Record<
  NodeType,
  { icon: string; color: string; label: string }
> = {
  discovery: { icon: "💡", color: "#c9a227", label: "Découverte" },
  person: { icon: "👤", color: "#60a5fa", label: "Personne" },
  location: { icon: "📍", color: "#4ade80", label: "Lieu" },
  item: { icon: "⚙️", color: "#a855f7", label: "Objet" },
  ritual: { icon: "🔮", color: "#f43f5e", label: "Rituel" },
  entity: { icon: "👁", color: "#ef4444", label: "Entité" },
};

const EDGE_STYLES: Record<
  EdgeType,
  { color: string; label: string; dashArray: string }
> = {
  linked: { color: "var(--accent-gold)", label: "Lié à", dashArray: "none" },
  caused: { color: "#ef4444", label: "A causé", dashArray: "none" },
  suspected: { color: "#fbbf24", label: "Suspecté", dashArray: "8 4" },
  contradicts: { color: "#f43f5e", label: "Contredit", dashArray: "4 4" },
};

const MAP_WIDTH = 1200;
const MAP_HEIGHT = 800;

export default function MindMap({
  campaignId,
  characterId,
  nodes,
  edges,
  mode,
  onNodeCreated,
  onEdgeCreated,
  onNodeDeleted,
}: MindMapProps) {
  const [view, setView] = useState<"map" | "list">("map");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [linkMode, setLinkMode] = useState<{
    fromId: string;
    edgeType: EdgeType;
  } | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const svgRef = useRef<SVGSVGElement>(null);

  // Formulaire
  const [newLabel, setNewLabel] = useState("");
  const [newType, setNewType] = useState<NodeType>("discovery");

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  // ── Création d'un nœud ─────────────────────────────

  async function createNode() {
    if (!newLabel.trim()) return;

    // Position aléatoire au centre de la vue
    const x = MAP_WIDTH / 2 + (Math.random() - 0.5) * 300;
    const y = MAP_HEIGHT / 2 + (Math.random() - 0.5) * 200;

    const { data, error } = await supabase
      .from("mind_map_nodes")
      .insert({
        campaign_id: campaignId,
        character_id: characterId ?? null,
        label: newLabel.trim(),
        node_type: newType,
        x_pos: Math.round(x),
        y_pos: Math.round(y),
        color: NODE_STYLES[newType].color,
      })
      .select()
      .single();

    if (!error && data) {
      onNodeCreated?.(data as MindMapNode);
      setNewLabel("");
      setShowCreateForm(false);
    }
  }

  // ── Création d'un lien ─────────────────────────────

  async function createEdge(toId: string) {
    if (!linkMode) return;

    const { data, error } = await supabase
      .from("mind_map_edges")
      .insert({
        campaign_id: campaignId,
        from_node_id: linkMode.fromId,
        to_node_id: toId,
        edge_type: linkMode.edgeType,
        label: EDGE_STYLES[linkMode.edgeType].label,
      })
      .select()
      .single();

    if (!error && data) {
      onEdgeCreated?.(data as MindMapEdge);
    }
    setLinkMode(null);
  }

  // ── Suppression d'un nœud ──────────────────────────

  async function deleteNode(nodeId: string) {
    await supabase.from("mind_map_nodes").delete().eq("id", nodeId);
    onNodeDeleted?.(nodeId);
    setSelectedNodeId(null);
  }

  // ── Drag de nœud ──────────────────────────────────

  async function handleNodeDragEnd(nodeId: string, newX: number, newY: number) {
    await supabase
      .from("mind_map_nodes")
      .update({ x_pos: Math.round(newX), y_pos: Math.round(newY) })
      .eq("id", nodeId);
  }

  // Nœuds connectés au nœud sélectionné
  const connectedEdges = useMemo(() => {
    if (!selectedNodeId) return [];
    return edges.filter(
      (e) =>
        e.from_node_id === selectedNodeId || e.to_node_id === selectedNodeId,
    );
  }, [edges, selectedNodeId]);

  const connectedNodes = useMemo(() => {
    const ids = new Set(
      connectedEdges.flatMap((e) => [e.from_node_id, e.to_node_id]),
    );
    ids.delete(selectedNodeId ?? "");
    return nodes.filter((n) => ids.has(n.id));
  }, [connectedEdges, nodes, selectedNodeId]);

  return (
    <div className="space-y-3">
      {/* Barre d'outils */}
      <div
        className="flex flex-wrap items-center gap-2 rounded-lg border p-2"
        style={{
          borderColor: "var(--border-light)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        <div className="flex gap-1">
          <button
            onClick={() => setView("map")}
            className="rounded px-2 py-1 text-xs font-bold"
            style={{
              backgroundColor:
                view === "map" ? "var(--accent-gold)" : "transparent",
              color: view === "map" ? "#1a1208" : "var(--text-muted)",
            }}
          >
            🗺️ Carte
          </button>
          <button
            onClick={() => setView("list")}
            className="rounded px-2 py-1 text-xs font-bold"
            style={{
              backgroundColor:
                view === "list" ? "var(--accent-gold)" : "transparent",
              color: view === "list" ? "#1a1208" : "var(--text-muted)",
            }}
          >
            📋 Liste
          </button>
        </div>

        <div
          className="h-4 w-px"
          style={{ backgroundColor: "var(--border-light)" }}
        />

        <GoldenButton
          variant="secondary"
          size="sm"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          + Nœud
        </GoldenButton>

        {selectedNodeId && (
          <>
            <GoldenButton
              variant="ghost"
              size="sm"
              onClick={() =>
                setLinkMode(
                  linkMode
                    ? null
                    : { fromId: selectedNodeId, edgeType: "linked" },
                )
              }
            >
              {linkMode ? "✕ Annuler" : "🔗 Relier"}
            </GoldenButton>
            {mode === "gm" && (
              <GoldenButton
                variant="danger"
                size="sm"
                onClick={() => deleteNode(selectedNodeId)}
              >
                🗑️
              </GoldenButton>
            )}
          </>
        )}

        {linkMode && (
          <div
            className="flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs"
            style={{ borderColor: "#fbbf24", color: "#fbbf24" }}
          >
            🔗 Mode liaison — cliquez sur un nœud cible
            <select
              value={linkMode.edgeType}
              onChange={(e) =>
                setLinkMode({
                  ...linkMode,
                  edgeType: e.target.value as EdgeType,
                })
              }
              className="ml-1 rounded border px-1 text-xs"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-light)",
                color: "var(--text-primary)",
              }}
            >
              {(
                Object.entries(EDGE_STYLES) as [
                  EdgeType,
                  (typeof EDGE_STYLES)[EdgeType],
                ][]
              ).map(([type, style]) => (
                <option key={type} value={type}>
                  {style.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.3, z - 0.15))}
            className="rounded border px-2 py-0.5 text-xs"
            style={{
              borderColor: "var(--border-light)",
              color: "var(--text-muted)",
            }}
          >
            −
          </button>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(2, z + 0.15))}
            className="rounded border px-2 py-0.5 text-xs"
            style={{
              borderColor: "var(--border-light)",
              color: "var(--text-muted)",
            }}
          >
            +
          </button>
        </div>
      </div>

      {/* Formulaire de création */}
      {showCreateForm && (
        <ParchmentCard variant="elevated" padding="md">
          <h4
            className="mb-2 text-sm font-bold"
            style={{ color: "var(--accent-gold)" }}
          >
            Nouveau Nœud
          </h4>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createNode()}
              placeholder="Libellé..."
              className="flex-1 rounded border px-3 py-1.5 text-sm"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-light)",
                color: "var(--text-primary)",
                minWidth: 150,
              }}
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as NodeType)}
              className="rounded border px-2 py-1.5 text-sm"
              style={{
                backgroundColor: "var(--bg-secondary)",
                borderColor: "var(--border-light)",
                color: "var(--text-primary)",
              }}
            >
              {(
                Object.entries(NODE_STYLES) as [
                  NodeType,
                  (typeof NODE_STYLES)[NodeType],
                ][]
              ).map(([type, style]) => (
                <option key={type} value={type}>
                  {style.icon} {style.label}
                </option>
              ))}
            </select>
            <GoldenButton
              variant="primary"
              size="sm"
              onClick={createNode}
              disabled={!newLabel.trim()}
            >
              Créer
            </GoldenButton>
          </div>
        </ParchmentCard>
      )}

      {/* Vue carte */}
      {view === "map" && (
        <div
          className="overflow-hidden rounded-lg border"
          style={{
            borderColor: "var(--border-ornate)",
            backgroundColor: "var(--bg-primary)",
            height: 500,
          }}
        >
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            viewBox={`${-panOffset.x / zoom} ${-panOffset.y / zoom} ${MAP_WIDTH / zoom} ${MAP_HEIGHT / zoom}`}
            style={{ cursor: linkMode ? "crosshair" : "default" }}
          >
            {/* Grille de fond */}
            <defs>
              <pattern
                id="mindmap-grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="var(--border-light)"
                  strokeWidth="0.3"
                  opacity="0.3"
                />
              </pattern>
            </defs>
            <rect
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              fill="url(#mindmap-grid)"
            />

            {/* Edges */}
            {edges.map((edge) => {
              const fromNode = nodes.find((n) => n.id === edge.from_node_id);
              const toNode = nodes.find((n) => n.id === edge.to_node_id);
              if (!fromNode || !toNode) return null;
              const style = EDGE_STYLES[edge.edge_type] ?? EDGE_STYLES.linked;
              const isHighlighted =
                selectedNodeId &&
                (edge.from_node_id === selectedNodeId ||
                  edge.to_node_id === selectedNodeId);

              return (
                <g key={edge.id}>
                  <line
                    x1={fromNode.x_pos}
                    y1={fromNode.y_pos}
                    x2={toNode.x_pos}
                    y2={toNode.y_pos}
                    stroke={style.color}
                    strokeWidth={isHighlighted ? 2 : 1}
                    strokeDasharray={style.dashArray}
                    opacity={isHighlighted ? 1 : 0.5}
                  />
                  {edge.label && (
                    <text
                      x={(fromNode.x_pos + toNode.x_pos) / 2}
                      y={(fromNode.y_pos + toNode.y_pos) / 2 - 6}
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      fontSize="9"
                      fontFamily="Spectral, serif"
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const style =
                NODE_STYLES[node.node_type] ?? NODE_STYLES.discovery;
              const isSelected = node.id === selectedNodeId;
              const isConnected = connectedNodes.some((n) => n.id === node.id);

              return (
                <g
                  key={node.id}
                  onClick={() => {
                    if (linkMode && node.id !== linkMode.fromId) {
                      createEdge(node.id);
                    } else {
                      setSelectedNodeId(isSelected ? null : node.id);
                    }
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {/* Halo de sélection */}
                  {isSelected && (
                    <circle
                      cx={node.x_pos}
                      cy={node.y_pos}
                      r="28"
                      fill="none"
                      stroke={style.color}
                      strokeWidth="2"
                      opacity="0.5"
                    >
                      <animate
                        attributeName="r"
                        values="28;32;28"
                        dur="2s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}

                  {/* Cercle du nœud */}
                  <circle
                    cx={node.x_pos}
                    cy={node.y_pos}
                    r="20"
                    fill={isSelected ? style.color : "var(--bg-secondary)"}
                    stroke={style.color}
                    strokeWidth={isSelected ? 2.5 : isConnected ? 1.5 : 1}
                    opacity={
                      isSelected || isConnected || !selectedNodeId ? 1 : 0.4
                    }
                  />

                  {/* Icône */}
                  <text
                    x={node.x_pos}
                    y={node.y_pos + 5}
                    textAnchor="middle"
                    fontSize="14"
                  >
                    {style.icon}
                  </text>

                  {/* Label */}
                  <text
                    x={node.x_pos}
                    y={node.y_pos + 34}
                    textAnchor="middle"
                    fill={isSelected ? style.color : "var(--text-primary)"}
                    fontSize="10"
                    fontFamily="Spectral, serif"
                    fontWeight={isSelected ? "bold" : "normal"}
                  >
                    {node.label.length > 20
                      ? node.label.slice(0, 18) + "…"
                      : node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Vue liste */}
      {view === "list" && (
        <div className="grid gap-3 md:grid-cols-2">
          {(
            Object.entries(NODE_STYLES) as [
              NodeType,
              (typeof NODE_STYLES)[NodeType],
            ][]
          ).map(([type, style]) => {
            const typeNodes = nodes.filter((n) => n.node_type === type);
            if (typeNodes.length === 0) return null;
            return (
              <ParchmentCard key={type} variant="default" padding="md">
                <h4
                  className="mb-2 text-sm font-bold"
                  style={{ color: style.color }}
                >
                  {style.icon} {style.label} ({typeNodes.length})
                </h4>
                <div className="space-y-1">
                  {typeNodes.map((node) => (
                    <button
                      key={node.id}
                      onClick={() => {
                        setSelectedNodeId(node.id);
                        setView("map");
                      }}
                      className="block w-full rounded px-2 py-1 text-left text-sm transition-all hover:bg-[--bg-tertiary]"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {node.label}
                    </button>
                  ))}
                </div>
              </ParchmentCard>
            );
          })}
          {nodes.length === 0 && (
            <ParchmentCard
              variant="sunken"
              padding="lg"
              className="md:col-span-2"
            >
              <p
                className="text-center text-sm italic"
                style={{ color: "var(--text-muted)" }}
              >
                Le tableau d&apos;investigation est vide. Ajoutez des nœuds pour
                cartographier vos découvertes.
              </p>
            </ParchmentCard>
          )}
        </div>
      )}

      {/* Détail du nœud sélectionné */}
      {selectedNode && view === "map" && (
        <ParchmentCard variant="elevated" padding="md">
          <div className="flex items-start justify-between">
            <div>
              <h3
                className="text-base font-bold"
                style={{
                  fontFamily: '"Spectral", serif',
                  color:
                    NODE_STYLES[selectedNode.node_type]?.color ??
                    "var(--text-primary)",
                }}
              >
                {NODE_STYLES[selectedNode.node_type]?.icon} {selectedNode.label}
              </h3>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Type : {NODE_STYLES[selectedNode.node_type]?.label} — Créé le{" "}
                {new Date(selectedNode.created_at).toLocaleDateString("fr-FR")}
              </p>
            </div>
            <button
              onClick={() => setSelectedNodeId(null)}
              className="text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              ✕
            </button>
          </div>

          {connectedEdges.length > 0 && (
            <>
              <MysticalDivider variant="simple" />
              <h4
                className="mb-1 mt-2 text-xs font-bold uppercase"
                style={{ color: "var(--text-secondary)" }}
              >
                Connexions ({connectedEdges.length})
              </h4>
              <div className="space-y-1">
                {connectedEdges.map((edge) => {
                  const otherId =
                    edge.from_node_id === selectedNodeId
                      ? edge.to_node_id
                      : edge.from_node_id;
                  const otherNode = nodes.find((n) => n.id === otherId);
                  const edgeStyle =
                    EDGE_STYLES[edge.edge_type] ?? EDGE_STYLES.linked;
                  return (
                    <button
                      key={edge.id}
                      onClick={() => setSelectedNodeId(otherId)}
                      className="flex w-full items-center gap-2 rounded px-2 py-1 text-xs transition-all"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <span style={{ color: edgeStyle.color }}>
                        —{edgeStyle.label}→
                      </span>
                      <span>
                        {otherNode
                          ? `${NODE_STYLES[otherNode.node_type]?.icon} ${otherNode.label}`
                          : "???"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </ParchmentCard>
      )}
    </div>
  );
}
