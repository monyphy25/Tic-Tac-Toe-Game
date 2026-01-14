import React from 'react';
import './Square.css';

interface SquareProps {
    value: string | null;
    onClick: () => void;
    isWinningSquare: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, isWinningSquare }) => {
    return (
        <button
            className={`square ${value ? 'filled' : ''} ${isWinningSquare ? 'winning' : ''}`}
            onClick={onClick}
        >
            <span className={value === 'X' ? 'x-mark' : 'o-mark'}>
                {value}
            </span>
        </button>
    );
};

export default Square;
