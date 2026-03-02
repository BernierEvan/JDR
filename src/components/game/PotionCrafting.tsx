"use client";

// ═══════════════════════════════════════════════════════════
// PotionCrafting — Système de création de potions Beyonder
// Inclut : sélection de formule, collecte d'ingrédients,
// préparation rituelle et tracking de digestion.
// ═══════════════════════════════════════════════════════════

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParchmentCard, GoldenButton, MysticalDivider } from "@/components/ui";
import { getSequenceName, ALL_PATHWAYS } from "@/data/pathways";
import type { InventoryItem, FormulaIngredient, Character } from "@/types/game";

interface PotionCraftingProps {
  character: Character;
  inventory: InventoryItem[];
  onConsume: (formulaId: string) => void;
  onToggleIngredient: (
    formulaId: string,
    ingredientIdx: number,
    obtained: boolean,
  ) => void;
  onStartDigestion: (formulaId: string) => void;
  mode: "gm" | "player";
}

type CraftView = "formulas" | "preparation" | "digestion";

const DIGESTION_METHODS = [
  {
    key: "acting",
    label: "Acting (Jeu de rôle)",
    icon: "🎭",
    desc: "Agir selon le rôle de la Séquence. Méthode la plus sûre.",
  },
  {
    key: "meditation",
    label: "Méditation",
    icon: "🧘",
    desc: "Concentration et introspection (risque de corruption modéré).",
  },
  {
    key: "combat",
    label: "Combat & Utilisation",
    icon: "⚔️",
    desc: "Employer les pouvoirs en combat (rapide mais dangereux).",
  },
  {
    key: "ritual",
    label: "Rituel Spécial",
    icon: "🔮",
    desc: "Accélérer la digestion via un rituel (requiert composants).",
  },
] as const;

export default function PotionCrafting({
  character,
  inventory,
  onConsume,
  onToggleIngredient,
  onStartDigestion,
  mode,
}: PotionCraftingProps) {
  const [view, setView] = useState<CraftView>("formulas");
  const [selectedFormulaId, setSelectedFormulaId] = useState<string | null>(
    null,
  );

  // Filtrer les formules et potions
  const formulas = useMemo(
    () => inventory.filter((item) => item.is_formula),
    [inventory],
  );
  const potions = useMemo(
    () => inventory.filter((item) => item.item_type === "potion"),
    [inventory],
  );

  const selectedFormula =
    formulas.find((f) => f.id === selectedFormulaId) ?? null;

  const pathwayName = useMemo(() => {
    if (!selectedFormula?.artifact_pathway_id) return null;
    return (
      ALL_PATHWAYS.find((p) => p.id === selectedFormula.artifact_pathway_id)
        ?.name ?? null
    );
  }, [selectedFormula]);

  return (
    <div className="space-y-4">
      {/* Navigation */}
      <div
        className="flex gap-2 rounded-lg border p-1"
        style={{
          borderColor: "var(--border-light)",
          backgroundColor: "var(--bg-secondary)",
        }}
      >
        {[
          {
            key: "formulas" as CraftView,
            label: "📜 Formules",
            count: formulas.length,
          },
          {
            key: "preparation" as CraftView,
            label: "⚗️ Préparation",
            count: potions.length,
          },
          {
            key: "digestion" as CraftView,
            label: "🔥 Digestion",
            count: character.potion_consumed ? 1 : 0,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setView(tab.key)}
            className="flex-1 rounded px-3 py-1.5 text-xs font-bold transition-all"
            style={{
              fontFamily: '"Spectral", serif',
              backgroundColor:
                view === tab.key ? "var(--accent-gold)" : "transparent",
              color: view === tab.key ? "#1a1208" : "var(--text-secondary)",
            }}
          >
            {tab.label}{" "}
            {tab.count > 0 && (
              <span className="ml-1 opacity-60">({tab.count})</span>
            )}
          </button>
        ))}
      </div>

      {/* Contenu */}
      <AnimatePresence mode="wait">
        {view === "formulas" && (
          <motion.div
            key="formulas"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <FormulasView
              formulas={formulas}
              selectedFormulaId={selectedFormulaId}
              onSelectFormula={setSelectedFormulaId}
              selectedFormula={selectedFormula}
              pathwayName={pathwayName}
              onToggleIngredient={onToggleIngredient}
              mode={mode}
            />
          </motion.div>
        )}
        {view === "preparation" && (
          <motion.div
            key="preparation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <PreparationView
              formulas={formulas}
              potions={potions}
              character={character}
              onConsume={onConsume}
              mode={mode}
            />
          </motion.div>
        )}
        {view === "digestion" && (
          <motion.div
            key="digestion"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <DigestionView
              character={character}
              onStartDigestion={onStartDigestion}
              selectedFormulaId={selectedFormulaId}
              mode={mode}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Formules ─────────────────────────────────────────────

function FormulasView({
  formulas,
  selectedFormulaId,
  onSelectFormula,
  selectedFormula,
  pathwayName,
  onToggleIngredient,
  mode,
}: {
  formulas: InventoryItem[];
  selectedFormulaId: string | null;
  onSelectFormula: (id: string | null) => void;
  selectedFormula: InventoryItem | null;
  pathwayName: string | null;
  onToggleIngredient: (
    formulaId: string,
    ingredientIdx: number,
    obtained: boolean,
  ) => void;
  mode: "gm" | "player";
}) {
  if (formulas.length === 0) {
    return (
      <ParchmentCard variant="sunken" padding="lg">
        <p
          className="text-center text-sm italic"
          style={{ color: "var(--text-muted)" }}
        >
          Aucune formule en votre possession. Cherchez dans les bibliothèques,
          auprès d&apos;organisations secrètes, ou prenez-en à vos ennemis.
        </p>
      </ParchmentCard>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {/* Liste des formules */}
      <div className="space-y-2">
        {formulas.map((formula) => {
          const allObtained =
            formula.formula_ingredients.length > 0 &&
            formula.formula_ingredients.every((i) => i.obtained);
          return (
            <button
              key={formula.id}
              onClick={() =>
                onSelectFormula(
                  formula.id === selectedFormulaId ? null : formula.id,
                )
              }
              className="w-full rounded border p-3 text-left transition-all"
              style={{
                borderColor:
                  formula.id === selectedFormulaId
                    ? "var(--accent-gold)"
                    : "var(--border-light)",
                backgroundColor:
                  formula.id === selectedFormulaId
                    ? "rgba(201,162,39,0.08)"
                    : "var(--bg-secondary)",
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-sm font-bold"
                  style={{
                    fontFamily: '"IM Fell English", serif',
                    color: "var(--text-primary)",
                  }}
                >
                  {formula.item_name}
                </span>
                <span
                  className="text-xs"
                  style={{
                    color: allObtained ? "#4ade80" : "var(--text-muted)",
                  }}
                >
                  {allObtained
                    ? "✓ Prête"
                    : `${formula.formula_ingredients.filter((i) => i.obtained).length}/${formula.formula_ingredients.length}`}
                </span>
              </div>
              {formula.formula_sequence && (
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  Séquence {formula.formula_sequence}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Détail de la formule sélectionnée */}
      {selectedFormula && (
        <ParchmentCard variant="elevated" padding="md">
          <h3
            className="mb-1 text-base font-bold"
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--accent-gold)",
            }}
          >
            {selectedFormula.item_name}
          </h3>
          {pathwayName && (
            <p
              className="mb-2 text-xs"
              style={{ color: "var(--accent-bronze)" }}
            >
              Voie : {pathwayName} — Séquence {selectedFormula.formula_sequence}
            </p>
          )}
          {selectedFormula.description && (
            <p
              className="mb-3 text-xs italic"
              style={{ color: "var(--text-muted)" }}
            >
              {selectedFormula.description}
            </p>
          )}

          <MysticalDivider variant="simple" />

          <h4
            className="mb-2 mt-3 text-xs font-bold uppercase"
            style={{ color: "var(--text-secondary)" }}
          >
            Ingrédients requis
          </h4>
          <div className="space-y-2">
            {selectedFormula.formula_ingredients.map((ingredient, idx) => (
              <IngredientRow
                key={idx}
                ingredient={ingredient}
                onToggle={(obtained) =>
                  onToggleIngredient(selectedFormula.id, idx, obtained)
                }
                editable={mode === "gm"}
              />
            ))}
          </div>
        </ParchmentCard>
      )}
    </div>
  );
}

// ── Ligne d'ingrédient ───────────────────────────────────

function IngredientRow({
  ingredient,
  onToggle,
  editable,
}: {
  ingredient: FormulaIngredient;
  onToggle: (obtained: boolean) => void;
  editable: boolean;
}) {
  return (
    <div
      className="flex items-center gap-2 rounded p-2 text-sm"
      style={{ backgroundColor: "var(--bg-secondary)" }}
    >
      {editable ? (
        <input
          type="checkbox"
          checked={ingredient.obtained}
          onChange={(e) => onToggle(e.target.checked)}
          className="h-4 w-4"
        />
      ) : (
        <span className="text-sm">{ingredient.obtained ? "✅" : "❌"}</span>
      )}
      <span
        style={{
          color: ingredient.obtained
            ? "var(--text-primary)"
            : "var(--text-muted)",
          textDecoration: ingredient.obtained ? "line-through" : "none",
        }}
      >
        {ingredient.name}
      </span>
      {ingredient.quantity > 1 && (
        <span
          className="ml-auto text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          ×{ingredient.quantity}
        </span>
      )}
    </div>
  );
}

// ── Préparation ──────────────────────────────────────────

function PreparationView({
  formulas,
  potions,
  character,
  onConsume,
  mode,
}: {
  formulas: InventoryItem[];
  potions: InventoryItem[];
  character: Character;
  onConsume: (formulaId: string) => void;
  mode: "gm" | "player";
}) {
  const readyFormulas = formulas.filter(
    (f) =>
      f.formula_ingredients.length > 0 &&
      f.formula_ingredients.every((i) => i.obtained),
  );

  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h3
        className="mb-4 text-lg"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        ⚗️ Table de Préparation
      </h3>

      {/* Potions prêtes à consommer */}
      {potions.length > 0 && (
        <div className="mb-4">
          <h4
            className="mb-2 text-xs font-bold uppercase"
            style={{ color: "var(--text-secondary)" }}
          >
            Potions disponibles
          </h4>
          <div className="space-y-2">
            {potions.map((potion) => (
              <div
                key={potion.id}
                className="flex items-center justify-between rounded border p-3"
                style={{
                  borderColor: "var(--border-light)",
                  backgroundColor: "var(--bg-secondary)",
                }}
              >
                <div>
                  <p
                    className="text-sm font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {potion.item_name}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {potion.description ?? "Potion de Beyonder"}
                  </p>
                </div>
                {mode === "gm" && !character.potion_consumed && (
                  <GoldenButton
                    variant="secondary"
                    size="sm"
                    onClick={() => onConsume(potion.id)}
                  >
                    Consommer
                  </GoldenButton>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <MysticalDivider variant="ornate" />

      {/* Formules complètes */}
      <div className="mt-4">
        <h4
          className="mb-2 text-xs font-bold uppercase"
          style={{ color: "var(--text-secondary)" }}
        >
          Formules complètes (ingrédients rassemblés)
        </h4>
        {readyFormulas.length === 0 ? (
          <p
            className="text-center text-xs italic"
            style={{ color: "var(--text-muted)" }}
          >
            Aucune formule prête. Collectez tous les ingrédients d&apos;abord.
          </p>
        ) : (
          <div className="space-y-2">
            {readyFormulas.map((formula) => (
              <div
                key={formula.id}
                className="flex items-center justify-between rounded border p-3"
                style={{
                  borderColor: "#4ade8040",
                  backgroundColor: "rgba(74,222,128,0.05)",
                }}
              >
                <div>
                  <p
                    className="text-sm font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {formula.item_name}
                  </p>
                  <p className="text-xs" style={{ color: "#4ade80" }}>
                    Tous les ingrédients rassemblés
                  </p>
                </div>
                {mode === "gm" && (
                  <GoldenButton
                    variant="primary"
                    size="sm"
                    onClick={() => onConsume(formula.id)}
                  >
                    Préparer & Consommer
                  </GoldenButton>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Avertissement si potion déjà consommée */}
      {character.potion_consumed && (
        <div
          className="mt-4 rounded border p-3"
          style={{
            borderColor: "var(--color-danger)",
            backgroundColor: "rgba(220,38,38,0.1)",
          }}
        >
          <p
            className="text-xs font-bold"
            style={{ color: "var(--color-danger)" }}
          >
            ⚠️ Potion déjà consommée — digestion en cours (
            {character.digestion_progress}%). Consommer une autre potion
            causerait une perte de contrôle.
          </p>
        </div>
      )}
    </ParchmentCard>
  );
}

// ── Digestion ────────────────────────────────────────────

function DigestionView({
  character,
  onStartDigestion,
  selectedFormulaId,
  mode,
}: {
  character: Character;
  onStartDigestion: (formulaId: string) => void;
  selectedFormulaId: string | null;
  mode: "gm" | "player";
}) {
  const [selectedMethod, setSelectedMethod] = useState<string>("acting");

  if (!character.potion_consumed) {
    return (
      <ParchmentCard variant="sunken" padding="lg">
        <p
          className="text-center text-sm italic"
          style={{ color: "var(--text-muted)" }}
        >
          Aucune potion en cours de digestion. Consommez une potion
          d&apos;abord.
        </p>
      </ParchmentCard>
    );
  }

  return (
    <ParchmentCard variant="elevated" padding="lg">
      <h3
        className="mb-4 text-lg"
        style={{
          fontFamily: '"Cinzel Decorative", serif',
          color: "var(--accent-gold)",
        }}
      >
        🔥 Digestion en Cours
      </h3>

      {/* Jauge de digestion */}
      <div className="mb-4">
        <div
          className="mb-1 flex justify-between text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          <span>Progrès de digestion</span>
          <span
            style={{
              fontFamily: '"Cinzel Decorative", serif',
              color: "var(--accent-gold)",
            }}
          >
            {character.digestion_progress}%
          </span>
        </div>
        <div
          className="h-4 overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--bg-tertiary)" }}
        >
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${character.digestion_progress}%` }}
            transition={{
              duration: 1,
              ease: [0.65, 0, 0.35, 1] as [number, number, number, number],
            }}
            style={{
              background:
                character.digestion_progress >= 100
                  ? "linear-gradient(90deg, #4ade80, #22c55e)"
                  : character.digestion_progress >= 60
                    ? "linear-gradient(90deg, var(--accent-gold), var(--accent-bronze))"
                    : "linear-gradient(90deg, #ef4444, var(--accent-gold))",
            }}
          />
        </div>

        {character.digestion_progress >= 100 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-2 text-center text-sm font-bold"
            style={{ color: "#4ade80" }}
          >
            ✨ Digestion complète ! Le personnage est prêt à avancer.
          </motion.p>
        )}
      </div>

      <MysticalDivider variant="rune" />

      {/* Méthodes de digestion */}
      <h4
        className="mb-2 mt-4 text-xs font-bold uppercase"
        style={{ color: "var(--text-secondary)" }}
      >
        Méthode d&apos;accélération
      </h4>
      <div className="mb-4 space-y-2">
        {DIGESTION_METHODS.map((method) => (
          <button
            key={method.key}
            onClick={() => setSelectedMethod(method.key)}
            className="flex w-full items-start gap-3 rounded border p-3 text-left transition-all"
            style={{
              borderColor:
                selectedMethod === method.key
                  ? "var(--accent-gold)"
                  : "var(--border-light)",
              backgroundColor:
                selectedMethod === method.key
                  ? "rgba(201,162,39,0.08)"
                  : "var(--bg-secondary)",
            }}
          >
            <span className="text-lg">{method.icon}</span>
            <div>
              <p
                className="text-sm font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                {method.label}
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {method.desc}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Risques mentaux */}
      <div
        className="mb-4 rounded border p-3"
        style={{
          borderColor: "rgba(168,85,247,0.3)",
          backgroundColor: "rgba(168,85,247,0.05)",
        }}
      >
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          <strong>Stabilité mentale :</strong>{" "}
          <span
            style={{
              color:
                character.mental_stability < 30
                  ? "var(--color-danger)"
                  : character.mental_stability < 60
                    ? "#fbbf24"
                    : "#4ade80",
            }}
          >
            {character.mental_stability}%
          </span>
        </p>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          <strong>Corruption :</strong>{" "}
          <span
            style={{
              color:
                character.corruption > 70
                  ? "var(--color-danger)"
                  : character.corruption > 40
                    ? "#fbbf24"
                    : "#4ade80",
            }}
          >
            {character.corruption}%
          </span>
        </p>
        {character.mental_stability < 30 && (
          <p
            className="mt-1 text-xs font-bold"
            style={{ color: "var(--color-danger)" }}
          >
            ⚠️ Risque élevé de perte de contrôle !
          </p>
        )}
      </div>

      {/* Journal d'acting */}
      {selectedMethod === "acting" && (
        <div className="mb-4">
          <label
            className="mb-1 block text-xs font-bold"
            style={{ color: "var(--text-secondary)" }}
          >
            Journal d&apos;Acting
          </label>
          <p
            className="rounded border p-3 text-xs"
            style={{
              borderColor: "var(--border-light)",
              backgroundColor: "var(--bg-secondary)",
              color: "var(--text-muted)",
              fontFamily: '"IM Fell English", serif',
              minHeight: 60,
              whiteSpace: "pre-wrap",
            }}
          >
            {character.acting_journal || "Aucune note d'acting pour le moment."}
          </p>
        </div>
      )}

      {/* Action */}
      {mode === "gm" && selectedFormulaId && (
        <GoldenButton
          variant="primary"
          size="md"
          className="w-full"
          onClick={() => onStartDigestion(selectedFormulaId)}
        >
          Progresser la Digestion (+10%)
        </GoldenButton>
      )}
    </ParchmentCard>
  );
}
