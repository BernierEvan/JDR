// ═══════════════════════════════════════════════════════════
// Génère seed_pathways.sql depuis src/data/pathways.ts
// Usage : npx tsx supabase/generate_seed_pathways.ts
// ═══════════════════════════════════════════════════════════

import { ALL_PATHWAYS } from "../src/data/pathways";
import { writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

function esc(str: string | null | undefined): string {
  if (str === null || str === undefined) return "NULL";
  // Dollar-quoting avoids all single-quote escaping
  return `$$${str}$$`;
}

let sql = "";
sql += "-- ═══════════════════════════════════════════════════════════\n";
sql += "-- SEED : Table pathways — Les 22 Voies Beyonder Standard\n";
sql += "-- Généré automatiquement depuis src/data/pathways.ts\n";
sql += "-- À exécuter dans le SQL Editor de Supabase\n";
sql += "-- ═══════════════════════════════════════════════════════════\n\n";

for (const p of ALL_PATHWAYS) {
  const adj =
    p.adjacent_pathway_ids.length > 0
      ? `ARRAY[${p.adjacent_pathway_ids.join(", ")}]`
      : "ARRAY[]::integer[]";

  // JSON.stringify produces valid JSON; escape single quotes for SQL wrapper
  const seqJson = JSON.stringify(p.sequences).replace(/'/g, "''");

  sql += `-- ${p.id} — ${p.name}\n`;
  sql += `INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)\n`;
  sql += `VALUES (\n`;
  sql += `  ${p.id},\n`;
  sql += `  ${esc(p.name)},\n`;
  sql += `  ${esc(p.god_name)},\n`;
  sql += `  ${esc(p.domain)},\n`;
  sql += `  '${p.color_hex}',\n`;
  sql += `  ${adj},\n`;
  sql += `  ${esc(p.description)},\n`;
  sql += `  '${seqJson}'::jsonb\n`;
  sql += `)\nON CONFLICT (id) DO UPDATE SET\n`;
  sql += `  name = EXCLUDED.name,\n`;
  sql += `  god_name = EXCLUDED.god_name,\n`;
  sql += `  domain = EXCLUDED.domain,\n`;
  sql += `  color_hex = EXCLUDED.color_hex,\n`;
  sql += `  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,\n`;
  sql += `  description = EXCLUDED.description,\n`;
  sql += `  sequences = EXCLUDED.sequences;\n\n`;
}

sql += "-- Reset de la séquence d'ID\n";
sql +=
  "SELECT setval('pathways_id_seq', (SELECT MAX(id) FROM pathways), true);\n";

const outFile = resolve(__dirname, "seed_pathways.sql");
writeFileSync(outFile, sql, "utf-8");
console.log(
  `✅ seed_pathways.sql généré (${ALL_PATHWAYS.length} voies, ${(sql.length / 1024).toFixed(1)} KB)`,
);
