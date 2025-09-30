import { Chess } from 'chess.js';

export class ChessGame {
  private game: Chess;
  private moveHistory: string[] = [];

  constructor(fen?: string) {
    this.game = new Chess(fen);
  }

  makeMove(move: string | { from: string; to: string; promotion?: string }) {
    try {
      const result = this.game.move(move);
      if (result) {
        this.moveHistory.push(result.san);
        return result;
      }
      return null;
    } catch (error) {
      console.error('Invalid move:', error);
      return null;
    }
  }

  undoMove() {
    const move = this.game.undo();
    if (move) {
      this.moveHistory.pop();
    }
    return move;
  }

  isGameOver() {
    return this.game.isGameOver();
  }

  isCheck() {
    return this.game.inCheck();
  }

  isCheckmate() {
    return this.game.isCheckmate();
  }

  isDraw() {
    return this.game.isDraw();
  }

  getValidMoves(square?: string) {
    return this.game.moves({ square, verbose: true });
  }

  getFen() {
    return this.game.fen();
  }

  getPgn() {
    return this.game.pgn();
  }

  getTurn() {
    return this.game.turn();
  }

  getMoveHistory() {
    return [...this.moveHistory];
  }

  getBoard() {
    return this.game.board();
  }

  getMoveNumber() {
    return Math.ceil(this.moveHistory.length / 2);
  }

  getGameStatus() {
    if (this.isCheckmate()) {
      return this.getTurn() === 'w' ? 'Black wins by checkmate' : 'White wins by checkmate';
    }
    if (this.isDraw()) {
      return 'Draw';
    }
    if (this.isCheck()) {
      return this.getTurn() === 'w' ? 'White in check' : 'Black in check';
    }
    return this.getTurn() === 'w' ? 'White to move' : 'Black to move';
  }

  reset() {
    this.game.reset();
    this.moveHistory = [];
  }

  loadPgn(pgn: string) {
    const success = this.game.loadPgn(pgn);
    if (success) {
      this.moveHistory = this.game.history();
    }
    return success;
  }

  loadFen(fen: string) {
    const success = this.game.load(fen);
    if (success) {
      this.moveHistory = this.game.history();
    }
    return success;
  }
}
