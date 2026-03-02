"use client";

// ═══════════════════════════════════════════════════════════
// CLIENT PROVIDERS — Beyonder's Path
// Wrapper client-side pour les Context Providers React
// (NotificationProvider, etc.) utilisés dans le layout.
// ═══════════════════════════════════════════════════════════

import { NotificationProvider } from "@/components/game/NotificationCenter";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <NotificationProvider>{children}</NotificationProvider>;
}
