import { apiRequest } from "./queryClient";
import type { AISuggestion } from "@shared/schema";

export class ChessAI {
  static async analyzePosition(
    fen: string, 
    moveHistory: string[] = [], 
    gameId?: number
  ): Promise<AISuggestion> {
    const response = await apiRequest('POST', '/api/analyze', {
      fen,
      moveHistory,
      gameId
    });
    
    return await response.json();
  }

  static async getPlayfulFeedback(moveQuality: 'excellent' | 'good' | 'questionable' | 'blunder'): Promise<string> {
    const response = await apiRequest('POST', '/api/feedback', {
      moveQuality
    });
    
    const data = await response.json();
    return data.feedback;
  }

  static evaluateMoveQuality(evaluation: number, previousEvaluation: number = 0): 'excellent' | 'good' | 'questionable' | 'blunder' {
    const difference = evaluation - previousEvaluation;
    
    if (difference >= 2) return 'excellent';
    if (difference >= 0.5) return 'good';
    if (difference >= -0.5) return 'questionable';
    return 'blunder';
  }

  static formatEvaluation(evaluation: number | string): string {
    const num = typeof evaluation === 'string' ? parseFloat(evaluation) : evaluation;
    if (isNaN(num)) return '0.0';
    if (num > 0) {
      return `+${num.toFixed(1)}`;
    }
    return num.toFixed(1);
  }

  static getEvaluationColor(evaluation: number | string): string {
    const num = typeof evaluation === 'string' ? parseFloat(evaluation) : evaluation;
    if (isNaN(num)) return 'text-gray-400';
    if (num > 1) return 'text-green-400';
    if (num > 0) return 'text-green-300';
    if (num > -1) return 'text-yellow-400';
    return 'text-red-400';
  }
}
