import { useState, useEffect } from 'react';
import './index.css';

const CELL = 80;
const GAP = 10;
const BOARD_SIZE = 3 * CELL + 2 * GAP;

function Square({ value, onSquareClick, highlight }) {
  return (
    <button
      className={`square ${highlight ? 'highlight' : ''}`}
      onClick={onSquareClick}
      aria-label={`square-${value ?? 'empty'}`}
    >
      {value}
    </button>
  );
}

function AnimatedWinningLine({ line }) {
  const [start, setStart] = useState(false);

  useEffect(() => {
    setStart(false);
    const t = setTimeout(() => setStart(true), 120);
    return () => clearTimeout(t);
  }, [line]);

  const key = line.toString();
  let style = {};
  let rotate = 0;
  const length = BOARD_SIZE - 2 * GAP;

  // Horizontal rows
  if (key === '0,1,2') {
    style = { top: `${CELL / 2}px`, left: `0`, width: `${length}px`, height: `4px` };
    rotate = 0;
  } else if (key === '3,4,5') {
    style = { top: `${CELL + GAP + CELL / 2}px`, left: `0`, width: `${length}px`, height: `4px` };
    rotate = 0;
  } else if (key === '6,7,8') {
    style = { top: `${2 * CELL + 2 * GAP + CELL / 2}px`, left: `0`, width: `${length}px`, height: `4px` };
    rotate = 0;
  }
  // Vertical cols
  else if (key === '0,3,6') {
    style = { top: `0`, left: `${CELL / 2}px`, width: `${length}px`, height: `4px`, transformOrigin: 'left top' };
    rotate = 90;
  } else if (key === '1,4,7') {
    style = { top: `0`, left: `${CELL + GAP + CELL / 2}px`, width: `${length}px`, height: `4px`, transformOrigin: 'left top' };
    rotate = 90;
  } else if (key === '2,5,8') {
    style = { top: `0`, left: `${2 * CELL + 2 * GAP + CELL / 2}px`, width: `${length}px`, height: `4px`, transformOrigin: 'left top' };
    rotate = 90;
  }
  // Diagonals
  else if (key === '0,4,8') {
    const diagonalLength = Math.sqrt(length * length + length * length);
    style = { top: `0`, left: `0`, width: `${diagonalLength}px`, height: `4px`, transformOrigin: 'left top' };
    rotate = 45;
  } else if (key === '2,4,6') {
    const diagonalLength = Math.sqrt(length * length + length * length);
    style = { top: `0`, left: `${BOARD_SIZE}px`, width: `${diagonalLength}px`, height: `4px`, transformOrigin: 'left top' };
    rotate = 135;
  }

  return (
    <div
      className={`winning-line ${start ? 'animate' : ''}`}
      style={{
        ...style,
        transform: `rotate(${rotate}deg) scaleX(${start ? 1 : 0})`,
      }}
    />
  );
}

function Board({ xIsNext, squares, onPlay }) {
  const winnerInfo = calculateWinner(squares);
  const winner = winnerInfo?.winner;
  const line = winnerInfo?.line ?? null;

  function handleClick(i) {
    if (squares[i] || winner) return;
    const next = squares.slice();
    next[i] = xIsNext ? 'X' : 'O';
    onPlay(next);
  }

  let status = '';
  if (winner) status = `Winner: ${winner}`;
  else if (!squares.includes(null)) status = 'Draw';
  else status = `Next: ${xIsNext ? 'X' : 'O'}`;

  return (
    <div className="board-wrapper" style={{ width: BOARD_SIZE, position: 'relative' }}>
      <div className="status">{status}</div>
      <div className="board" style={{ width: BOARD_SIZE, height: BOARD_SIZE }}>
        {squares.map((s, i) => (
          <Square key={i} value={s} onSquareClick={() => handleClick(i)} highlight={line?.includes(i)} />
        ))}
        {line && <AnimatedWinningLine line={line} />}
      </div>
    </div>
  );
}

function WinnerOverlay({ winner, onNewGame }) {
  return (
    <div className="winner-overlay" role="status">
      <div className="winner-card">
        <div className="winner-symbol">{winner}</div>
        <div className="winner-text">Winner!</div>
        <button className="overlay-button" onClick={onNewGame}>New Game</button>
      </div>
    </div>
  );
}

function DrawOverlay({ onNewGame }) {
  return (
    <div className="winner-overlay" role="status">
      <div className="winner-card">
        <div className="draw-symbol">🤝</div>
        <div className="winner-text">It's a Draw!</div>
        <button className="overlay-button" onClick={onNewGame}>New Game</button>
      </div>
    </div>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];
  const [showWinnerOverlay, setShowWinnerOverlay] = useState(false);
  const [showDrawOverlay, setShowDrawOverlay] = useState(false);

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(m) {
    setCurrentMove(m);
  }

  function newGame() {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
    setShowWinnerOverlay(false);
    setShowDrawOverlay(false);
  }

  const winnerInfo = calculateWinner(currentSquares);
  const winner = winnerInfo?.winner ?? null;
  const isDraw = !winner && !currentSquares.includes(null);

  useEffect(() => {
    if (winner) {
      const t = setTimeout(() => setShowWinnerOverlay(true), 700);
      return () => clearTimeout(t);
    } else {
      setShowWinnerOverlay(false);
    }
  }, [winner]);

  useEffect(() => {
    if (isDraw) {
      const t = setTimeout(() => setShowDrawOverlay(true), 300);
      return () => clearTimeout(t);
    } else {
      setShowDrawOverlay(false);
    }
  }, [isDraw]);

  const moves = history.map((_, move) => {
    const text = move ? `Move #${move}` : 'Start';
    return (
      <button
        key={move}
        className={`move-button ${move === currentMove ? 'active' : ''}`}
        onClick={() => jumpTo(move)}
      >
        {text}
      </button>
    );
  });

  return (
    <div className="game modern">
      <div className="game-board-area">
        {!showWinnerOverlay && !showDrawOverlay && (
          <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
        )}
        {!showWinnerOverlay && !showDrawOverlay && (
          <div className="controls">
            <button className="newgame" onClick={newGame}>New Game</button>
          </div>
        )}
      </div>
      <aside className="game-info">
        <h3>Time Travel</h3>
        <div className="moves">{moves}</div>
      </aside>
      {showWinnerOverlay && <WinnerOverlay winner={winner} onNewGame={newGame} />}
      {showDrawOverlay && <DrawOverlay onNewGame={newGame} />}
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let l of lines) {
    const [a, b, c] = l;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: l };
    }
  }
  return null;
}