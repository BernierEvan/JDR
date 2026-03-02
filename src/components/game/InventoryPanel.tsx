// ═══════════════════════════════════════════════════════════
// InventoryPanel — Système d'inventaire complet Beyonder
// Drag & drop, poids, slots d'équipement, effets d'objets.
// ═══════════════════════════════════════════════════════════

"use client";

import { useState, useMemo, useCallback, type DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { ALL_PATHWAYS } from "@/data/pathways";
import type {
  Character,
  InventoryItem,
  ItemType,
  EquipmentSlotType,
  ItemEffect,
} from "@/types/game";

// ── Types locaux ─────────────────────────────────────────

interface SlotDef {
  slot: EquipmentSlotType;
  label: string;
  icon: string;
  accepts: ItemType[];
}

type InventoryFilter = "all" | ItemType;

// ── Constantes ───────────────────────────────────────────

const EQUIPMENT_SLOTS: SlotDef[] = [
  {
    slot: "head",
    label: "Tête",
    icon: "👑",
    accepts: ["armor", "accessory", "misc"],
  },
  {
    slot: "amulet",
    label: "Amulette",
    icon: "📿",
    accepts: ["accessory", "charm", "talisman"],
  },
  {
    slot: "weapon_main",
    label: "Arme",
    icon: "⚔️",
    accepts: ["weapon", "sealed_artifact"],
  },
  {
    slot: "weapon_off",
    label: "Secondaire",
    icon: "🛡️",
    accepts: ["weapon", "misc"],
  },
  {
    slot: "chest",
    label: "Torse",
    icon: "🥋",
    accepts: ["armor", "misc"],
  },
  {
    slot: "hands",
    label: "Mains",
    icon: "🧤",
    accepts: ["accessory", "sealed_artifact"],
  },
  {
    slot: "belt",
    label: "Ceinture",
    icon: "📦",
    accepts: ["accessory", "misc", "potion"],
  },
  {
    slot: "ring_left",
    label: "Anneau G",
    icon: "💍",
    accepts: ["accessory"],
  },
  {
    slot: "ring_right",
    label: "Anneau D",
    icon: "💍",
    accepts: ["accessory"],
  },
  {
    slot: "boots",
    label: "Bottes",
    icon: "👢",
    accepts: ["armor", "accessory"],
  },
  {
    slot: "sealed_artifact_slot",
    label: "Artéfact",
    icon: "⚙️",
    accepts: ["sealed_artifact"],
  },
];

const TYPE_LABELS: Record<string, { label: string; icon: string }> = {
  all: { label: "Tout", icon: "📦" },
  weapon: { label: "Armes", icon: "⚔️" },
  armor: { label: "Armures", icon: "🛡️" },
  potion: { label: "Potions", icon: "⚗️" },
  sealed_artifact: { label: "Artéfacts", icon: "⚙️" },
  charm: { label: "Charmes", icon: "✨" },
  talisman: { label: "Talismans", icon: "🔮" },
  formula: { label: "Formules", icon: "📜" },
  book: { label: "Livres", icon: "📖" },
  accessory: { label: "Accessoires", icon: "💍" },
  ingredient: { label: "Ingrédients", icon: "🧪" },
  currency: { label: "Monnaie", icon: "💰" },
  misc: { label: "Divers", icon: "🎒" },
};

const GRADE_COLORS: Record<number, { label: string; color: string }> = {
  0: { label: "Suprême", color: "#ff0000" },
  1: { label: "Divin", color: "#c9a227" },
  2: { label: "Saint", color: "#a855f7" },
  3: { label: "Demi-Dieu", color: "#ef4444" },
  4: { label: "Dangereux", color: "#f97316" },
  5: { label: "Mineur", color: "#22c55e" },
};

const EFFECT_ICONS: Record<string, string> = {
  stat_bonus: "📈",
  ability_grant: "⚡",
  passive: "🔄",
  curse: "💀",
  backlash: "⚠️",
};

// ── Props ────────────────────────────────────────────────

interface InventoryPanelProps {
  character: Character;
  inventory: InventoryItem[];
  campaignId: string;
  mode: "gm" | "player";
  onUpdateItem: (itemId: string, updates: Partial<InventoryItem>) => void;
}

// ══════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ══════════════════════════════════════════════════════════

export default function InventoryPanel({
  character,
  inventory,
  campaignId,
  mode,
  onUpdateItem,
}: InventoryPanelProps) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<InventoryFilter>("all");
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<EquipmentSlotType | null>(
    null,
  );

  // ── Données dérivées ────────────────────────────────────

  const equippedItems = useMemo(() => {
    const map = new Map<EquipmentSlotType, InventoryItem>();
    for (const item of inventory) {
      if (item.equipped_slot) map.set(item.equipped_slot, item);
    }
    return map;
  }, [inventory]);

  const unequippedItems = useMemo(
    () => inventory.filter((i) => !i.equipped_slot && !i.stored_in_sefirah),
    [inventory],
  );

  const filteredItems = useMemo(
    () =>
      activeFilter === "all"
        ? unequippedItems
        : unequippedItems.filter((i) => i.item_type === activeFilter),
    [unequippedItems, activeFilter],
  );

  const totalWeight = useMemo(
    () => inventory.reduce((sum, i) => sum + i.weight * i.quantity, 0),
    [inventory],
  );

  const maxWeight = useMemo(() => {
    const a = character.attributes;
    return a.strength * 5 + a.constitution * 2;
  }, [character.attributes]);

  const selectedItem = inventory.find((i) => i.id === selectedItemId) ?? null;

  const availableFilters = useMemo(() => {
    const types = new Set(unequippedItems.map((i) => i.item_type));
    return ["all" as const, ...Array.from(types)];
  }, [unequippedItems]);

  // ── Drag & Drop ─────────────────────────────────────────

  const handleDragStart = useCallback(
    (e: DragEvent<HTMLDivElement>, itemId: string) => {
      setDraggedItemId(itemId);
      e.dataTransfer.setData("text/plain", itemId);
      e.dataTransfer.effectAllowed = "move";
    },
    [],
  );

  const handleDragEnd = useCallback(() => {
    setDraggedItemId(null);
    setDragOverSlot(null);
  }, []);

  const canDropOnSlot = useCallback(
    (slot: EquipmentSlotType): boolean => {
      if (!draggedItemId) return false;
      const item = inventory.find((i) => i.id === draggedItemId);
      if (!item) return false;
      const slotDef = EQUIPMENT_SLOTS.find((s) => s.slot === slot);
      return slotDef ? slotDef.accepts.includes(item.item_type) : false;
    },
    [draggedItemId, inventory],
  );

  const handleDropOnSlot = useCallback(
    (slot: EquipmentSlotType) => {
      if (!draggedItemId) return;
      const item = inventory.find((i) => i.id === draggedItemId);
      if (!item) return;
      const slotDef = EQUIPMENT_SLOTS.find((s) => s.slot === slot);
      if (!slotDef || !slotDef.accepts.includes(item.item_type)) return;

      // Unequip current item occupying that slot
      const current = equippedItems.get(slot);
      if (current) onUpdateItem(current.id, { equipped_slot: null });

      // Equip dragged item
      onUpdateItem(draggedItemId, { equipped_slot: slot });
      setDraggedItemId(null);
      setDragOverSlot(null);
    },
    [draggedItemId, inventory, equippedItems, onUpdateItem],
  );

  const handleDropOnInventory = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (!draggedItemId) return;
      onUpdateItem(draggedItemId, { equipped_slot: null });
      setDraggedItemId(null);
    },
    [draggedItemId, onUpdateItem],
  );

  const handleEquip = useCallback(
    (itemId: string) => {
      const item = inventory.find((i) => i.id === itemId);
      if (!item) return;
      // Find first available matching slot
      for (const slotDef of EQUIPMENT_SLOTS) {
        if (
          slotDef.accepts.includes(item.item_type) &&
          !equippedItems.has(slotDef.slot)
        ) {
          onUpdateItem(itemId, { equipped_slot: slotDef.slot });
          return;
        }
      }
      // All matching slots taken — swap with first matching
      for (const slotDef of EQUIPMENT_SLOTS) {
        if (slotDef.accepts.includes(item.item_type)) {
          const current = equippedItems.get(slotDef.slot);
          if (current) onUpdateItem(current.id, { equipped_slot: null });
          onUpdateItem(itemId, { equipped_slot: slotDef.slot });
          return;
        }
      }
    },
    [inventory, equippedItems, onUpdateItem],
  );

  const handleUnequip = useCallback(
    (itemId: string) => {
      onUpdateItem(itemId, { equipped_slot: null });
    },
    [onUpdateItem],
  );

  // ── Render ──────────────────────────────────────────────

  return (
    <div className="space-y-4">
      {/* ── Équipement + Détail ── */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Slots d'équipement */}
        <div className="md:col-span-2">
          <ParchmentCard variant="elevated" padding="md">
            <h3
              className="mb-2 text-base font-bold"
              style={{
                fontFamily: '"Cinzel Decorative", serif',
                color: "var(--accent-gold)",
              }}
            >
              ⚔️ Équipement
            </h3>
            <MysticalDivider variant="simple" />
            <EquipmentBody
              equipped={equippedItems}
              dragOverSlot={dragOverSlot}
              draggedItemId={draggedItemId}
              canDropOnSlot={canDropOnSlot}
              onDropSlot={handleDropOnSlot}
              onDragOverSlot={setDragOverSlot}
              onDragLeaveSlot={() => setDragOverSlot(null)}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onClickItem={(id) => setSelectedItemId(id)}
              onUnequip={handleUnequip}
            />
          </ParchmentCard>
        </div>

        {/* Panneau de détail */}
        <div>
          <AnimatePresence mode="wait">
            {selectedItem ? (
              <motion.div
                key={selectedItem.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <ItemDetail
                  item={selectedItem}
                  onEquip={handleEquip}
                  onUnequip={handleUnequip}
                  onClose={() => setSelectedItemId(null)}
                  mode={mode}
                />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <ParchmentCard variant="sunken" padding="md">
                  <p
                    className="text-center text-sm italic"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Sélectionnez un objet pour voir ses détails.
                  </p>
                </ParchmentCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Barre de poids ── */}
      <WeightBar total={totalWeight} max={maxWeight} />

      {/* ── Filtres + Grille d'inventaire ── */}
      <ParchmentCard variant="default" padding="md">
        <div className="mb-3 flex flex-wrap gap-1">
          {availableFilters.map((filter) => {
            const info = TYPE_LABELS[filter] ?? {
              label: filter,
              icon: "📦",
            };
            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter as InventoryFilter)}
                className="rounded-md px-2.5 py-1 text-xs font-bold transition-all"
                style={{
                  fontFamily: '"Spectral", serif',
                  backgroundColor:
                    activeFilter === filter
                      ? "var(--accent-gold)"
                      : "var(--bg-secondary)",
                  color:
                    activeFilter === filter
                      ? "#1a1208"
                      : "var(--text-secondary)",
                  border:
                    activeFilter === filter
                      ? "1px solid var(--accent-gold)"
                      : "1px solid var(--border-light)",
                }}
              >
                {info.icon} {info.label}
              </button>
            );
          })}
        </div>

        {/* Grille d'items (drop zone pour déséquiper) */}
        <div
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnInventory}
        >
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              isSelected={item.id === selectedItemId}
              isDragged={item.id === draggedItemId}
              onClick={() => setSelectedItemId(item.id)}
              onDragStart={(e) => handleDragStart(e, item.id)}
              onDragEnd={handleDragEnd}
            />
          ))}
        </div>

        {filteredItems.length === 0 && (
          <p
            className="mt-4 text-center text-sm italic"
            style={{ color: "var(--text-muted)" }}
          >
            {unequippedItems.length === 0
              ? "Votre sacoche est vide. Le destin n'a encore rien déposé."
              : "Aucun objet de ce type."}
          </p>
        )}
      </ParchmentCard>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// EQUIPMENT BODY — Disposition des slots en forme humanoïde
// ══════════════════════════════════════════════════════════

function EquipmentBody({
  equipped,
  dragOverSlot,
  draggedItemId,
  canDropOnSlot,
  onDropSlot,
  onDragOverSlot,
  onDragLeaveSlot,
  onDragStart,
  onDragEnd,
  onClickItem,
  onUnequip,
}: {
  equipped: Map<EquipmentSlotType, InventoryItem>;
  dragOverSlot: EquipmentSlotType | null;
  draggedItemId: string | null;
  canDropOnSlot: (slot: EquipmentSlotType) => boolean;
  onDropSlot: (slot: EquipmentSlotType) => void;
  onDragOverSlot: (slot: EquipmentSlotType) => void;
  onDragLeaveSlot: () => void;
  onDragStart: (e: DragEvent<HTMLDivElement>, itemId: string) => void;
  onDragEnd: () => void;
  onClickItem: (itemId: string) => void;
  onUnequip: (itemId: string) => void;
}) {
  const renderSlot = (
    slotDef: SlotDef,
    size: "normal" | "small" = "normal",
  ) => {
    const item = equipped.get(slotDef.slot);
    const isOver = dragOverSlot === slotDef.slot;
    const canDrop = canDropOnSlot(slotDef.slot);
    const isDragging = !!draggedItemId;

    const boxSize = size === "small" ? "h-14 w-14" : "h-16 w-16";

    return (
      <div
        key={slotDef.slot}
        className={`${boxSize} relative flex flex-col items-center justify-center rounded-lg border-2 transition-all ${
          isDragging ? "border-dashed" : "border-solid"
        }`}
        style={{
          borderColor:
            isOver && canDrop
              ? "var(--accent-gold)"
              : isOver && !canDrop
                ? "var(--color-danger)"
                : item
                  ? "var(--accent-bronze)"
                  : "var(--border-light)",
          backgroundColor:
            isOver && canDrop
              ? "rgba(201,162,39,0.15)"
              : item
                ? "rgba(201,162,39,0.05)"
                : "var(--bg-secondary)",
          cursor: item ? "grab" : "default",
          boxShadow:
            item?.is_sealed_artifact && item.aura_active
              ? `0 0 12px ${GRADE_COLORS[item.item_grade ?? 5]?.color ?? "#22c55e"}40`
              : "none",
        }}
        onDragOver={(e) => {
          e.preventDefault();
          onDragOverSlot(slotDef.slot);
        }}
        onDragLeave={onDragLeaveSlot}
        onDrop={(e) => {
          e.preventDefault();
          onDropSlot(slotDef.slot);
        }}
      >
        {item ? (
          <div
            draggable
            onDragStart={(e) => onDragStart(e, item.id)}
            onDragEnd={onDragEnd}
            onClick={() => onClickItem(item.id)}
            className="flex h-full w-full flex-col items-center justify-center p-1"
            title={`${item.item_name} — Cliquer pour détails, glisser pour déséquiper`}
          >
            <span className="text-lg leading-none">
              {TYPE_LABELS[item.item_type]?.icon ?? "📦"}
            </span>
            <span
              className="mt-0.5 max-w-full truncate text-center text-[10px] font-bold leading-tight"
              style={{ color: "var(--text-primary)" }}
            >
              {item.item_name}
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center opacity-30">
            <span className="text-base leading-none">{slotDef.icon}</span>
            <span className="mt-0.5 text-[9px] leading-tight">
              {slotDef.label}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mt-3 flex flex-col items-center gap-3">
      {/* Rangée 1 : Tête */}
      <div className="flex justify-center">
        {renderSlot(EQUIPMENT_SLOTS[0])}
      </div>

      {/* Rangée 2 : Arme — Amulette/Torse — Secondaire */}
      <div className="flex w-full max-w-xs items-center justify-between gap-2">
        {renderSlot(EQUIPMENT_SLOTS[2])}
        <div className="flex flex-col items-center gap-1">
          {renderSlot(EQUIPMENT_SLOTS[1], "small")}
          {renderSlot(EQUIPMENT_SLOTS[4])}
        </div>
        {renderSlot(EQUIPMENT_SLOTS[3])}
      </div>

      {/* Rangée 3 : Mains — Ceinture — Anneaux */}
      <div className="flex w-full max-w-xs items-start justify-between gap-2">
        {renderSlot(EQUIPMENT_SLOTS[5])}
        {renderSlot(EQUIPMENT_SLOTS[6])}
        <div className="flex flex-col items-center gap-1">
          {renderSlot(EQUIPMENT_SLOTS[7], "small")}
          {renderSlot(EQUIPMENT_SLOTS[8], "small")}
        </div>
      </div>

      {/* Rangée 4 : Bottes — Artéfact Scellé */}
      <div className="flex justify-center gap-6">
        {renderSlot(EQUIPMENT_SLOTS[9])}
        {renderSlot(EQUIPMENT_SLOTS[10])}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// WEIGHT BAR — Barre de poids avec indicateur visuel
// ══════════════════════════════════════════════════════════

function WeightBar({ total, max }: { total: number; max: number }) {
  const percent = max > 0 ? Math.min((total / max) * 100, 100) : 0;
  const isOverweight = total > max;
  const isWarning = percent > 75 && !isOverweight;

  return (
    <div
      className="rounded-lg border p-2"
      style={{
        borderColor: isOverweight
          ? "var(--color-danger)"
          : "var(--border-light)",
        backgroundColor: "var(--bg-secondary)",
      }}
    >
      <div className="mb-1 flex items-center justify-between text-xs">
        <span
          style={{
            fontFamily: '"Spectral", serif',
            color: "var(--text-secondary)",
          }}
        >
          ⚖️ Charge
        </span>
        <span
          className="font-bold"
          style={{
            fontFamily: '"Spectral", serif',
            color: isOverweight
              ? "var(--color-danger)"
              : isWarning
                ? "#f59e0b"
                : "var(--text-primary)",
          }}
        >
          {total.toFixed(1)} / {max.toFixed(0)} kg
          {isOverweight && " — SURCHARGÉ"}
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full"
        style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percent}%`,
            backgroundColor: isOverweight
              ? "var(--color-danger)"
              : isWarning
                ? "#f59e0b"
                : "var(--accent-gold)",
          }}
        />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ITEM CARD — Carte d'objet dans la grille d'inventaire
// ══════════════════════════════════════════════════════════

function ItemCard({
  item,
  isSelected,
  isDragged,
  onClick,
  onDragStart,
  onDragEnd,
}: {
  item: InventoryItem;
  isSelected: boolean;
  isDragged: boolean;
  onClick: () => void;
  onDragStart: (e: DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
}) {
  const info = TYPE_LABELS[item.item_type] ?? { label: "?", icon: "📦" };
  const gradeInfo =
    item.item_grade !== null ? GRADE_COLORS[item.item_grade] : null;

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className="cursor-grab rounded-lg border p-2 transition-all hover:shadow-md active:cursor-grabbing"
      style={{
        borderColor: isSelected
          ? "var(--accent-gold)"
          : gradeInfo
            ? `${gradeInfo.color}50`
            : "var(--border-light)",
        backgroundColor: isSelected
          ? "rgba(201,162,39,0.1)"
          : "var(--bg-secondary)",
        opacity: isDragged ? 0.4 : 1,
        boxShadow:
          item.is_sealed_artifact && item.aura_active
            ? `0 0 8px ${GRADE_COLORS[item.item_grade ?? 5]?.color ?? "#22c55e"}30`
            : "none",
      }}
    >
      <div className="flex items-start gap-2">
        <span className="text-lg leading-none">{info.icon}</span>
        <div className="min-w-0 flex-1">
          <p
            className="truncate text-sm font-bold"
            style={{
              fontFamily: '"Spectral", serif',
              color: "var(--text-primary)",
            }}
          >
            {item.item_name}
          </p>
          <div className="flex items-center gap-2 text-[10px]">
            <span style={{ color: "var(--text-muted)" }}>
              {item.weight > 0 ? `${item.weight} kg` : "—"}
            </span>
            {gradeInfo && (
              <span style={{ color: gradeInfo.color, fontWeight: 700 }}>
                G{item.item_grade}
              </span>
            )}
          </div>
        </div>
        {item.quantity > 1 && (
          <span
            className="flex-shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold"
            style={{
              backgroundColor: "var(--accent-gold)",
              color: "#1a1208",
            }}
          >
            ×{item.quantity}
          </span>
        )}
      </div>

      {/* Indicateurs spéciaux */}
      {item.is_sealed_artifact && (
        <div
          className="mt-1 flex items-center gap-1 text-[10px]"
          style={{ color: "var(--color-danger)" }}
        >
          <span className={item.aura_active ? "animate-pulse" : ""}>⚠</span>
          <span>
            {item.aura_active ? "Aura active" : "Scellé"}
            {!item.is_properly_sealed && " — MAL SCELLÉ"}
          </span>
        </div>
      )}
      {item.is_formula && (
        <div
          className="mt-1 text-[10px]"
          style={{ color: "var(--accent-bronze)" }}
        >
          📜 Formule Seq.{item.formula_sequence}
        </div>
      )}
      {item.is_currency && (
        <div
          className="mt-1 text-[10px]"
          style={{ color: "var(--accent-gold)" }}
        >
          💰 {item.currency_type}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════
// ITEM DETAIL — Panneau de détails d'un objet sélectionné
// ══════════════════════════════════════════════════════════

function ItemDetail({
  item,
  onEquip,
  onUnequip,
  onClose,
  mode,
}: {
  item: InventoryItem;
  onEquip: (id: string) => void;
  onUnequip: (id: string) => void;
  onClose: () => void;
  mode: "gm" | "player";
}) {
  const info = TYPE_LABELS[item.item_type] ?? { label: "?", icon: "📦" };
  const gradeInfo =
    item.item_grade !== null ? GRADE_COLORS[item.item_grade] : null;
  const pathwayName = item.artifact_pathway_id
    ? ALL_PATHWAYS.find((p) => p.id === item.artifact_pathway_id)?.name
    : null;

  return (
    <ParchmentCard variant="elevated" padding="md">
      {/* En-tête */}
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">{info.icon}</span>
            <h4
              className="truncate text-base font-bold"
              style={{
                fontFamily: '"IM Fell English", serif',
                color: "var(--text-primary)",
              }}
            >
              {item.item_name}
            </h4>
          </div>
          <div className="mt-1 flex flex-wrap gap-2 text-xs">
            <span style={{ color: "var(--text-muted)" }}>{info.label}</span>
            {gradeInfo && (
              <span style={{ color: gradeInfo.color, fontWeight: 700 }}>
                Grade {item.item_grade} — {gradeInfo.label}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="ml-2 rounded p-1 text-sm transition-colors hover:bg-black/10"
          style={{ color: "var(--text-muted)" }}
        >
          ✕
        </button>
      </div>

      <MysticalDivider variant="simple" />

      <div className="mt-3 space-y-3">
        {/* Poids & Quantité */}
        <div
          className="flex justify-between text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          <span>Poids : {item.weight} kg</span>
          <span>Quantité : {item.quantity}</span>
        </div>

        {/* Slot équipé */}
        {item.equipped_slot && (
          <div
            className="rounded px-2 py-1 text-xs"
            style={{
              backgroundColor: "rgba(201,162,39,0.1)",
              color: "var(--accent-gold)",
            }}
          >
            Équipé :{" "}
            {EQUIPMENT_SLOTS.find((s) => s.slot === item.equipped_slot)
              ?.label ?? item.equipped_slot}
          </div>
        )}

        {/* Description */}
        {item.description && (
          <p
            className="text-xs italic"
            style={{ color: "var(--text-muted)", lineHeight: 1.5 }}
          >
            {item.description}
          </p>
        )}

        {/* ── ARTÉFACT SCELLÉ ── */}
        {item.is_sealed_artifact && (
          <div
            className="space-y-1 rounded border p-2"
            style={{
              borderColor: `${GRADE_COLORS[item.item_grade ?? 5]?.color ?? "#22c55e"}40`,
              backgroundColor: `${GRADE_COLORS[item.item_grade ?? 5]?.color ?? "#22c55e"}08`,
            }}
          >
            <p
              className="text-xs font-bold"
              style={{ color: "var(--color-danger)" }}
            >
              ⚠ Artéfact Scellé
            </p>
            {pathwayName && (
              <p className="text-xs" style={{ color: "var(--accent-bronze)" }}>
                Voie : {pathwayName}
              </p>
            )}
            {item.backlash_effect && (
              <p className="text-xs" style={{ color: "var(--color-danger)" }}>
                Backlash : {item.backlash_effect}
              </p>
            )}
            <div className="flex gap-3 text-xs">
              <span
                style={{
                  color: item.is_properly_sealed
                    ? "#4ade80"
                    : "var(--color-danger)",
                }}
              >
                {item.is_properly_sealed ? "✓ Scellé" : "✗ Mal scellé"}
              </span>
              <span
                style={{
                  color: item.aura_active
                    ? "var(--color-danger)"
                    : "var(--text-muted)",
                }}
              >
                Aura : {item.aura_active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        )}

        {/* ── FORMULE ── */}
        {item.is_formula && item.formula_ingredients.length > 0 && (
          <div className="space-y-1">
            <p
              className="text-xs font-bold"
              style={{ color: "var(--accent-bronze)" }}
            >
              📜 Formule — Séquence {item.formula_sequence}
            </p>
            {item.formula_ingredients.map((ing, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-xs"
                style={{
                  color: ing.obtained
                    ? "var(--text-primary)"
                    : "var(--text-muted)",
                }}
              >
                <span>{ing.obtained ? "✅" : "❌"}</span>
                <span
                  style={{
                    textDecoration: ing.obtained ? "line-through" : "none",
                  }}
                >
                  {ing.name}
                </span>
                {ing.quantity > 1 && <span>×{ing.quantity}</span>}
              </div>
            ))}
          </div>
        )}

        {/* ── LIVRE ── */}
        {item.is_readable && (
          <div className="space-y-1">
            <p
              className="text-xs font-bold"
              style={{ color: "var(--accent-bronze)" }}
            >
              📖 Livre — Langue : {item.book_language}
            </p>
            {item.book_content && (
              <p
                className="max-h-24 overflow-auto text-xs"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: '"IM Fell English", serif',
                  lineHeight: 1.5,
                }}
              >
                {item.book_content}
              </p>
            )}
          </div>
        )}

        {/* ── EFFETS ── */}
        {item.effects && item.effects.length > 0 && (
          <div className="space-y-1">
            <p
              className="text-xs font-bold"
              style={{ color: "var(--accent-gold)" }}
            >
              ✨ Effets
            </p>
            {item.effects.map((eff: ItemEffect, i: number) => (
              <div
                key={i}
                className="flex items-start gap-1.5 text-xs"
                style={{
                  color:
                    eff.type === "curse" || eff.type === "backlash"
                      ? "var(--color-danger)"
                      : "var(--text-secondary)",
                }}
              >
                <span>{EFFECT_ICONS[eff.type] ?? "•"}</span>
                <span>{eff.description}</span>
                {eff.stat && eff.value && (
                  <span className="ml-auto font-bold">
                    {eff.value > 0 ? "+" : ""}
                    {eff.value} {eff.stat}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── MONNAIE ── */}
        {item.is_currency && (
          <div
            className="text-xs font-bold"
            style={{ color: "var(--accent-gold)" }}
          >
            💰 {item.quantity}{" "}
            {item.currency_type === "pounds"
              ? "Livres"
              : item.currency_type === "soles"
                ? "Soles"
                : "Pennies"}
          </div>
        )}

        {/* ── Actions ── */}
        <div className="flex flex-wrap gap-2 pt-1">
          {item.equipped_slot ? (
            <GoldenButton
              variant="secondary"
              size="sm"
              onClick={() => onUnequip(item.id)}
            >
              Déséquiper
            </GoldenButton>
          ) : (
            <GoldenButton
              variant="primary"
              size="sm"
              onClick={() => onEquip(item.id)}
            >
              Équiper
            </GoldenButton>
          )}
        </div>
      </div>
    </ParchmentCard>
  );
}
