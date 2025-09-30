import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings, Sword } from "lucide-react";

export function Header() {
  const [aiStatus] = useState(true);

  return (
    <header className="bg-surface border-b border-gray-600 px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Sword className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">ChessPal</h1>
            <p className="text-sm text-gray-300">AI Chess Assistant for Chess.com</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-dark px-3 py-2 rounded-lg flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${aiStatus ? 'bg-secondary animate-pulse' : 'bg-gray-500'}`}></div>
            <span className="text-sm text-gray-300">
              {aiStatus ? 'AI Ready' : 'AI Offline'}
            </span>
          </div>
          <Button 
            className="bg-primary hover:bg-purple-600 text-white"
            size="sm"
          >
            <Settings className="mr-2" size={16} />
            Settings
          </Button>
        </div>
      </div>
    </header>
  );
}
