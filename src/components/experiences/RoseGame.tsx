import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { ROSES } from '../../data/roses';
import { useApp } from '../../app/context';
import { readStore, writeStore } from '../../app/storage';
import { fmt } from '../../i18n/copy';
import { triggerBreeze } from '../../app/bus';
import { soundscape } from '../../utils/audio';
import { Overlay } from '../Overlay';
import { Rose } from '../Rose';
import { CloseIcon, RestartIcon, SparkIcon } from '../Icons';

const BEST_KEY = 'trr:rose-game-best';
const PAIRS = ROSES.slice(0, 6);

/** The deck holds each rose twice, shuffled. Values are indexes into PAIRS. */
function buildDeck(): number[] {
  const deck = PAIRS.flatMap((_, i) => [i, i]);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function loadBest(): number | null {
  const raw = readStore(BEST_KEY);
  const n = raw === null ? Number.NaN : Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export default function RoseGame({ onClose }: { onClose: () => void }) {
  const { t, isAr } = useApp();
  const [deck, setDeck] = useState<number[]>(buildDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [best, setBest] = useState<number | null>(loadBest);

  const won = matched.length === deck.length;

  const restart = useCallback(() => {
    setDeck(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setLocked(false);
  }, []);

  const flip = (index: number) => {
    if (locked || won || flipped.includes(index) || matched.includes(index)) return;
    if (flipped.length === 0) {
      setFlipped([index]);
      soundscape.playRoseChime(index % 6);
      return;
    }
    setFlipped([flipped[0], index]);
    setMoves((m) => m + 1);
    setLocked(true);
  };

  // Resolve the two open cards: keep a pair, or turn both back over.
  useEffect(() => {
    if (flipped.length !== 2) return;
    const [a, b] = flipped;
    const isPair = deck[a] === deck[b];
    const timer = window.setTimeout(() => {
      if (isPair) {
        setMatched((m) => [...m, a, b]);
        soundscape.playBloomChime();
        // The last pair closes the board: keep the best score and let the petals fall.
        if (matched.length + 2 === deck.length) {
          triggerBreeze();
          if (best === null || moves < best) {
            writeStore(BEST_KEY, String(moves));
            setBest(moves);
          }
        }
      }
      setFlipped([]);
      setLocked(false);
    }, isPair ? 460 : 880);
    return () => window.clearTimeout(timer);
  }, [flipped, deck, matched.length, moves, best]);

  const bouquet = useMemo(() => PAIRS.map((r) => r.tint), []);

  return (
    <Overlay variant="screen" label={t.xGame} onClose={onClose} className="game-overlay">
      <div className="xview game">
        <header className="xhdr">
          <h2 className="xtitle">{t.xGame}</h2>
          <button className="icon-btn" onClick={onClose} aria-label={t.close}>
            <CloseIcon size={20} />
          </button>
        </header>
        <p className="xintro muted">{won ? t.gmWinLine : t.gmIntro}</p>

        <p className="game-score" role="status" aria-live="polite">
          <span>{fmt(t.gmMoves, { n: moves })}</span>
          <span>{best === null ? t.gmBestNone : fmt(t.gmBest, { n: best })}</span>
        </p>

        {won ? (
          <div className="game-win" role="status">
            <div className="game-bouquet" aria-hidden="true">
              {bouquet.map((tint, i) => (
                <span key={i} className="game-bouquet-rose" style={{ '--i': i } as CSSProperties}>
                  <Rose tint={tint} size="100%" bloom={1} sepals={false} />
                </span>
              ))}
            </div>
            <h3 className="game-win-title">{t.gmWin}</h3>
            <p className="muted">{fmt(t.gmMoves, { n: moves })}</p>
            <button className="btn" onClick={restart}>
              <RestartIcon size={18} />
              {t.gmAgain}
            </button>
          </div>
        ) : (
          <>
            <ul className="game-board">
              {deck.map((roseIndex, i) => {
                const open = flipped.includes(i) || matched.includes(i);
                const rose = PAIRS[roseIndex];
                const name = isAr ? rose.nameAr : rose.nameEn;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      className="game-card"
                      data-open={open ? 'true' : 'false'}
                      data-matched={matched.includes(i) ? 'true' : 'false'}
                      aria-pressed={open}
                      aria-label={open ? fmt(t.gmCardOpen, { name }) : fmt(t.gmCard, { n: i + 1 })}
                      onClick={() => flip(i)}
                    >
                      <span className="game-inner">
                        <span className="game-face game-back" aria-hidden="true">
                          <SparkIcon size={22} />
                        </span>
                        <span className="game-face game-front" aria-hidden="true">
                          <Rose tint={rose.tint} size="100%" bloom={1} />
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="row-actions">
              <button className="btn btn-ghost btn-sm" onClick={restart}>
                <RestartIcon size={16} />
                {t.gmAgain}
              </button>
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}
