import { useState, useRef, useCallback, useEffect } from 'react';

const SIZE = 4;
const SHUFFLE_MOVES = 60;

function isSolved(tiles) {
  for (let i = 0; i < tiles.length - 1; i++) {
    if (tiles[i] !== i + 1) return false;
  }
  return true;
}

function shuffledTiles() {
  const tiles = Array.from({ length: SIZE * SIZE }, (_, i) =>
    i === SIZE * SIZE - 1 ? 0 : i + 1
  );
  let blank = SIZE * SIZE - 1;
  for (let n = 0; n < SHUFFLE_MOVES; n++) {
    const row = Math.floor(blank / SIZE);
    const col = blank % SIZE;
    const options = [];
    if (row > 0) options.push(blank - SIZE);
    if (row < SIZE - 1) options.push(blank + SIZE);
    if (col > 0) options.push(blank - 1);
    if (col < SIZE - 1) options.push(blank + 1);
    const pick = options[Math.floor(Math.random() * options.length)];
    [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
    blank = pick;
  }
  return { tiles, blank };
}

export function usePuzzle() {
  const [{ tiles, blank }, setState] = useState(shuffledTiles);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  const move = useCallback(
    (index) => {
      if (won) return;
      const row = Math.floor(index / SIZE);
      const col = index % SIZE;
      const brow = Math.floor(blank / SIZE);
      const bcol = blank % SIZE;
      const adjacent =
        (Math.abs(row - brow) === 1 && col === bcol) ||
        (Math.abs(col - bcol) === 1 && row === brow);
      if (!adjacent) return;

      setState((prev) => {
        const next = [...prev.tiles];
        [next[prev.blank], next[index]] = [next[index], next[prev.blank]];
        if (isSolved(next)) setWon(true);
        return { tiles: next, blank: index };
      });
      setMoves((m) => m + 1);
    },
    [blank, won]
  );

  const reset = useCallback(() => {
    setState(shuffledTiles());
    setMoves(0);
    setWon(false);
  }, []);

  return { tiles, blank, moves, won, move, reset };
}

export function PuzzleBoard({ tiles, blank, onMove }) {
  return (
    <div className="grid grid-cols-4 gap-2 w-full aspect-square">
      {tiles.map((v, i) => (
        <button
          key={i}
          onClick={() => onMove(i)}
          disabled={v === 0}
          className={`rounded-xl text-xl font-bold flex items-center justify-center transition-all duration-150 ${
            v === 0
              ? 'bg-transparent'
              : 'bg-teal text-white shadow-sm active:scale-95 hover:bg-teal-dark'
          }`}
        >
          {v !== 0 && v}
        </button>
      ))}
    </div>
  );
}
