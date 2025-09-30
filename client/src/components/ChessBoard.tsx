import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChessGame } from "@/lib/chess";
import { RotateCcw, Download, Share, SkipBack, SkipForward } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Piece {
  type: string;
  color: string;
}

interface ChessBoardProps {
  onMoveUpdate?: (fen: string, moveHistory: string[], pgn: string) => void;
  onPositionAnalysis?: (fen: string, moveHistory: string[]) => void;
}

const pieceSymbols: Record<string, string> = {
  'wk': '♔', 'wq': '♕', 'wr': '♖', 'wb': '♗', 'wn': '♘', 'wp': '♙',
  'bk': '♚', 'bq': '♛', 'br': '♜', 'bb': '♝', 'bn': '♞', 'bp': '♟'
};

export function ChessBoard({ onMoveUpdate, onPositionAnalysis }: ChessBoardProps) {
  const [game] = useState(() => new ChessGame());
  const [board, setBoard] = useState(game.getBoard());
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validMoves, setValidMoves] = useState<string[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [gameStatus, setGameStatus] = useState(game.getGameStatus());
  const { toast } = useToast();

  const updateBoard = useCallback(() => {
    setBoard(game.getBoard());
    setGameStatus(game.getGameStatus());
    setSelectedSquare(null);
    setValidMoves([]);
    
    if (onMoveUpdate) {
      onMoveUpdate(game.getFen(), game.getMoveHistory(), game.getPgn());
    }
  }, [game, onMoveUpdate]);

  const getSquareName = (row: number, col: number) => {
    const files = 'abcdefgh';
    const ranks = '87654321';
    return isFlipped 
      ? files[7 - col] + ranks[7 - row]
      : files[col] + ranks[row];
  };

  const isSquareSelected = (row: number, col: number) => {
    return selectedSquare === getSquareName(row, col);
  };

  const isValidMoveSquare = (row: number, col: number) => {
    return validMoves.includes(getSquareName(row, col));
  };

  const getSquareColor = (row: number, col: number) => {
    const isLight = (row + col) % 2 === 0;
    const squareName = getSquareName(row, col);
    
    if (isSquareSelected(row, col)) {
      return 'bg-primary/50';
    }
    if (isValidMoveSquare(row, col)) {
      return isLight ? 'bg-green-300' : 'bg-green-400';
    }
    return isLight ? 'bg-amber-100' : 'bg-amber-800';
  };

  const handleSquareClick = (row: number, col: number) => {
    const squareName = getSquareName(row, col);
    
    if (selectedSquare) {
      // Try to make a move
      const move = game.makeMove({
        from: selectedSquare,
        to: squareName
      });
      
      if (move) {
        updateBoard();
        toast({
          title: "Move made",
          description: `${move.san} - ${gameStatus}`,
        });
        
        // Trigger analysis after move
        if (onPositionAnalysis) {
          setTimeout(() => {
            onPositionAnalysis(game.getFen(), game.getMoveHistory());
          }, 100);
        }
      } else {
        // Invalid move, deselect or select new square
        setSelectedSquare(squareName);
        const moves = game.getValidMoves(squareName);
        setValidMoves(moves.map(move => move.to));
      }
    } else {
      // Select square
      setSelectedSquare(squareName);
      const moves = game.getValidMoves(squareName);
      setValidMoves(moves.map(move => move.to));
    }
  };

  const handleFlipBoard = () => {
    setIsFlipped(!isFlipped);
    setSelectedSquare(null);
    setValidMoves([]);
  };

  const handleUndo = () => {
    const move = game.undoMove();
    if (move) {
      updateBoard();
      toast({
        title: "Move undone",
        description: `Undid ${move.san}`,
      });
    }
  };

  const handleExportPGN = () => {
    const pgn = game.getPgn();
    const blob = new Blob([pgn], { type: 'application/x-chess-pgn' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chesspal-game.pgn';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "PGN exported",
      description: "Game saved to your downloads",
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ChessPal Game',
          text: `Check out this chess game! ${game.getPgn()}`,
          url: window.location.href
        });
      } catch (error) {
        // Fallback to clipboard
        await navigator.clipboard.writeText(game.getPgn());
        toast({
          title: "Game copied",
          description: "PGN copied to clipboard",
        });
      }
    } else {
      await navigator.clipboard.writeText(game.getPgn());
      toast({
        title: "Game copied",
        description: "PGN copied to clipboard",
      });
    }
  };

  const renderPiece = (piece: Piece | null) => {
    if (!piece) return null;
    const key = piece.color + piece.type;
    return (
      <span className="text-4xl select-none">
        {pieceSymbols[key]}
      </span>
    );
  };

  return (
    <div className="lg:col-span-2">
      <Card className="bg-surface shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Chess Board</h2>
            <div className="flex items-center space-x-3">
              <div className="bg-dark px-3 py-1 rounded-lg text-sm text-gray-300">
                {gameStatus}
              </div>
              <Button
                onClick={handleFlipBoard}
                className="bg-accent hover:bg-yellow-500 text-dark"
                size="sm"
              >
                <RotateCcw className="mr-1" size={16} />
                Flip Board
              </Button>
            </div>
          </div>
          
          {/* Chess Board Grid */}
          <div className="bg-amber-100 p-4 rounded-lg shadow-inner">
            <div className="grid grid-cols-8 gap-0 aspect-square max-w-lg mx-auto">
              {board.map((row, rowIndex) =>
                row.map((piece, colIndex) => (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`aspect-square flex items-center justify-center cursor-pointer transition-colors hover:brightness-110 ${getSquareColor(rowIndex, colIndex)}`}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                  >
                    {renderPiece(piece)}
                  </div>
                ))
              )}
            </div>
          </div>
          
          {/* Board Controls */}
          <div className="flex items-center justify-between mt-6">
            <div className="flex space-x-3">
              <Button
                onClick={handleUndo}
                className="bg-dark hover:bg-gray-600"
                size="sm"
              >
                <SkipBack className="mr-2" size={16} />
                Previous
              </Button>
              <Button
                className="bg-dark hover:bg-gray-600"
                size="sm"
                disabled
              >
                Next
                <SkipForward className="ml-2" size={16} />
              </Button>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={handleExportPGN}
                className="bg-accent hover:bg-yellow-500 text-dark"
                size="sm"
              >
                <Download className="mr-2" size={16} />
                Export PGN
              </Button>
              <Button
                onClick={handleShare}
                className="bg-primary hover:bg-purple-600 text-white"
                size="sm"
              >
                <Share className="mr-2" size={16} />
                Share
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
