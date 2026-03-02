"use client";

// ═══════════════════════════════════════════════════════════
// NotificationCenter — Centre de notifications en temps réel
// Affiche les toast notifications pour les événements :
// murmures du MJ, tours de combat, résultats de rituels,
// changements de lune, alertes système.
// ═══════════════════════════════════════════════════════════

import {
  useState,
  useCallback,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Types ────────────────────────────────────────────

export type NotificationType =
  | "whisper"
  | "vision"
  | "combat"
  | "ritual"
  | "moon"
  | "system"
  | "lore"
  | "danger";

export interface GameNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: number;
  duration?: number; // ms, 0 = permanent
  dismissed?: boolean;
}

// ── Styles par type ──────────────────────────────────

const NOTIFICATION_STYLES: Record<
  NotificationType,
  {
    icon: string;
    borderColor: string;
    bgColor: string;
    titleColor: string;
  }
> = {
  whisper: {
    icon: "👁",
    borderColor: "rgba(139,109,63,0.8)",
    bgColor: "rgba(30,24,15,0.95)",
    titleColor: "#c9a227",
  },
  vision: {
    icon: "🔮",
    borderColor: "rgba(120,80,200,0.8)",
    bgColor: "rgba(25,15,45,0.95)",
    titleColor: "#a78bfa",
  },
  combat: {
    icon: "⚔",
    borderColor: "rgba(220,50,50,0.8)",
    bgColor: "rgba(40,10,10,0.95)",
    titleColor: "#ef4444",
  },
  ritual: {
    icon: "🕯",
    borderColor: "rgba(160,120,40,0.8)",
    bgColor: "rgba(35,25,10,0.95)",
    titleColor: "#fbbf24",
  },
  moon: {
    icon: "🌙",
    borderColor: "rgba(100,100,180,0.8)",
    bgColor: "rgba(15,15,35,0.95)",
    titleColor: "#818cf8",
  },
  system: {
    icon: "⚙",
    borderColor: "rgba(100,100,100,0.8)",
    bgColor: "rgba(20,20,20,0.95)",
    titleColor: "#9ca3af",
  },
  lore: {
    icon: "📖",
    borderColor: "rgba(139,109,63,0.8)",
    bgColor: "rgba(30,24,15,0.95)",
    titleColor: "#d4a537",
  },
  danger: {
    icon: "⚠",
    borderColor: "rgba(200,30,30,0.9)",
    bgColor: "rgba(50,5,5,0.95)",
    titleColor: "#ff4444",
  },
};

// ── Context ──────────────────────────────────────────

interface NotificationContextValue {
  notifications: GameNotification[];
  addNotification: (
    notification: Omit<GameNotification, "id" | "timestamp">,
  ) => void;
  dismissNotification: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(
  null,
);

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error(
      "useNotifications must be used within NotificationProvider",
    );
  return ctx;
}

// ── Provider ─────────────────────────────────────────

const MAX_VISIBLE = 5;
const DEFAULT_DURATION = 5000;

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<GameNotification[]>([]);

  const addNotification = useCallback(
    (partial: Omit<GameNotification, "id" | "timestamp">) => {
      const notification: GameNotification = {
        ...partial,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
      };

      setNotifications((prev) => [notification, ...prev].slice(0, 30));

      const duration = partial.duration ?? DEFAULT_DURATION;
      if (duration > 0) {
        setTimeout(() => {
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === notification.id ? { ...n, dismissed: true } : n,
            ),
          );
        }, duration);
      }
    },
    [],
  );

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, dismissed: true } : n)),
    );
  }, []);

  const clearAll = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, dismissed: true })));
  }, []);

  const visibleNotifications = notifications
    .filter((n) => !n.dismissed)
    .slice(0, MAX_VISIBLE);

  return (
    <NotificationContext.Provider
      value={{ notifications, addNotification, dismissNotification, clearAll }}
    >
      {children}

      {/* Toast Container */}
      <div
        className="pointer-events-none fixed right-4 top-4 z-[60] flex w-80 flex-col gap-2"
        aria-live="polite"
      >
        <AnimatePresence>
          {visibleNotifications.map((notification) => (
            <NotificationToast
              key={notification.id}
              notification={notification}
              onDismiss={() => dismissNotification(notification.id)}
            />
          ))}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
}

// ── Toast individuel ─────────────────────────────────

function NotificationToast({
  notification,
  onDismiss,
}: {
  notification: GameNotification;
  onDismiss: () => void;
}) {
  const style = NOTIFICATION_STYLES[notification.type];

  return (
    <motion.div
      className="pointer-events-auto cursor-pointer rounded-lg border p-3 shadow-lg"
      style={{
        borderColor: style.borderColor,
        backgroundColor: style.bgColor,
        backdropFilter: "blur(8px)",
        boxShadow: `0 4px 20px ${style.borderColor}`,
      }}
      initial={{ opacity: 0, x: 60, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      onClick={onDismiss}
    >
      <div className="flex items-start gap-2">
        <span className="text-lg">{style.icon}</span>
        <div className="flex-1">
          <p
            className="text-xs font-bold"
            style={{ fontFamily: '"Spectral", serif', color: style.titleColor }}
          >
            {notification.title}
          </p>
          <p
            className="mt-0.5 text-xs leading-relaxed"
            style={{
              fontFamily: '"IM Fell English", serif',
              color: "rgba(240,230,208,0.8)",
            }}
          >
            {notification.message}
          </p>
        </div>
        <button
          className="text-xs opacity-40 hover:opacity-80"
          style={{ color: "rgba(240,230,208,0.6)" }}
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
        >
          ✕
        </button>
      </div>
    </motion.div>
  );
}

// ── Panneau d'historique (optionnel, affichable dans un onglet) ─

export function NotificationHistory() {
  const { notifications, clearAll } = useNotifications();

  const allNotifs = [...notifications].sort(
    (a, b) => b.timestamp - a.timestamp,
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4
          className="text-sm font-bold"
          style={{
            fontFamily: '"Spectral", serif',
            color: "var(--accent-gold)",
          }}
        >
          Historique ({allNotifs.length})
        </h4>
        {allNotifs.length > 0 && (
          <button
            onClick={clearAll}
            className="text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            Tout effacer
          </button>
        )}
      </div>

      <div className="max-h-60 space-y-1 overflow-y-auto">
        {allNotifs.map((n) => {
          const style = NOTIFICATION_STYLES[n.type];
          const timeStr = new Date(n.timestamp).toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <div
              key={n.id}
              className="flex items-start gap-2 rounded border p-2 text-xs"
              style={{
                borderColor: "var(--border-light)",
                backgroundColor: "var(--bg-secondary)",
                opacity: n.dismissed ? 0.5 : 1,
              }}
            >
              <span>{style.icon}</span>
              <div className="flex-1">
                <span style={{ color: style.titleColor, fontWeight: "bold" }}>
                  {n.title}
                </span>
                <span style={{ color: "var(--text-muted)" }}>
                  {" "}
                  — {n.message}
                </span>
              </div>
              <span
                style={{ color: "var(--text-muted)", whiteSpace: "nowrap" }}
              >
                {timeStr}
              </span>
            </div>
          );
        })}
      </div>

      {allNotifs.length === 0 && (
        <p
          className="py-4 text-center text-xs italic"
          style={{ color: "var(--text-muted)" }}
        >
          Aucune notification.
        </p>
      )}
    </div>
  );
}
