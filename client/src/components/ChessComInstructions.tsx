import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Chrome, 
  Download, 
  ExternalLink, 
  Play, 
  Settings, 
  Lightbulb,
  CheckCircle,
  ArrowRight,
  Globe
} from "lucide-react";

export function ChessComInstructions() {
  const handleInstallExtension = () => {
    // This would open the Chrome Web Store link
    window.open('https://chrome.google.com/webstore', '_blank');
  };

  const handleOpenChessCom = () => {
    window.open('https://chess.com', '_blank');
  };

  return (
    <Card className="bg-surface shadow-lg border-primary/20">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <Chrome className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Use ChessPal on Chess.com</h2>
              <p className="text-gray-300 text-sm">Get AI assistance while playing live games</p>
            </div>
          </div>
          <Badge className="bg-secondary text-white px-3 py-1">
            <CheckCircle className="mr-1" size={14} />
            Ready to Deploy
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Chrome Extension Setup */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center">
              <Chrome className="mr-2 text-primary" size={18} />
              Chrome Extension
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">1</span>
                </div>
                <div>
                  <p className="text-gray-300 text-sm">
                    <strong className="text-white">Install Extension:</strong> Download and install the ChessPal Chrome extension from the Chrome Web Store
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">2</span>
                </div>
                <div>
                  <p className="text-gray-300 text-sm">
                    <strong className="text-white">Open Chess.com:</strong> Navigate to chess.com and start or join a game
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">3</span>
                </div>
                <div>
                  <p className="text-gray-300 text-sm">
                    <strong className="text-white">AI Sidebar Appears:</strong> ChessPal will automatically inject a floating sidebar with move suggestions
                  </p>
                </div>
              </div>
            </div>

            <Button 
              onClick={handleInstallExtension}
              className="w-full bg-primary hover:bg-purple-600 text-white"
            >
              <Download className="mr-2" size={16} />
              Install Chrome Extension
            </Button>
          </div>

          {/* Web App Demo */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center">
              <Globe className="mr-2 text-secondary" size={18} />
              Web App Demo
            </h3>
            
            <div className="bg-dark rounded-lg p-4 border border-secondary/30">
              <p className="text-gray-300 text-sm mb-3">
                Try ChessPal's features right here in your browser! This web version lets you:
              </p>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-center">
                  <CheckCircle className="mr-2 text-secondary" size={14} />
                  Practice with AI move suggestions
                </li>
                <li className="flex items-center">
                  <CheckCircle className="mr-2 text-secondary" size={14} />
                  Get playful feedback on your moves
                </li>
                <li className="flex items-center">
                  <CheckCircle className="mr-2 text-secondary" size={14} />
                  Export games as PGN files
                </li>
                <li className="flex items-center">
                  <CheckCircle className="mr-2 text-secondary" size={14} />
                  Learn chess patterns and tactics
                </li>
              </ul>
            </div>

            <Button 
              onClick={handleOpenChessCom}
              variant="outline"
              className="w-full border-secondary hover:border-secondary hover:bg-secondary/10 text-secondary hover:text-secondary"
            >
              <ExternalLink className="mr-2" size={16} />
              Open Chess.com
            </Button>
          </div>
        </div>

        {/* Features Overview */}
        <div className="mt-8 pt-6 border-t border-gray-600">
          <h3 className="text-lg font-semibold text-white mb-4">Features on Chess.com</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-dark rounded-lg p-4 text-center">
              <Lightbulb className="mx-auto mb-2 text-accent" size={24} />
              <h4 className="text-white font-medium text-sm mb-1">Move Suggestions</h4>
              <p className="text-gray-400 text-xs">Get AI-powered move recommendations during games</p>
            </div>
            
            <div className="bg-dark rounded-lg p-4 text-center">
              <Play className="mx-auto mb-2 text-primary" size={24} />
              <h4 className="text-white font-medium text-sm mb-1">Live Analysis</h4>
              <p className="text-gray-400 text-xs">Real-time position evaluation and explanations</p>
            </div>
            
            <div className="bg-dark rounded-lg p-4 text-center">
              <Settings className="mx-auto mb-2 text-secondary" size={24} />
              <h4 className="text-white font-medium text-sm mb-1">Coach Mode</h4>
              <p className="text-gray-400 text-xs">Compare your moves with AI suggestions to improve</p>
            </div>
          </div>
        </div>

        {/* Warning */}
        <div className="mt-6 bg-accent/20 border border-accent/30 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-dark text-xs font-bold">!</span>
            </div>
            <div>
              <h4 className="text-accent font-medium text-sm mb-1">Fair Play Notice</h4>
              <p className="text-gray-300 text-xs">
                ChessPal is designed for learning and practice. Please respect Chess.com's fair play policies and use AI assistance appropriately during casual games only.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}