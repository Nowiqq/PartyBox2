// =============================================================================
// GameCard.tsx — Karta trybu gry na ekranie głównym
//
// Każdy tryb gry ma swój kolor, tytuł, ikonę i opis.
// Aby zmienić wygląd kart, edytuj obiekt GAME_CONFIG poniżej.
// Aby zmienić kolory, edytuj src/tokens.css.
// =============================================================================

import { motion } from "framer-motion";
import { Users } from "lucide-react";
import type { GameMode } from "@/data/questions";

interface GameCardProps {
  mode: GameMode;
  onSelect: (mode: GameMode) => void;
  index?: number;
}

// =============================================================================
// KONFIGURACJA KART — edytuj tutaj aby zmienić treść i wygląd
// =============================================================================
const GAME_CONFIG: Record<GameMode, {
  title: string;        // Pierwsza linia tytułu (wielkie litery)
  titleLine2?: string;  // Opcjonalna druga linia tytułu
  subtitle: string;     // Krótki opis trybu
  iconPath: string;     // Plik SVG z folderu /public (np. "/ogien.svg")
  bgColor: string;      // Kolor tła karty — zmień lub użyj var(--brand-xxx)
  playerRange: string;  // Zakres liczby graczy (wyświetlany jako "2-10 osób")
  ageRating?: string;   // Opcjonalne oznaczenie wiekowe
}> = {

  "truth-or-dare": {
    title:      "PRAWDA CZY",
    titleLine2: "WYZWANIE",
    subtitle:   "Wyjaw sekrety lub zmierz się z wyzwaniem",
    iconPath:   "/ogien.svg",        // 🔥 Zamień plik jeśli chcesz inną ikonę
    bgColor:    "var(--brand-red)",  // Kolor z tokens.css
    playerRange: "2-10",
    ageRating:  "18+",
  },

  "never-have-i-ever": {
    title:   "CZÓŁKO",
    subtitle: "Przyłóż telefon do czoła i zgaduj hasła!",
    iconPath: "/buzka.svg",
    bgColor:  "var(--brand-yellow)",
    playerRange: "2-10",
    ageRating: "18+",
  },

  "drink-if": {
    title:   "WYPIJ SHOTA JEŚLI...",
    subtitle: "Pij, jeśli to Cię dotyczy",
    iconPath: "/shot.svg",
    bgColor:  "var(--brand-teal)",
    playerRange: "2-12",
    ageRating: "18+",
  },
};

// =============================================================================
// KOMPONENTY POMOCNICZE
// =============================================================================

/** Ikona trybu gry — plik SVG z folderu /public */
const GameIcon = ({ src }: { src: string }) => (
  <img
    src={src}
    alt="icon"
    style={{ width: 56, height: 56, flexShrink: 0, objectFit: "contain" }}
  />
);

/** Tło całej aplikacji — plik SVG z folderu /public */
export const TloSVG = () => (
  <img
    src="/tlo.svg"
    alt="background"
    style={{
      position:  "fixed",
      inset:     0,
      width:     "100%",
      height:    "100%",
      zIndex:    0,
      objectFit: "cover",
    }}
  />
);

// =============================================================================
// KOMPONENT GŁÓWNY
// =============================================================================

export default function GameCard({ mode, onSelect, index = 0 }: GameCardProps) {
  const config = GAME_CONFIG[mode];

  return (
    <motion.button
      onClick={() => onSelect(mode)}
      className="w-full text-left"
      style={{
        // Kolor tła z konfiguracji powyżej
        backgroundColor: config.bgColor,
        borderRadius:    "var(--radius-lg)",   // 24px z tokens.css
        padding:         "20px 20px 16px 20px",
        minHeight:       "120px",
        display:         "flex",
        flexDirection:   "column",
        gap:             "10px",
        border:          "none",
        cursor:          "pointer",
        position:        "relative",
        overflow:        "hidden",
        zIndex:          1,
      }}
      // Animacja naciśnięcia
      whileTap={{ scale: 0.97 }}
      // Animacja wejścia — karty wlatują jedna po drugiej
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type:      "spring",
        stiffness: 260,
        damping:   22,
        delay:     index * 0.12,   // Każda karta z opóźnieniem
      }}
    >
      {/* ── Górna część: ikona + tytuł + opis ─────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>

        <GameIcon src={config.iconPath} />

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Tytuł trybu (Omnes Bold Italic, ciemny) */}
          <h2
            style={{
              margin:        0,
              fontFamily:    "var(--font-family)",
              fontWeight:    "var(--font-weight-ui)",   /* 700 = Bold */
              fontStyle:     "italic",
              fontSize:      "var(--font-size-lg)",     /* 19px */
              lineHeight:    1.15,
              color:         "var(--color-text-on-brand)",
              textTransform: "uppercase",
              letterSpacing: "0.01em",
            }}
          >
            {config.title}
            {config.titleLine2 && <><br />{config.titleLine2}</>}
          </h2>

          {/* Krótki opis trybu */}
          <p
            style={{
              margin:     "5px 0 0 0",
              fontFamily: "var(--font-family)",
              fontWeight: "var(--font-weight-body)",   /* 500 = Medium */
              fontStyle:  "normal",
              fontSize:   "var(--font-size-sm)",       /* 12px */
              lineHeight: 1.35,
              color:      "var(--color-text-on-brand)",
              opacity:    0.85,
            }}
          >
            {config.subtitle}
          </p>
        </div>
      </div>

      {/* ── Dolna część: metadane (gracze, wiek) ──────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", paddingTop: "2px" }}>

        {/* Liczba graczy */}
        <span
          style={{
            display:    "flex",
            alignItems: "center",
            gap:        "4px",
            fontFamily: "var(--font-family)",
            fontWeight: "var(--font-weight-body)",
            fontSize:   "var(--font-size-xs)",   /* 11px */
            color:      "var(--color-text-on-brand)",
            opacity:    0.75,
          }}
        >
          <Users size={12} strokeWidth={2} />
          {config.playerRange} osób
        </span>

        {/* Oznaczenie wiekowe (opcjonalne) */}
        {config.ageRating && (
          <span
            style={{
              fontFamily: "var(--font-family)",
              fontWeight: "var(--font-weight-ui)",   /* 700 = Bold */
              fontSize:   "var(--font-size-xs)",
              color:      "var(--color-text-on-brand)",
              opacity:    0.75,
            }}
          >
            {config.ageRating}
          </span>
        )}
      </div>
    </motion.button>
  );
}