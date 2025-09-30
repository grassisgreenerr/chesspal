import { Button } from "@/components/ui/button";
import { Sword, Download, Github, Twitter, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-surface border-t border-gray-600 px-6 py-8 mt-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Sword className="text-white" size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white">ChessPal</h3>
            </div>
            <p className="text-gray-400 text-sm">
              Your AI-powered chess companion for Chess.com. Get better moves, learn faster, and have more fun playing chess with real-time AI assistance.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-medium mb-3">Features</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>• AI Move Suggestions</li>
              <li>• Game Analysis</li>
              <li>• Playful Feedback</li>
              <li>• PGN Export</li>
              <li>• Coach Mode</li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-medium mb-3">Get Started</h4>
            <div className="space-y-3">
              <Button className="w-full bg-primary hover:bg-purple-600 text-white text-sm font-medium">
                <Download className="mr-2" size={16} />
                Chrome Extension
              </Button>
              <Button variant="outline" className="w-full border-gray-600 hover:border-gray-500 text-gray-300 hover:text-white text-sm font-medium">
                <Github className="mr-2" size={16} />
                View on GitHub
              </Button>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-600 mt-8 pt-6 flex items-center justify-between">
          <p className="text-gray-400 text-sm">© 2024 ChessPal. Built with DeepSeek AI & MCP Sword Engine.</p>
          <div className="flex space-x-4">
            <button className="text-gray-400 hover:text-white transition-colors">
              <Twitter size={16} />
            </button>
            <button className="text-gray-400 hover:text-white transition-colors">
              <Github size={16} />
            </button>
            <button className="text-gray-400 hover:text-white transition-colors">
              <MessageCircle size={16} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
