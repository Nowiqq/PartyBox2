// =============================================================================
// Index.tsx — Główny kontroler ekranów
//
// Ten plik zarządza przełączaniem między ekranami:
//   "home"   → Wybór trybu gry
//   "setup"  → Ustawienia (trudność + gracze)
//   "play"   → Rozgrywka
//   "winner" → Wyniki końcowe
//
// Nie ma tu logiki gry — tylko nawigacja i stan UI.
// =============================================================================

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Play } from "lucide-react";
import type { GameMode, Difficulty } from "@/data/questions";
import { usePlayers } from "@/hooks/usePlayers";
import { useNoSleep } from "@/hooks/useNoSleep";
import GameCard, { TloSVG } from "@/components/GameCard";
import PlayerSetup from "@/components/PlayerSetup";
import DifficultySelector from "@/components/DifficultySelector";
import GameplayScreen from "@/components/GameplayScreen";
import CzolkoScreen from "@/components/CzolkoScreen";
import WinnerScreen from "@/components/WinnerScreen";

// Typ ekranów nawigacji
type Screen = "home" | "setup" | "play" | "winner";

// Mapowanie trybu gry → klasa Tailwind dla koloru tła (przyciski, akcenty)
const ACCENT_BG: Record<GameMode, string> = {
  "truth-or-dare":    "bg-truth-dare",
  "never-have-i-ever": "bg-czolko",
  "drink-if":         "bg-drink-if",
};

// =============================================================================
// IKONA GWIAZDKI — dekoracja przy tytule ekranu głównego
// Plik SVG wklejony inline dla optymalizacji (brak dodatkowego requesta HTTP)
// Aby zmienić kolor: edytuj fill="#e0e1f5" na inny kolor lub var(--color-xxx)
// =============================================================================
const IconGwiazda = ({ size = 32 }: { size?: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 60 60"
    width={size}
    height={size}
    style={{ flexShrink: 0 }}
  >
    {/* Duża gwiazda */}
    <path
      fill="#e0e1f5"
      d="M58.81,28.34l-15.86-5.42c-2.76-.94-4.93-3.11-5.87-5.87L31.66,1.19c-.54-1.58-2.78-1.58-3.32,0l-5.42,15.86c-.94,2.76-3.11,4.93-5.87,5.87L1.19,28.34c-1.58.54-1.58,2.78,0,3.32l15.86,5.42c2.76.94,4.93,3.11,5.87,5.87l5.42,15.86c.54,1.58,2.78,1.58,3.32,0l5.42-15.86c.94-2.76,3.11-4.93,5.87-5.87l15.86-5.42c1.58-.54,1.58-2.78,0-3.32ZM47.42,30.89l-7.95,2.71c-2.76.94-4.93,3.11-5.87,5.87l-2.71,7.95c-.29.85-1.49.85-1.78,0l-2.71-7.95c-.94-2.76-3.11-4.93-5.87-5.87l-7.95-2.71c-.85-.29-.85-1.49,0-1.78l7.95-2.71c2.76-.94,4.93-3.11,5.87-5.87l2.71-7.95c.29-.85,1.49-.85,1.78,0l2.71,7.95c.94,2.76,3.11,4.93,5.87,5.87l7.95,2.71c.85.29.85,1.49,0,1.78Z"
    />
    {/* Mała gwiazda (prawy górny róg) */}
    <path
      fill="#e0e1f5"
      d="M50.06,4.55l1.02,2.99c.18.52.59.93,1.1,1.1l2.99,1.02c.3.1.3.52,0,.63l-2.99,1.02c-.52.18-.93.59-1.1,1.1l-1.02,2.99c-.1.3-.52.3-.63,0l-1.02-2.99c-.18-.52-.59-.93-1.1-1.1l-2.99-1.02c-.3-.1-.3-.52,0-.63l2.99-1.02c.52-.18.93-.59,1.1-1.1l1.02-2.99c.1-.3.52-.3.63,0Z"
    />
    {/* Mała gwiazda (lewy dolny róg) */}
    <path
      fill="#e0e1f5"
      d="M10.19,43.25l.69,2.03c.12.35.4.63.75.75l2.03.69c.2.07.2.36,0,.43l-2.03.69c-.35.12-.63.4-.75.75l-.69,2.03c-.07.2-.36.2-.43,0l-.69-2.03c-.12-.35-.4-.63-.75-.75l-2.03-.69c-.2-.07-.2-.36,0-.43l2.03-.69c.35-.12.63-.4.75-.75l.69-2.03c.07-.2.36-.2.43,0Z"
    />
  </svg>
);

// =============================================================================
// ANIMACJE PRZEJŚĆ MIĘDZY EKRANAMI
// Zmień wartości żeby dostosować animację wejścia/wyjścia ekranów.
// =============================================================================
const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 30,  scale: 0.97 },
  animate: { opacity: 1, y: 0,   scale: 1    },
  exit:    { opacity: 0, y: -20, scale: 0.97 },
};
const PAGE_TRANSITION = { duration: 0.35 };

// =============================================================================
// KOMPONENT GŁÓWNY
// =============================================================================

const Index = () => {
  // ── Stan nawigacji ──────────────────────────────────────────────────────
  const [screen, setScreen]           = useState<Screen>("home");
  const [selectedMode, setSelectedMode] = useState<GameMode>("truth-or-dare");
  const [difficulty, setDifficulty]   = useState<Difficulty>("party");

  // ── Logika graczy (add/remove/score) — hook zewnętrzny ─────────────────
  const { players, addPlayer, removePlayer, updateScore, resetScores } = usePlayers();

  // ── Blokuj wygaszacz ekranu podczas gry ────────────────────────────────
  useNoSleep(screen === "play");

  // ── Akcje nawigacji ─────────────────────────────────────────────────────
  const selectMode = (mode: GameMode) => { setSelectedMode(mode); setScreen("setup"); };
  const startGame  = () => { resetScores(); setScreen("play"); };
  const endGame    = () => setScreen("winner");
  const goHome     = () => { resetScores(); setScreen("home"); };
  const playAgain  = () => { resetScores(); setScreen("play"); };

  return (
    <div style={{ position: "relative", height: "100dvh", overflow: "hidden" }}>

      {/* ── TŁO SVG ─────────────────────────────────────────────────────────
          Widoczne tylko na ekranach "home" i "setup".
          Plik: /public/tlo.svg — zamień żeby zmienić tło.
      ────────────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {(screen === "home" || screen === "setup") && (
          <motion.div
            key="tlo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <TloSVG />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── TREŚĆ EKRANÓW ──────────────────────────────────────────────────
          Scrollowalny kontener z AnimatePresence dla animacji przejść.
      ────────────────────────────────────────────────────────────────────── */}
      <div
        style={{ position: "relative", zIndex: 1, height: "100dvh", overflowY: "auto", scrollbarWidth: "none" }}
        className="scrollbar-hide"
      >
        <AnimatePresence mode="wait">

          {/* ════════════════════════════════════════════════════════════════
              EKRAN GŁÓWNY — wybór trybu gry
              Padding: var(--space-2xl) góra, var(--space-md) boki
          ════════════════════════════════════════════════════════════════ */}
          {screen === "home" && (
            <motion.div
              key="home"
              style={{ padding: "var(--space-2xl) var(--space-md) var(--space-xl)" }}
              {...PAGE_VARIANTS}
              transition={PAGE_TRANSITION}
            >
              {/* Nagłówek: gwiazda + tytuł */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "36px" }}>
                <IconGwiazda size={36} />
                <h1
                  style={{
                    margin:        0,
                    fontFamily:    "var(--font-family)",
                    fontWeight:    "var(--font-weight-display)",  /* 900 = Black */
                    fontStyle:     "italic",
                    fontSize:      "var(--font-size-display)",    /* 24px */
                    color:         "var(--color-text-white)",
                    textTransform: "uppercase",
                    letterSpacing: "0.03em",
                    lineHeight:    1.1,
                  }}
                >
                  WYBIERZ TRYB GRY
                </h1>
              </div>

              {/* Trzy karty trybów gry */}
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
                {(["truth-or-dare", "never-have-i-ever", "drink-if"] as GameMode[]).map((mode, i) => (
                  <GameCard key={mode} mode={mode} onSelect={selectMode} index={i} />
                ))}
              </div>
            </motion.div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              EKRAN SETUP — trudność i gracze
          ════════════════════════════════════════════════════════════════ */}
          {screen === "setup" && (
            <motion.div
              key="setup"
              className="px-6 py-8 space-y-6"
              {...PAGE_VARIANTS}
              transition={PAGE_TRANSITION}
            >
              {/* Przycisk wstecz */}
              <motion.button
                onClick={() => setScreen("home")}
                className="flex items-center gap-1.5 text-sm mb-6 active:opacity-70 py-2"
                style={{
                  color:      "rgba(255,255,255,0.75)",
                  fontFamily: "var(--font-family)",
                  fontWeight: "var(--font-weight-body)",
                  background: "none",
                  border:     "none",
                  cursor:     "pointer",
                }}
                whileTap={{ x: -5 }}
              >
                <ArrowLeft size={16} strokeWidth={1.5} /> Wróć
              </motion.button>

              {/* Tytuł ekranu */}
              <h2
                className="header-gradient"
                style={{
                  fontFamily:    "var(--font-family)",
                  fontWeight:    "var(--font-weight-display)",
                  fontStyle:     "italic",
                  fontSize:      "var(--font-size-display)",
                  textTransform: "uppercase",
                }}
              >
                Ustawienia gry
              </h2>

              {/* Sekcja: Trudność + Gracze */}
              <div className="space-y-5">

                <div>
                  <p className="text-sm text-muted-foreground mb-2" style={{ fontFamily: "var(--font-family)", fontWeight: "var(--font-weight-body)" }}>
                    Poziom trudności
                  </p>
                  <DifficultySelector
                    value={difficulty}
                    onChange={setDifficulty}
                    accentClass={ACCENT_BG[selectedMode]}
                  />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2" style={{ fontFamily: "var(--font-family)", fontWeight: "var(--font-weight-body)" }}>
                    Gracze ({players.length})
                  </p>
                  <PlayerSetup players={players} onAdd={addPlayer} onRemove={removePlayer} />
                </div>
              </div>

              {/* Przycisk START — aktywny gdy min. 2 graczy */}
              <motion.button
                onClick={startGame}
                disabled={players.length < 2}
                className={`w-full py-4 rounded-2xl text-lg flex items-center justify-center gap-2 ${
                  players.length >= 2
                    ? `${ACCENT_BG[selectedMode]} text-primary-foreground`
                    : "bg-secondary text-muted-foreground"
                }`}
                style={{
                  fontFamily: "var(--font-family)",
                  fontWeight: "var(--font-weight-ui)",
                  fontStyle:  "italic",
                }}
                whileTap={{ scale: 0.96 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
              >
                <Play className="w-5 h-5" strokeWidth={1.5} /> Rozpocznij grę
              </motion.button>
            </motion.div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              EKRAN GRY — Czółko lub reszta trybów
              (logika w osobnych komponentach — tu tylko routing)
          ════════════════════════════════════════════════════════════════ */}
          {screen === "play" && (
            <motion.div key="play" className="h-full" {...PAGE_VARIANTS} transition={PAGE_TRANSITION}>
              {selectedMode === "never-have-i-ever" ? (
                <CzolkoScreen
                  difficulty={difficulty}
                  players={players}
                  onUpdateScore={updateScore}
                  onEnd={endGame}
                  onExit={goHome}
                />
              ) : (
                <GameplayScreen
                  mode={selectedMode}
                  difficulty={difficulty}
                  players={players}
                  onUpdateScore={updateScore}
                  onEnd={endGame}
                  onExit={goHome}
                />
              )}
            </motion.div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              EKRAN WYNIKÓW — koniec gry
          ════════════════════════════════════════════════════════════════ */}
          {screen === "winner" && (
            <motion.div key="winner" className="h-full" {...PAGE_VARIANTS} transition={PAGE_TRANSITION}>
              <WinnerScreen players={players} onPlayAgain={playAgain} onHome={goHome} />
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default Index;