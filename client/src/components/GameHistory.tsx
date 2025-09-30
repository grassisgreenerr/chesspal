import { Card, CardContent } from "@/components/ui/card";

interface GameHistoryProps {
  moveHistory: string[];
}

export function GameHistory({ moveHistory }: GameHistoryProps) {
  const formatMoves = () => {
    const moves = [];
    for (let i = 0; i < moveHistory.length; i += 2) {
      const moveNumber = Math.floor(i / 2) + 1;
      const whiteMove = moveHistory[i];
      const blackMove = moveHistory[i + 1];
      moves.push({ moveNumber, whiteMove, blackMove });
    }
    return moves;
  };

  const formattedMoves = formatMoves();

  return (
    <Card className="bg-surface shadow-lg mt-6">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Game History</h3>
        <div className="max-h-32 overflow-y-auto">
          {formattedMoves.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">
              No moves yet. Make your first move to begin the game!
            </p>
          ) : (
            <div className="space-y-1">
              {formattedMoves.map((move, index) => (
                <div
                  key={index}
                  className={`flex justify-between items-center py-1 px-2 rounded hover:bg-dark transition-colors ${
                    index === formattedMoves.length - 1 && !move.blackMove
                      ? 'bg-primary/20'
                      : ''
                  }`}
                >
                  <span className="text-gray-300 w-8">{move.moveNumber}.</span>
                  <span className="text-white flex-1 text-center">
                    {move.whiteMove}
                  </span>
                  <span className="text-gray-400 flex-1 text-center">
                    {move.blackMove || '-'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
