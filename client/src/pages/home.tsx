import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { ChessBoard } from "@/components/ChessBoard";
import { GameHistory } from "@/components/GameHistory";
import { AISidebar } from "@/components/AISidebar";
import { ChessComInstructions } from "@/components/ChessComInstructions";
import { Footer } from "@/components/Footer";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [currentFen, setCurrentFen] = useState("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [pgn, setPgn] = useState("");
  const [gameId, setGameId] = useState<number | undefined>();

  const createGameMutation = useMutation({
    mutationFn: (gameData: { pgn: string; fen: string; moves: string[] }) =>
      apiRequest('POST', '/api/games', gameData),
    onSuccess: async (response) => {
      const game = await response.json();
      setGameId(game.id);
    }
  });

  const updateGameMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: { pgn: string; fen: string; moves: string[] } }) =>
      apiRequest('PUT', `/api/games/${id}`, updates),
  });

  const handleMoveUpdate = (newFen: string, newMoveHistory: string[], newPgn: string) => {
    setCurrentFen(newFen);
    setMoveHistory(newMoveHistory);
    setPgn(newPgn);

    const gameData = {
      pgn: newPgn,
      fen: newFen,
      moves: newMoveHistory,
      userId: null,
      result: null
    };

    if (gameId) {
      updateGameMutation.mutate({ id: gameId, updates: gameData });
    } else if (newMoveHistory.length > 0) {
      createGameMutation.mutate(gameData);
    }
  };

  const handlePositionAnalysis = (fen: string, history: string[]) => {
    // This will trigger the AI analysis in the sidebar
    console.log('Position analysis requested for:', fen);
  };

  return (
    <div className="min-h-screen bg-dark text-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Chess.com Integration Instructions */}
        <div className="mb-8">
          <ChessComInstructions />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <ChessBoard 
            onMoveUpdate={handleMoveUpdate}
            onPositionAnalysis={handlePositionAnalysis}
          />
          <GameHistory moveHistory={moveHistory} />
          
          <AISidebar 
            currentFen={currentFen}
            moveHistory={moveHistory}
            gameId={gameId}
          />
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
