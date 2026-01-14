import React, { useState, useEffect, useCallback } from 'react';
import Board from './Board';
import './Game.css';

type GameMode = 'pvp' | 'pve';

const Game: React.FC = () => {
    const [squares, setSquares] = useState<(string | null)[]>(Array(9).fill(null));
    const [xIsNext, setXIsNext] = useState(true);
    const [gameMode, setGameMode] = useState<GameMode>('pvp');
    // Add a showModal state to control visibility explicitly if needed, 
    // but we can derive it from winner/draw for now, or just use winner.
    // Actually, let's keep it simple: if there is a winner/draw, show the modal.
    const [showModal, setShowModal] = useState(false);

    const winInfo = calculateWinner(squares);
    const winner = winInfo?.winner;
    const winningLine = winInfo?.line || null;
    const isDraw = !winner && squares.every(square => square !== null);

    // Show modal when game ends
    useEffect(() => {
        if (winner || isDraw) {
            // Small delay to let the user see the last move
            const timer = setTimeout(() => setShowModal(true), 500);
            return () => clearTimeout(timer);
        } else {
            setShowModal(false);
        }
    }, [winner, isDraw]);

    // Computer Move Logic
    const makeComputerMove = useCallback(() => {
        // Simple AI: 1. Win, 2. Block, 3. Center, 4. Random
        const availableSquares = squares.map((sq, i) => sq === null ? i : null).filter((i): i is number => i !== null);

        if (availableSquares.length === 0) return;

        let move: number | null = null;

        // Helper to check if a move leads to a win for a specific player
        const checkWin = (player: string) => {
            for (let i of availableSquares) {
                const tempSquares = [...squares];
                tempSquares[i] = player;
                if (calculateWinner(tempSquares)?.winner === player) {
                    return i;
                }
            }
            return null;
        };

        // 1. Try to win (AI is 'O')
        move = checkWin('O');

        // 2. Block player (Player is 'X')
        if (move === null) {
            move = checkWin('X');
        }

        // 3. Take Center
        if (move === null && squares[4] === null) {
            move = 4;
        }

        // 4. Random
        if (move === null) {
            const randomIndex = Math.floor(Math.random() * availableSquares.length);
            move = availableSquares[randomIndex];
        }

        if (move !== null) {
            const nextSquares = squares.slice();
            nextSquares[move] = 'O';
            setSquares(nextSquares);
            setXIsNext(true); // Back to player
        }
    }, [squares]);

    // Effect to trigger computer move
    useEffect(() => {
        if (gameMode === 'pve' && !xIsNext && !winner && !isDraw) {
            // Delay for realism
            const timer = setTimeout(() => {
                makeComputerMove();
            }, 600);
            return () => clearTimeout(timer);
        }
    }, [xIsNext, winner, isDraw, gameMode, makeComputerMove]);


    const handleClick = (i: number) => {
        // Prevent move if: square filled, game won, or it's computer's turn in PvE
        if (squares[i] || winner || (gameMode === 'pve' && !xIsNext)) return;

        const nextSquares = squares.slice();
        nextSquares[i] = xIsNext ? 'X' : 'O';
        setSquares(nextSquares);
        setXIsNext(!xIsNext);
    };

    const resetGame = () => {
        setSquares(Array(9).fill(null));
        setXIsNext(true);
        setShowModal(false);
    };

    const handleModeChange = (mode: GameMode) => {
        setGameMode(mode);
        resetGame();
    };

    return (
        <div className="game">
            <h1 className="game-title">TIC <span className="highlight-title">TAC</span> TOE</h1>

            <div className="mode-selector">
                <button
                    className={`mode-btn ${gameMode === 'pvp' ? 'active' : ''}`}
                    onClick={() => handleModeChange('pvp')}
                >
                    2 Players
                </button>
                <button
                    className={`mode-btn ${gameMode === 'pve' ? 'active' : ''}`}
                    onClick={() => handleModeChange('pve')}
                >
                    vs Computer
                </button>
            </div>

            <div className="status-container">
                {/* Status is now simpler since modal handles end game */}
                <div className="status-msg">
                    <span className="player-label">Player</span>
                    <span className={`player-indicator ${xIsNext ? 'x-text' : 'o-text'}`}>
                        {xIsNext ? 'X' : 'O'}
                    </span>
                    <span className="turn-label">Turn</span>
                </div>
            </div>

            <div className="board-container">
                <Board squares={squares} onClick={handleClick} winningLine={winningLine} />
            </div>

            <button className="reset-btn" onClick={resetGame}>
                Restart Game
            </button>

            {/* Winner Modal */}
            {showModal && (
                <div className="winner-modal-overlay">
                    <div className="winner-modal">
                        {winner ? (
                            <>
                                <h2 className="winner-title">
                                    <span style={{ color: winner === 'X' ? 'var(--primary-color)' : 'var(--secondary-color)' }}>
                                        {winner}
                                    </span> Won!
                                </h2>
                                <p className="winner-message">
                                    {gameMode === 'pve' && winner === 'O'
                                        ? "The Computer outsmarted you!"
                                        : "Congratulations! Well played."}
                                </p>
                            </>
                        ) : (
                            <>
                                <h2 className="winner-title" style={{ color: '#facc15' }}>It's a Draw!</h2>
                                <p className="winner-message">No one wins this round.</p>
                            </>
                        )}
                        <button className="modal-btn" onClick={resetGame}>Play Again</button>
                    </div>
                </div>
            )}
        </div>
    );
};

function calculateWinner(squares: (string | null)[]) {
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
    for (let i = 0; i < lines.length; i++) {
        const [a, b, c] = lines[i];
        if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
            return { winner: squares[a], line: lines[i] };
        }
    }
    return null;
}

export default Game;
