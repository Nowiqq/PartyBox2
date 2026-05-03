// =============================================================================
// CzolkoScreen.tsx — Tryb "Czółko"
//
// Gracz przykłada telefon do czoła, inni opisują hasło.
// Fazy rundy: "ready" → "playing" → "result"
//
// Nie dotykaj logiki (timer, orientacja ekranu, punktacja).
// Aby zmienić wygląd, edytuj tylko sekcje oznaczone [STYL].
// Kolory: edytuj src/tokens.css (--brand-yellow, --color-czolko itp.)
// =============================================================================

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, LogOut, Check, X, Smartphone } from "lucide-react";
import type { Difficulty } from "@/data/questions";
import { getCzolkoWords, shuffleArray } from "@/data/questions";
import type { Player } from "@/hooks/usePlayers";
import { playScore, playFail, playSwipe, playSelect } from "@/hooks/useFeedback";
import Scoreboard from "./Scoreboard";

interface Props {
  difficulty: Difficulty;
  players: Player[];
  onUpdateScore: (id: string, delta: number) => void;
  onEnd: () => void;
  onExit: () => void;
}

// ── Stałe gry (edytowalność logiki: NIE zmieniaj) ─────────────────────────
const ROUND_TIME = 60; // Czas rundy w sekundach
type Phase = "ready" | "playing" | "result";

// ── Animacje kart słów ──────────────────────────────────────────────────────
const CARD_VARIANTS = {
  enter:  (d: number) => ({ x: d * 200, opacity: 0, scale: 0.8 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit:   (d: number) => ({ x: d * -200, opacity: 0, scale: 0.8 }),
};

export default function CzolkoScreen({ difficulty, players, onUpdateScore, onEnd, onExit }: Props) {
  const words = useMemo(() => shuffleArray(getCzolkoWords(difficulty)), [difficulty]);

  const [pIndex,         setPIndex]         = useState(0);
  const [wordIndex,      setWordIndex]      = useState(0);
  const [phase,          setPhase]          = useState<Phase>("ready");
  const [timeLeft,       setTimeLeft]       = useState(ROUND_TIME);
  const [roundScore,     setRoundScore]     = useState(0);
  const [showScoreboard, setShowScoreboard] = useState(false);
  const [direction,      setDirection]      = useState(1);

  const currentPlayer = players[pIndex % players.length];
  const currentWord   = words[wordIndex % words.length];
  const isLastPlayer  = pIndex >= players.length - 1;

  // ── Blokuj orientację ekranu podczas gry (poziomo) ─────────────────────
  useEffect(() => {
    if (phase === "playing") {
      (screen.orientation as any)?.lock?.("landscape").catch(() => {});
    } else {
      (screen.orientation as any)?.unlock?.();
    }
    return () => { (screen.orientation as any)?.unlock?.(); };
  }, [phase]);

  // ── Odliczanie czasu ────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "playing") return;
    if (timeLeft <= 0) { setPhase("result"); return; }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [phase, timeLeft]);

  // ── Akcje gry ───────────────────────────────────────────────────────────
  const startRound = useCallback(() => {
    setPhase("playing"); setTimeLeft(ROUND_TIME); setRoundScore(0); playSelect();
  }, []);

  const handleCorrect = useCallback(() => {
    playScore(); onUpdateScore(currentPlayer.id, 1);
    setRoundScore((s) => s + 1); setDirection(1); setWordIndex((i) => i + 1);
  }, [currentPlayer.id, onUpdateScore]);

  const handleSkip = useCallback(() => {
    playFail(); setDirection(-1); setWordIndex((i) => i + 1);
  }, []);

  const nextPlayer = useCallback(() => {
    playSwipe();
    if (isLastPlayer) { onEnd(); return; }
    setPIndex((i) => i + 1); setPhase("ready");
  }, [isLastPlayer, onEnd]);

  // [STYL] Kolor timera — czerwony gdy < 10s, żółty (czółko) gdy więcej
  const timerColor = timeLeft <= 10 ? "text-destructive" : "text-czolko";

  // ════════════════════════════════════════════════════════════════════════
  // WIDOK POZIOMY — aktywny podczas rundy (telefon przy czole)
  // ════════════════════════════════════════════════════════════════════════
  if (phase === "playing") {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col bg-background"
        style={{
          // Obrót ekranu o 90° (tryb landscape)
          transform:       "rotate(90deg)",
          transformOrigin: "center center",
          width:           "100vh",
          height:          "100vw",
          top:             "50%",
          left:            "50%",
          marginTop:       "-50vw",
          marginLeft:      "-50vh",
        }}
      >
        {/* ── Przycisk wyjścia (góra) ─────────────────────────────────── */}
        <div className="flex justify-end px-4 pt-4">
          <motion.button
            onClick={onExit}
            className="w-10 h-10 rounded-xl glass flex items-center justify-center"
            whileTap={{ scale: 0.9 }}
          >
            <LogOut className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
          </motion.button>
        </div>

        {/* ── Główna zawartość pozioma ────────────────────────────────── */}
        <div className="flex-1 flex flex-row items-center justify-between px-8 gap-6">

          {/* [STYL] Przycisk POMIŃ — czerwone tło, ikona X */}
          <motion.button
            onClick={handleSkip}
            className="w-20 h-20 rounded-2xl bg-destructive/20 flex items-center justify-center flex-shrink-0"
            whileTap={{ scale: 0.85 }}
          >
            <X className="w-10 h-10 text-destructive" strokeWidth={2} />
          </motion.button>

          {/* Timer + karta hasła + imię gracza */}
          <div className="flex-1 flex flex-col items-center gap-4">
            {/* [STYL] Timer — duża liczba, kolor zmienia się przy < 10s */}
            <div className={`text-6xl font-black tabular-nums ${timerColor}`}>
              {timeLeft}
            </div>

            {/* Karta z hasłem — animowana slide */}
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={wordIndex}
                custom={direction}
                variants={CARD_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="glass rounded-3xl px-10 py-8 w-full text-center"
                style={{ border: `2px solid var(--color-czolko)` }}
              >
                {/* [STYL] Hasło — duży czarny tekst */}
                <p className="text-5xl font-black">{currentWord}</p>
              </motion.div>
            </AnimatePresence>

            {/* Imię aktualnego gracza */}
            <p className="text-sm text-muted-foreground">{currentPlayer.name}</p>
          </div>

          {/* [STYL] Przycisk POPRAWNIE — żółte tło (brand-yellow), ikona ✓ */}
          <motion.button
            onClick={handleCorrect}
            className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "var(--brand-yellow)" }}
            whileTap={{ scale: 0.85 }}
          >
            <Check className="w-10 h-10 text-primary-foreground" strokeWidth={2.5} />
          </motion.button>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════
  // WIDOK PIONOWY — przed i po rundzie
  // ════════════════════════════════════════════════════════════════════════
  return (
    <div className="flex flex-col h-full">

      {/* ── Header: przycisk wyjścia + info o graczu + trofeum ─────────── */}
      <div className="flex items-center justify-between px-4 py-3">
        <motion.button
          onClick={onExit}
          className="w-10 h-10 rounded-xl glass flex items-center justify-center"
          whileTap={{ scale: 0.9 }}
        >
          <LogOut className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
        </motion.button>

        <div className="text-center">
          {/* [STYL] Numer gracza — żółty kolor (czółko) */}
          <p className="text-xs font-semibold" style={{ color: "var(--color-czolko)" }}>
            Gracz {pIndex + 1} / {players.length}
          </p>
          <p className="text-lg font-bold">{currentPlayer.name}</p>
        </div>

        <motion.button
          onClick={() => setShowScoreboard(true)}
          className="w-14 h-14 rounded-2xl glass flex items-center justify-center"
          whileTap={{ scale: 0.9 }}
        >
          <Trophy className="w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
        </motion.button>
      </div>

      {/* ── Środek ekranu — fazy ready / result ────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <AnimatePresence mode="wait">

          {/* ── FAZA: GOTOWY — instrukcja przed rundą ───────────────────── */}
          {phase === "ready" && (
            <motion.div
              key="ready"
              className="text-center space-y-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              {/* [STYL] Ikona telefonu — żółty kolor */}
              <Smartphone
                className="w-16 h-16 mx-auto"
                style={{ color: "var(--color-czolko)" }}
                strokeWidth={1.5}
              />
              <h2 className="text-2xl font-bold header-gradient">Tura: {currentPlayer.name}</h2>
              <p className="text-muted-foreground">Przyłóż telefon do czoła.</p>
              <p className="text-sm text-muted-foreground">Inni gracze opisują hasło, a Ty zgadujesz!</p>
              <p className="text-xs text-muted-foreground">⏱ Masz {ROUND_TIME}s na turę</p>

              {/* [STYL] Przycisk START — żółte tło */}
              <motion.button
                onClick={startRound}
                className="font-bold px-8 py-4 rounded-2xl text-lg"
                style={{
                  backgroundColor: "var(--brand-yellow)",
                  color:           "var(--color-text-on-brand)",
                  fontFamily:      "var(--font-family)",
                  fontWeight:      "var(--font-weight-ui)",
                  fontStyle:       "italic",
                }}
                whileTap={{ scale: 0.95 }}
              >
                Start! 🎯
              </motion.button>
            </motion.div>
          )}

          {/* ── FAZA: WYNIK — po skończeniu czasu ───────────────────────── */}
          {phase === "result" && (
            <motion.div
              key="result"
              className="text-center space-y-4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              {/* Emoji reakcja na wynik */}
              <p className="text-5xl">
                {roundScore >= 5 ? "🔥" : roundScore >= 3 ? "👏" : "😅"}
              </p>
              <h2 className="text-2xl font-bold header-gradient">Koniec czasu!</h2>
              <p className="text-muted-foreground">{currentPlayer.name} zgadł/a</p>

              {/* [STYL] Wynik — duża żółta liczba */}
              <p className="text-5xl font-black" style={{ color: "var(--color-czolko)" }}>
                {roundScore}
              </p>
              <p className="text-muted-foreground">
                {roundScore === 1 ? "hasło" : roundScore >= 2 && roundScore <= 4 ? "hasła" : "haseł"}
              </p>

              {/* [STYL] Przycisk DALEJ — żółte tło */}
              <motion.button
                onClick={nextPlayer}
                className="font-bold px-8 py-4 rounded-2xl text-lg mt-4"
                style={{
                  backgroundColor: "var(--brand-yellow)",
                  color:           "var(--color-text-on-brand)",
                  fontFamily:      "var(--font-family)",
                  fontWeight:      "var(--font-weight-ui)",
                  fontStyle:       "italic",
                }}
                whileTap={{ scale: 0.95 }}
              >
                {isLastPlayer ? <>Podsumowanie 🏆</> : <>Następny gracz</>}
              </motion.button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      <Scoreboard open={showScoreboard} onClose={() => setShowScoreboard(false)} players={players} />
    </div>
  );
}