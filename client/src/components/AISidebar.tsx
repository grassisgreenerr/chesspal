import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChessAI } from "@/lib/chess-ai";
import { useToast } from "@/hooks/use-toast";
import { 
  Bot, 
  Wand2, 
  MessageCircle, 
  Settings, 
  Zap, 
  Undo, 
  Lightbulb, 
  TrendingUp, 
  Puzzle,
  Star,
  ThumbsUp,
  AlertTriangle
} from "lucide-react";

interface AISidebarProps {
  currentFen: string;
  moveHistory: string[];
  gameId?: number;
}

export function AISidebar({ currentFen, moveHistory, gameId }: AISidebarProps) {
  const [difficultyLevel, setDifficultyLevel] = useState([4]);
  const [coachMode, setCoachMode] = useState(true);
  const [playfulFeedback, setPlayfulFeedback] = useState(true);
  const [autoAnalysis, setAutoAnalysis] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const analyzeMutation = useMutation({
    mutationFn: () => ChessAI.analyzePosition(currentFen, moveHistory, gameId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/analyze'] });
    },
    onError: (error) => {
      toast({
        title: "Analysis failed",
        description: "Unable to get AI suggestion. Please try again.",
        variant: "destructive",
      });
    }
  });

  const { data: currentAnalysis, isLoading: isAnalyzing } = useQuery({
    queryKey: ['/api/analyze', currentFen],
    queryFn: () => ChessAI.analyzePosition(currentFen, moveHistory, gameId),
    enabled: false, // Only run when manually triggered
  });

  const handleGetSuggestion = () => {
    analyzeMutation.mutate();
  };

  const handleUndo = () => {
    toast({
      title: "Undo requested",
      description: "This would undo the last move",
    });
  };

  const handleHint = () => {
    if (!currentAnalysis) {
      handleGetSuggestion();
    } else {
      toast({
        title: "Hint",
        description: "Look for tactical opportunities in the center!",
      });
    }
  };

  const handleAnalysis = () => {
    toast({
      title: "Analysis mode",
      description: "Detailed position analysis coming soon!",
    });
  };

  const handlePuzzles = () => {
    toast({
      title: "Puzzle mode",
      description: "Chess puzzles feature coming soon!",
    });
  };

  const getDifficultyLabel = (level: number) => {
    const labels = ['Beginner', 'Novice', 'Intermediate', 'Advanced', 'Expert'];
    return labels[level - 1] || 'Expert';
  };

  const renderFeedbackIcon = (feedback: string) => {
    if (feedback.includes('crushing') || feedback.includes('excellent')) {
      return <ThumbsUp className="text-secondary" size={16} />;
    }
    if (feedback.includes('careful') || feedback.includes('hmm')) {
      return <AlertTriangle className="text-accent" size={16} />;
    }
    return <MessageCircle className="text-primary" size={16} />;
  };

  return (
    <div className="space-y-6">
      {/* AI Suggestion Panel */}
      <Card className="bg-surface shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center">
              <Bot className="mr-2 text-primary" size={20} />
              AI Suggestion
            </h3>
            <Badge variant="secondary" className="bg-secondary/20 text-secondary">
              <Star className="mr-1" size={12} />
              {getDifficultyLabel(difficultyLevel[0])}
            </Badge>
          </div>
          
          <div className="space-y-4">
            <Button 
              onClick={handleGetSuggestion}
              disabled={isAnalyzing || analyzeMutation.isPending}
              className="w-full bg-primary hover:bg-purple-600 text-white py-3 font-semibold transform hover:scale-105 transition-all duration-200"
            >
              <Wand2 className="mr-2" size={18} />
              {isAnalyzing || analyzeMutation.isPending ? 'Analyzing...' : 'Suggest Best Move'}
            </Button>
            
            {(currentAnalysis || analyzeMutation.data) && (
              <div className="bg-dark rounded-lg p-4 border border-primary/30">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="text-white" size={16} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-white font-semibold">Recommended:</span>
                      <span className="bg-primary text-white px-2 py-1 rounded text-sm font-mono">
                        {(currentAnalysis || analyzeMutation.data)?.bestMove}
                      </span>
                      <Badge 
                        className={`${ChessAI.getEvaluationColor((currentAnalysis || analyzeMutation.data)?.evaluation || 0)} bg-secondary text-dark`}
                      >
                        {ChessAI.formatEvaluation((currentAnalysis || analyzeMutation.data)?.evaluation || 0)}
                      </Badge>
                    </div>
                    <p className="text-gray-300 text-sm mb-3">
                      {(currentAnalysis || analyzeMutation.data)?.explanation}
                    </p>
                    
                    <div className="space-y-2">
                      {(currentAnalysis || analyzeMutation.data)?.alternatives.map((alt, index) => (
                        <div key={index} className="text-sm">
                          <span className="text-gray-400">Alternative {index + 1}:</span>
                          <span className="text-accent ml-2 font-mono">{alt.move}</span>
                          <span className="text-gray-400 ml-2">
                            {ChessAI.formatEvaluation(alt.evaluation)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Feedback Panel */}
      <Card className="bg-surface shadow-lg">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <MessageCircle className="mr-2 text-accent" size={20} />
            ChessPal Feedback
          </h3>
          
          <div className="space-y-3">
            {(currentAnalysis || analyzeMutation.data)?.feedback ? (
              <div className="bg-primary/20 border border-primary/30 rounded-lg p-3">
                <div className="flex items-center space-x-2 mb-1">
                  {renderFeedbackIcon((currentAnalysis || analyzeMutation.data)?.feedback || '')}
                  <span className="text-primary font-medium text-sm">AI Feedback</span>
                </div>
                <p className="text-gray-300 text-sm">
                  {(currentAnalysis || analyzeMutation.data)?.feedback}
                </p>
              </div>
            ) : (
              <div className="bg-secondary/20 border border-secondary/30 rounded-lg p-3">
                <div className="flex items-center space-x-2 mb-1">
                  <ThumbsUp className="text-secondary" size={16} />
                  <span className="text-secondary font-medium text-sm">Ready to help!</span>
                </div>
                <p className="text-gray-300 text-sm">
                  Make a move or click "Suggest Best Move" to get AI analysis and playful feedback! 🚀
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Settings Panel */}
      <Card className="bg-surface shadow-lg">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Settings className="mr-2 text-gray-400" size={20} />
            Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                AI Difficulty Level
              </label>
              <Slider
                value={difficultyLevel}
                onValueChange={setDifficultyLevel}
                max={5}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Beginner</span>
                <span>{getDifficultyLabel(difficultyLevel[0])}</span>
                <span>Expert</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-300">Coach Mode</span>
              <Switch
                checked={coachMode}
                onCheckedChange={setCoachMode}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-300">Playful Feedback</span>
              <Switch
                checked={playfulFeedback}
                onCheckedChange={setPlayfulFeedback}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-300">Auto-Analysis</span>
              <Switch
                checked={autoAnalysis}
                onCheckedChange={setAutoAnalysis}
              />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Quick Actions */}
      <Card className="bg-surface shadow-lg">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Zap className="mr-2 text-accent" size={20} />
            Quick Actions
          </h3>
          
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={handleUndo}
              className="bg-dark hover:bg-gray-600 text-gray-300 hover:text-white py-3 text-sm font-medium transition-colors duration-200 flex flex-col items-center space-y-1"
            >
              <Undo size={18} />
              <span>Undo Move</span>
            </Button>
            
            <Button
              onClick={handleHint}
              className="bg-dark hover:bg-gray-600 text-gray-300 hover:text-white py-3 text-sm font-medium transition-colors duration-200 flex flex-col items-center space-y-1"
            >
              <Lightbulb size={18} />
              <span>Hint</span>
            </Button>
            
            <Button
              onClick={handleAnalysis}
              className="bg-dark hover:bg-gray-600 text-gray-300 hover:text-white py-3 text-sm font-medium transition-colors duration-200 flex flex-col items-center space-y-1"
            >
              <TrendingUp size={18} />
              <span>Analysis</span>
            </Button>
            
            <Button
              onClick={handlePuzzles}
              className="bg-dark hover:bg-gray-600 text-gray-300 hover:text-white py-3 text-sm font-medium transition-colors duration-200 flex flex-col items-center space-y-1"
            >
              <Puzzle size={18} />
              <span>Puzzles</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
