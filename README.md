# ChessPal - AI Chess Assistant for Chess.com

ChessPal is an AI-powered chess assistant that works both as a Chrome extension for Chess.com and as a standalone web application. Get intelligent move suggestions, playful feedback, and improve your chess game with DeepSeek/OpenAI integration.

## 🚀 Features

- **AI Move Suggestions**: Get the best move recommendations powered by DeepSeek/OpenAI
- **Position Analysis**: Detailed explanations of why moves are good or bad
- **Playful Feedback**: Fun, educational commentary in the style of a chess streamer
- **Alternative Moves**: See multiple good options with evaluations
- **Coach Mode**: Compare your moves with AI suggestions to improve
- **PGN Export**: Save and share your games
- **Real-time Integration**: Works seamlessly with Chess.com games

## 🎯 Two Ways to Use ChessPal

### 1. Chrome Extension (For Chess.com)
Use ChessPal directly on Chess.com with a floating AI sidebar that provides real-time assistance.

### 2. Web Application (Practice & Demo)
Use the standalone web app to practice and learn chess concepts with AI guidance.

## 📦 Installation

### Chrome Extension Setup

1. **Download the Extension**
   ```bash
   git clone <repository-url>
   cd chesspal/chrome-extension
   ```

2. **Install in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked" and select the `chrome-extension` folder
   - The ChessPal icon should appear in your Chrome toolbar

3. **Start Using**
   - Navigate to [Chess.com](https://chess.com)
   - Start or join a game
   - The ChessPal sidebar will automatically appear
   - Click "Suggest Best Move" for AI assistance

### Web Application Setup

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd chesspal
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Start the Application**
   ```bash
   npm run dev
   ```

5. **Open in Browser**
   Navigate to `http://localhost:5000`

## 🔑 API Key Setup

ChessPal uses OpenAI API for intelligent chess analysis. You'll need an API key:

1. Go to [OpenAI Platform](https://platform.openai.com)
2. Create an account if you don't have one
3. Navigate to API Keys section
4. Create a new API key
5. Add it to your environment variables or the Replit secrets

The API key should start with `sk-` and be kept secure.

## 🎮 How to Use on Chess.com

### Getting Started
1. Install the Chrome extension (see installation above)
2. Go to [Chess.com](https://chess.com) and start a game
3. Look for the ChessPal sidebar on the right side of the screen

### Using AI Suggestions
1. **Click "Suggest Best Move"** - Get AI analysis of the current position
2. **Review the recommendation** - See the suggested move with evaluation
3. **Read the explanation** - Understand why the move is good
4. **Check alternatives** - See other viable options

### Features in the Sidebar
- **Move Suggestions**: AI-powered recommendations
- **Position Evaluation**: Numerical assessment of the position
- **Playful Feedback**: Fun, educational commentary
- **Coach Mode**: Compare your moves with AI suggestions
- **Settings**: Adjust difficulty level and preferences
- **Export**: Save games as PGN files

### Settings Options
- **AI Difficulty**: From Beginner to Expert (affects move complexity)
- **Coach Mode**: Auto-analyze positions after each move
- **Playful Feedback**: Toggle fun commentary on/off
- **Auto-Analysis**: Automatically suggest moves when positions change

## 🧠 AI Analysis Features

### Move Quality Assessment
ChessPal categorizes moves into four types:
- **Excellent** (🔥): Outstanding moves that significantly improve your position
- **Good** (💪): Solid moves that maintain or slightly improve your position
- **Questionable** (🤔): Moves that might not be optimal
- **Blunder** (🛑): Moves that significantly worsen your position

### Feedback Examples
- **Excellent**: "Absolutely crushing! 🔥 That move was *chef's kiss* perfection!"
- **Good**: "Solid move! Your chess fundamentals are showing! 💪"
- **Questionable**: "Hmm... that piece looks a bit lonely over there 🤔"
- **Blunder**: "Uh oh! That knight's about to become toast! 🍞⚰️"

## 🏗️ Technical Architecture

### Frontend
- **React** with TypeScript
- **Tailwind CSS** for styling
- **Wouter** for routing
- **TanStack Query** for API state management
- **Chess.js** for chess logic

### Backend
- **Express.js** server
- **DeepSeek AI** integration via OpenRouter
- **In-memory storage** for game data
- **RESTful API** for chess analysis

### Chrome Extension
- **Manifest V3** compatibility
- **Content scripts** for Chess.com integration
- **Background service worker** for state management
- **Popup interface** for quick access

## 📡 API Endpoints

### Analysis
- `POST /api/analyze` - Analyze chess position
- `POST /api/feedback` - Get playful move feedback

### Games
- `POST /api/games` - Create new game
- `GET /api/games/:id` - Get game details
- `PUT /api/games/:id` - Update game
- `GET /api/games/:id/pgn` - Export game as PGN

## 🔧 Development

### Project Structure
```
chesspal/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── lib/            # Utilities and API clients
│   │   └── hooks/          # Custom React hooks
├── server/                 # Backend Express server
│   ├── lib/                # Server utilities
│   ├── routes.ts           # API routes
│   └── storage.ts          # Data storage layer
├── chrome-extension/       # Chrome extension files
│   ├── manifest.json       # Extension manifest
│   ├── content.js          # Chess.com integration
│   ├── popup.html          # Extension popup
│   └── styles.css          # Extension styles
├── shared/                 # Shared types and schemas
└── README.md              # This file
```

### Running in Development
```bash
# Start the full-stack application
npm run dev

# This starts both:
# - Express server on port 5000
# - Vite dev server for hot reloading
```

### Building for Production
```bash
npm run build
```

## 🚨 Fair Play & Ethics

**Important**: ChessPal is designed for learning and practice. Please use it responsibly:

- ✅ **DO**: Use for analysis of your completed games
- ✅ **DO**: Use in casual/friendly games with opponent consent
- ✅ **DO**: Use for learning and understanding chess concepts
- ❌ **DON'T**: Use in rated tournaments or competitive matches
- ❌ **DON'T**: Use without disclosing to your opponent in serious games
- ❌ **DON'T**: Violate Chess.com's fair play policies

Always respect the fair play guidelines of chess platforms and your opponents.

## 📜 License

This project is licensed under the MIT License. See LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🐛 Issues & Support

If you encounter any issues:
1. Check the [Issues](https://github.com/your-repo/chesspal/issues) page
2. Create a new issue with detailed description
3. Include browser version, Chess.com page URL, and error messages

## 🙏 Acknowledgments

- **DeepSeek AI** for powerful chess analysis capabilities
- **Chess.com** for providing the platform for chess games
- **Chess.js** library for chess logic implementation
- **OpenRouter** for AI API access
- The chess community for inspiration and feedback

## 🚀 Deployment

### Replit Deployment
This project is configured for easy deployment on Replit:

1. Import the repository to Replit
2. Add your `OPENAI_API_KEY` to Replit secrets
3. Click "Run" to start the application
4. Your ChessPal web app will be available at `https://your-repl-name.replit.app`

### Chrome Web Store
To publish the extension:
1. Zip the `chrome-extension` folder
2. Upload to Chrome Web Store Developer Dashboard
3. Follow Google's review process

---

**Happy Chess Playing! ⚔️**

Made with ❤️ for the chess community. Improve your game, one move at a time.
