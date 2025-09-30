class ChessPalExtension {
  constructor() {
    this.sidebar = null;
    this.currentFen = null;
    this.moveHistory = [];
    this.gameObserver = null;
    this.apiBaseUrl = 'https://e2626bea-ced9-4b76-ba5a-d57c6a9aa1ec-00-310gy8226qgrb.spock.replit.dev' || 'http://localhost:5000'; // Current Replit deployment URL
    this.debugEnabled = true;

    this.init();
  }

  init() {
    // Wait for page to load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setupExtension());
    } else {
      this.setupExtension();
    }
  }

  setupExtension() {
    // Check if we're on a chess game page
    if (this.isChessGamePage()) {
      this.createSidebar();
      this.observeGameState();
    }
  }

  isChessGamePage() {
    // Check for chess.com game indicators
    return window.location.pathname.includes('/game/') || 
           window.location.pathname.includes('/live/') ||
           document.querySelector('.board') !== null ||
           document.querySelector('#board-layout-main') !== null;
  }

  createSidebar() {
    // Remove existing sidebar if present
    if (this.sidebar) {
      this.sidebar.remove();
    }
    
    // Add debug panel styles
    const style = document.createElement('style');
    style.textContent = `
      #chesspal-debug {
        max-height: 200px;
        overflow-y: auto;
        background: #f5f5f5;
        padding: 8px;
        border-radius: 4px;
        margin-top: 10px;
        font-family: monospace;
        font-size: 11px;
        border: 1px solid #ddd;
      }
      .debug-entry {
        border-bottom: 1px solid #e0e0e0;
        padding: 4px 0;
        word-break: break-all;
      }
      .debug-entry pre {
        margin: 4px 0 0 0;
        white-space: pre-wrap;
        color: #666;
      }
      .position-indicator {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        margin-right: 5px;
      }
      .position-active {
        background-color: #4caf50;
      }
      .position-inactive {
        background-color: #f44336;
      }`;
    document.head.appendChild(style);

    // Create sidebar container
    this.sidebar = document.createElement('div');
    this.sidebar.id = 'chesspal-sidebar';
    this.sidebar.innerHTML = this.getSidebarHTML();
    
    // Add sidebar to page
    document.body.appendChild(this.sidebar);
    
    // Add event listeners
    this.attachEventListeners();
    
    console.log('ChessPal: Sidebar injected successfully');
  }

  getSidebarHTML() {
    return `
      <div class="chesspal-container">
        <div class="chesspal-header">
          <div class="chesspal-logo">
            <span class="chesspal-icon">⚔️</span>
            <h3>ChessPal</h3>
          </div>
          <div class="chesspal-status">
            <div class="status-indicator active"></div>
            <span>AI Ready</span>
          </div>
        </div>
        
        <div class="chesspal-content">
          <!-- AI Suggestion Panel -->
          <div class="chesspal-panel">
            <h4>AI Suggestion</h4>
            <button id="chesspal-suggest" class="btn-primary">
              🪄 Suggest Best Move
            </button>
            <div id="chesspal-analysis" class="analysis-result" style="display: none;">
              <div class="move-suggestion">
                <span class="label">Recommended:</span>
                <span id="best-move" class="move-text"></span>
                <span id="evaluation" class="evaluation"></span>
              </div>
              <p id="explanation" class="explanation"></p>
              <div id="alternatives" class="alternatives"></div>
            </div>
          </div>
          
          <!-- Feedback Panel -->
          <div class="chesspal-panel">
            <h4>🎮 ChessPal Feedback</h4>
            <div id="chesspal-feedback" class="feedback-content">
              <p>Make a move to get AI analysis and playful feedback! 🚀</p>
            </div>
          </div>
          
          <!-- Settings Panel -->
          <div class="chesspal-panel">
            <h4>⚙️ Settings</h4>
            <div class="setting-item">
              <label>AI Difficulty:</label>
              <select id="difficulty-level">
                <option value="1">Beginner</option>
                <option value="2">Novice</option>
                <option value="3">Intermediate</option>
                <option value="4" selected>Advanced</option>
                <option value="5">Expert</option>
              </select>
            </div>
            <div class="setting-item">
              <label>
                <input type="checkbox" id="coach-mode" checked> Coach Mode
              </label>
            </div>
            <div class="setting-item">
              <label>
                <input type="checkbox" id="playful-feedback" checked> Playful Feedback
              </label>
            </div>
          </div>
          
          <!-- Quick Actions -->
          <div class="chesspal-panel">
            <h4>⚡ Quick Actions</h4>
            <div class="action-buttons">
              <button id="chesspal-hint" class="btn-secondary">💡 Hint</button>
              <button id="chesspal-export" class="btn-secondary">📥 Export PGN</button>
            </div>
          </div>
        </div>
        
        <!-- Minimize/Maximize Button -->
        <button id="chesspal-toggle" class="toggle-btn">−</button>
      </div>
    `;
  }

  attachEventListeners() {
    // Suggest move button
    document.getElementById('chesspal-suggest').addEventListener('click', () => {
      this.getSuggestion();
    });
    
    // Hint button
    document.getElementById('chesspal-hint').addEventListener('click', () => {
      this.showHint();
    });
    
    // Export PGN button
    document.getElementById('chesspal-export').addEventListener('click', () => {
      this.exportPGN();
    });
    
    // Toggle sidebar
    document.getElementById('chesspal-toggle').addEventListener('click', () => {
      this.toggleSidebar();
    });
  }

  observeGameState() {
    // Clear any existing observer to prevent duplicates
    if (this.gameObserver) {
      this.gameObserver.disconnect();
    }

    // Create a new observer with debounce
    let debounceTimer;
    const debounceDelay = 300; // ms
    
    const checkForChanges = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        this.checkForNewMoves();
      }, debounceDelay);
    };

    // Create observer instance
    this.gameObserver = new MutationObserver((mutations) => {
      const relevantMutation = mutations.some(mutation => {
        // Check for relevant mutations
        return (
          mutation.type === 'childList' ||
          (mutation.type === 'attributes' && 
           (mutation.attributeName === 'class' || 
            mutation.attributeName === 'data-fen' ||
            mutation.attributeName === 'data-board-fen'))
        );
      });

      if (relevantMutation) {
        checkForChanges();
      }
    });

    // Define elements to observe
    const selectorsToObserve = [
      // Board elements
      '.board',
      '.board-area',
      '.board-container',
      '.board-layout-chessboard',
      '.board-layout-main',
      '.board-layout-chessboard-board',
      '.game-state',
      
      // Move list and game info
      '.move-list',
      '.game-info',
      '.moves',
      '.pgn',
      
      // Player and clock info
      '.player',
      '.clock',
      '.clock-top',
      '.clock-bottom',
      
      // Highlight and selection
      '.highlight',
      '.selected',
      '.last-move',
      '.move-square',
      '.move-square-inner'
    ];

    // Start observing elements
    selectorsToObserve.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        this.gameObserver.observe(element, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class', 'data-fen', 'data-board-fen']
        });
      });
    });

    // Also observe the entire board area
    const boardArea = document.querySelector('.board-area, .board-layout-chessboard, .board-layout-main');
    if (boardArea) {
      this.gameObserver.observe(boardArea, {
        childList: true,
        subtree: true,
        attributes: true
      });
    }

    // Initial check
    this.checkForNewMoves();
  }

  checkForNewMoves() {
    try {
      this.debugLog('Checking for position changes...');
      
      // Get current position and moves
      const fen = this.extractCurrentFEN();
      const moves = this.extractMoveHistory();
      
      // Debug logging
      this.debugLog('Current FEN:', fen);
      this.debugLog('Current move history:', moves);
      
      if (!fen) {
        this.debugLog('Could not determine current position', 'warn');
        this.showPositionStatus('❌ Could not detect board position', 'error');
        return;
      }
      
      // Check if position or moves have changed
      const positionChanged = fen !== this.currentFen;
      const movesChanged = JSON.stringify(moves) !== JSON.stringify(this.moveHistory);
      
      if (positionChanged || movesChanged) {
        this.debugLog('Game state changed, updating...');
        
        // Update state
        this.currentFen = fen;
        this.moveHistory = moves;
        
        // Visual feedback
        this.showPositionStatus('🎯 Position updated', 'success');
        
        // Update UI to reflect current position
        this.updatePositionDisplay();
        
        // Auto-analyze if coach mode is enabled
        if (document.getElementById('coach-mode')?.checked) {
          this.debugLog('Auto-analyzing position...');
          this.analyzePosition();
        }
      } else {
        this.debugLog('No position changes detected');
      }
    } catch (error) {
      this.debugLog('Error checking moves:', error);
      this.showPositionStatus(`Error: ${error.message}`, 'error');
    }
  }

  extractCurrentFEN() {
    try {
      // Try different methods to get FEN
      const boardContainer = this.getBoardContainer();
      const boardContainerFen = boardContainer ? this.getFenFromBoardContainer(boardContainer) : null;
      
      const moveList = this.getMoveList();
      const moveListFen = moveList ? this.getFenFromMoveList(moveList) : null;
      
      const pieceElements = this.getBoardPieces();
      const piecesFen = pieceElements ? this.parseFenFromPieces(pieceElements) : null;
      
      const urlFen = this.getFenFromUrl();
      const boardAttrs = this.getBoardAttributes();
      const attrsFen = boardAttrs ? this.parseFenFromAttributes(boardAttrs) : null;
      
      // Try to get FEN from game state object
      const gameStateObj = this.getGameStateObject();
      if (gameStateObj && gameStateObj.fen) {
        this.debugLog('Got FEN from game state object', gameStateObj.fen);
        return gameStateObj.fen;
      }
      
      // Try to get FEN from board container
      if (boardContainerFen) {
        this.debugLog('Got FEN from board container', boardContainerFen);
        return boardContainerFen;
      }
      
      // Try to get FEN from move list
      if (moveListFen) {
        this.debugLog('Got FEN from move list', moveListFen);
        return moveListFen;
      }
      
      // Try to parse FEN from pieces
      if (piecesFen) {
        this.debugLog('Parsed FEN from pieces', piecesFen);
        return piecesFen;
      }
      
      // If all else fails, try to get from URL parameters
      if (urlFen) {
        this.debugLog('Got FEN from URL', urlFen);
        return urlFen;
      }
      
      // If we still can't get FEN, try to get from board container attributes
      if (attrsFen) {
        this.debugLog('Parsed FEN from board attributes', attrsFen);
        return attrsFen;
      }
      
      this.debugLog('Could not detect FEN using any method', {
        boardComponent: !!boardContainer,
        gameStateObj: !!gameStateObj,
        boardContainer: !!boardContainer,
        moveList: !!moveList,
        pieces: pieceElements?.length || 0,
        urlFen: !!urlFen
      });
      
      // If we still can't get FEN, return null instead of default position
      return null;
      
    } catch (error) {
      this.debugLog('Error extracting FEN:', error);
      return null;
    }
  }

  getGameStateObject() {
    try {
      const gameObjects = [
        window.game,
        window.chesscom?.game,
        window.chesscom?.board?.game,
        window.chesscom?.board?.gameState
      ];
      
      for (const game of gameObjects) {
        if (game && (game.fen || game.getFEN)) {
          return game;
        }
      }
      return null;
    } catch (error) {
      this.debugLog('Error getting game state object:', error);
      return null;
    }
  }

  getBoardContainer() {
    try {
      // Try different board container selectors
      const selectors = [
        '.board-layout-chessboard',
        '.board-area',
        '.board',
        '[data-board]',
        '[data-board-container]',
        '[data-board-fen]',
        '[data-fen]'
      ];
      
      for (const selector of selectors) {
        const container = document.querySelector(selector);
        if (container) return container;
      }
      return null;
    } catch (error) {
      this.debugLog('Error getting board container:', error);
      return null;
    }
  }

  getFenFromBoardContainer(container) {
    try {
      // Try different FEN attributes
      const attributes = ['data-fen', 'data-board-fen', 'fen'];
      for (const attr of attributes) {
        const fen = container.getAttribute(attr);
        if (fen) return fen;
      }
      
      // Try to get from board data
      const boardData = container.getAttribute('data-board-data');
      if (boardData) {
        try {
          const data = JSON.parse(boardData);
          return data.fen || null;
        } catch (e) {
          // Ignore JSON parse errors
        }
      }
      return null;
    } catch (error) {
      this.debugLog('Error getting FEN from board container:', error);
      return null;
    }
  }

  getMoveList() {
    try {
      // Try different move list selectors
      const selectors = [
        '.move-list',
        '.moves',
        '.game-moves',
        '[data-move-list]',
        '[data-moves]',
        '[data-game-moves]'
      ];
      
      for (const selector of selectors) {
        const list = document.querySelector(selector);
        if (list) return list;
      }
      return null;
    } catch (error) {
      this.debugLog('Error getting move list:', error);
      return null;
    }
  }

  getFenFromMoveList(moveList) {
    try {
      // Try to get FEN from move list data
      const dataAttr = moveList.getAttribute('data-fen') || 
                      moveList.getAttribute('data-board-fen');
      if (dataAttr) return dataAttr;
      
      // Try to get from move list container
      const container = moveList.closest('[data-fen], [data-board-fen]');
      if (container) {
        return container.getAttribute('data-fen') || 
               container.getAttribute('data-board-fen');
      }
      return null;
    } catch (error) {
      this.debugLog('Error getting FEN from move list:', error);
      return null;
    }
  }

  getBoardPieces() {
    try {
      // Try different piece selectors
      const selectors = [
        '.piece',
        '[data-piece]',
        '[data-chess-piece]',
        '[data-chesspiece]',
        '[data-chess-piece]',
        '[data-chesspiece]'
      ];
      
      for (const selector of selectors) {
        const pieces = document.querySelectorAll(selector);
        if (pieces.length > 0) return pieces;
      }
      return null;
    } catch (error) {
      this.debugLog('Error getting board pieces:', error);
      return null;
    }
  }

  parseFenFromPieces(pieces) {
    try {
      const board = Array(8).fill().map(() => Array(8).fill(''));
      
      pieces.forEach(piece => {
        const square = piece.closest('[data-square], [data-square-name]');
        if (square) {
          const squareName = square.getAttribute('data-square') || 
                           square.getAttribute('data-square-name');
          if (squareName) {
            const file = squareName.charCodeAt(0) - 'a'.charCodeAt(0);
            const rank = 8 - parseInt(squareName[1]);
            
            if (file >= 0 && file < 8 && rank >= 0 && rank < 8) {
              board[rank][file] = this.getPieceNotation(piece);
            }
          }
        }
      });
      
      return this.boardToFen(board);
    } catch (error) {
      this.debugLog('Error parsing FEN from pieces:', error);
      return null;
    }
  }

  getPieceNotation(piece) {
    try {
      const pieceType = piece.getAttribute('data-piece') || 
                       piece.getAttribute('data-chess-piece') || 
                       piece.getAttribute('data-chesspiece') || 
                       piece.getAttribute('data-chess-piece') || 
                       piece.getAttribute('data-chesspiece');
      
      if (!pieceType) return '';
      
      const color = piece.classList.contains('black') ? 'b' : 'w';
      const notation = {
        'pawn': 'P',
        'knight': 'N',
        'bishop': 'B',
        'rook': 'R',
        'queen': 'Q',
        'king': 'K'
      }[pieceType.toLowerCase()];
      
      return notation ? (color === 'b' ? notation.toLowerCase() : notation) : '';
    } catch (error) {
      this.debugLog('Error getting piece notation:', error);
      return '';
    }
  }

  boardToFen(board) {
    try {
      let fen = '';
      
      for (let rank = 0; rank < 8; rank++) {
        let emptyCount = 0;
        for (let file = 0; file < 8; file++) {
          const piece = board[rank][file];
          if (piece) {
            if (emptyCount > 0) {
              fen += emptyCount;
              emptyCount = 0;
            }
            fen += piece;
          } else {
            emptyCount++;
          }
        }
        if (emptyCount > 0) {
          fen += emptyCount;
        }
        if (rank < 7) {
          fen += '/';
        }
      }
      
      // Add active color (default to white)
      fen += ' w KQkq - 0 1';
      
      return fen;
    } catch (error) {
      this.debugLog('Error converting board to FEN:', error);
      return null;
    }
  }

  getFenFromUrl() {
    try {
      const url = new URL(window.location.href);
      const fen = url.searchParams.get('fen') || 
                 url.searchParams.get('position') ||
                 url.searchParams.get('board');
      if (fen) return decodeURIComponent(fen);
      return null;
    } catch (error) {
      this.debugLog('Error getting FEN from URL:', error);
      return null;
    }
  }

  getBoardAttributes() {
    try {
      const board = document.querySelector('.board, .board-area, .board-layout-chessboard');
      if (!board) return null;
      
      const attrs = {};
      const attrNames = ['data-fen', 'data-board-fen', 'data-board', 'fen'];
      
      for (const name of attrNames) {
        const value = board.getAttribute(name);
        if (value) attrs[name] = value;
      }
      
      return Object.keys(attrs).length > 0 ? attrs : null;
    } catch (error) {
      this.debugLog('Error getting board attributes:', error);
      return null;
    }
  }

  parseFenFromAttributes(attrs) {
    try {
      // Try different attribute names
      const fen = attrs['data-fen'] || attrs['data-board-fen'] || attrs['data-board'] || attrs['fen'];
      if (fen) return fen;
      
      // Try to get from JSON data
      const data = attrs['data-board-data'];
      if (data) {
        try {
          const parsed = JSON.parse(data);
          return parsed.fen || null;
        } catch (e) {
          // Ignore JSON parse errors
        }
      }
      return null;
    } catch (error) {
      this.debugLog('Error parsing FEN from attributes:', error);
      return null;
    }
  }

  extractMoveHistory() {
    const moves = [];
    
    // Look for chess.com's move list
    const moveList = document.querySelector('.move-list, .pgn, .moves');
    if (moveList) {
      // Get all move elements
      const moveElements = moveList.querySelectorAll('.move, .chess-move, [data-move], .pgn-move');
      
      moveElements.forEach(element => {
        // Try to get move text from various attributes
        const moveText = element.textContent.trim() || 
                        element.getAttribute('data-move') || 
                        element.getAttribute('data-pgn') || 
                        element.getAttribute('data-uci');
        
        if (moveText) {
          // Clean up move text
          const cleanedMove = moveText
            .replace(/\d+\.\s*/g, '') // Remove move numbers
            .replace(/\s+/g, '') // Remove spaces
            .replace(/[+#=]/g, ''); // Remove check/checkmate indicators
          
          // Only add valid moves
          if (cleanedMove.match(/^[a-h][1-8][a-h][1-8][rnbq]?$/)) {
            moves.push(cleanedMove);
          }
        }
      });
    }
    
    // If no moves found, try to get from global game object
    if (window.game && window.game.getMoves) {
      const gameMoves = window.game.getMoves();
      if (gameMoves && Array.isArray(gameMoves)) {
        moves.push(...gameMoves);
      }
    }
    
    return moves;
  }

  parsePositionFromMoves() {
    // Starting position FEN
    return "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  }

  async getSuggestion() {
    const button = document.getElementById('chesspal-suggest');
    const analysisDiv = document.getElementById('chesspal-analysis');
    
    button.textContent = '🔄 Analyzing...';
    button.disabled = true;
    
    try {
      const fen = this.currentFen || this.extractCurrentFEN();
      const response = await fetch(`${this.apiBaseUrl}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fen: fen,
          moveHistory: this.moveHistory
        })
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      const analysis = await response.json();
      this.displayAnalysis(analysis);
      
    } catch (error) {
      this.showError('Failed to get AI suggestion. Check your connection.');
      console.error('ChessPal: API Error:', error);
    } finally {
      button.textContent = '🪄 Suggest Best Move';
      button.disabled = false;
    }
  }

  displayAnalysis(analysis) {
    const analysisDiv = document.getElementById('chesspal-analysis');
    const bestMoveSpan = document.getElementById('best-move');
    const evaluationSpan = document.getElementById('evaluation');
    const explanationP = document.getElementById('explanation');
    const alternativesDiv = document.getElementById('alternatives');
    const feedbackDiv = document.getElementById('chesspal-feedback');
    
    // Display main suggestion
    bestMoveSpan.textContent = analysis.bestMove;
    evaluationSpan.textContent = this.formatEvaluation(analysis.evaluation);
    evaluationSpan.className = `evaluation ${this.getEvaluationClass(analysis.evaluation)}`;
    explanationP.textContent = analysis.explanation;
    
    // Display alternatives
    if (analysis.alternatives && analysis.alternatives.length > 0) {
      alternativesDiv.innerHTML = analysis.alternatives.map((alt, index) => 
        `<div class="alternative">
          <span class="alt-label">Alt ${index + 1}:</span>
          <span class="alt-move">${alt.move}</span>
          <span class="alt-eval">${this.formatEvaluation(alt.evaluation)}</span>
        </div>`
      ).join('');
    }
    
    // Display feedback
    if (analysis.feedback) {
      feedbackDiv.innerHTML = `<p class="feedback-text">${analysis.feedback}</p>`;
    }
    
    analysisDiv.style.display = 'block';
  }

  formatEvaluation(evaluation) {
    const num = parseFloat(evaluation);
    return num > 0 ? `+${num.toFixed(1)}` : num.toFixed(1);
  }

  getEvaluationClass(evaluation) {
    const num = parseFloat(evaluation);
    if (num > 1) return 'eval-good';
    if (num > 0) return 'eval-slight-good';
    if (num > -1) return 'eval-slight-bad';
    return 'eval-bad';
  }

  showHint() {
    const feedbackDiv = document.getElementById('chesspal-feedback');
    feedbackDiv.innerHTML = '<p>💡 Look for tactical opportunities in the center!</p>';
  }

  exportPGN() {
    // Try to extract game PGN
    const pgn = this.extractGamePGN();
    if (pgn) {
      this.downloadPGN(pgn);
    } else {
      this.showError('Could not extract game PGN');
    }
  }

  extractGamePGN() {
    // Try to get PGN from chess.com
    if (window.game && window.game.getPGN) {
      return window.game.getPGN();
    }
    
    // Fallback: construct basic PGN from moves
    if (this.moveHistory.length > 0) {
      return this.constructPGN(this.moveHistory);
    }
    
    return null;
  }

  constructPGN(moves) {
    let pgn = '[Event "Chess.com Game"]\n';
    pgn += '[Site "Chess.com"]\n';
    pgn += `[Date "${new Date().toISOString().split('T')[0]}"]\n`;
    pgn += '[Round "-"]\n';
    pgn += '[White "Player"]\n';
    pgn += '[Black "Opponent"]\n';
    pgn += '[Result "*"]\n\n';
    
    for (let i = 0; i < moves.length; i += 2) {
      const moveNumber = Math.floor(i / 2) + 1;
      pgn += `${moveNumber}. ${moves[i]}`;
      if (moves[i + 1]) {
        pgn += ` ${moves[i + 1]}`;
      }
      pgn += ' ';
    }
    
    return pgn + '*';
  }

  downloadPGN(pgn) {
    const blob = new Blob([pgn], { type: 'application/x-chess-pgn' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chesspal-game-${Date.now()}.pgn`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    this.showSuccess('PGN downloaded successfully!');
  }

  toggleSidebar() {
    const container = this.sidebar.querySelector('.chesspal-container');
    const toggle = document.getElementById('chesspal-toggle');
    
    if (container.classList.contains('minimized')) {
      container.classList.remove('minimized');
      toggle.textContent = '−';
    } else {
      container.classList.add('minimized');
      toggle.textContent = '+';
    }
  }

  showError(message) {
    const feedbackDiv = document.getElementById('chesspal-feedback');
    if (feedbackDiv) {
      feedbackDiv.innerHTML = `<p class="error-message">❌ ${message}</p>`;
    }
    this.showPositionStatus(`Error: ${message}`, 'error');
  }

  showSuccess(message) {
    const feedbackDiv = document.getElementById('chesspal-feedback');
    if (feedbackDiv) {
      feedbackDiv.innerHTML = `<p class="success-message">✅ ${message}</p>`;
    }
    this.showPositionStatus(message, 'success');
  }

  debugLog(...args) {
    if (this.debugEnabled) {
      console.log('[ChessPal]', ...args);
    }
  }

  showPositionStatus(message, type = 'info') {
    try {
      let statusDiv = document.getElementById('position-status');
      
      if (!statusDiv) {
        statusDiv = document.createElement('div');
        statusDiv.id = 'position-status';
        statusDiv.style.position = 'fixed';
        statusDiv.style.top = '10px';
        statusDiv.style.right = '10px';
        statusDiv.style.padding = '8px 12px';
        statusDiv.style.borderRadius = '4px';
        statusDiv.style.zIndex = '9999';
        statusDiv.style.fontSize = '12px';
        statusDiv.style.fontWeight = 'bold';
        statusDiv.style.transition = 'all 0.3s ease';
        document.body.appendChild(statusDiv);
      }
      
      statusDiv.textContent = message;
      statusDiv.style.backgroundColor = 
        type === 'error' ? '#ffebee' : 
        type === 'success' ? '#e8f5e9' : '#e3f2fd';
      statusDiv.style.color = 
        type === 'error' ? '#c62828' : 
        type === 'success' ? '#2e7d32' : '#1565c0';
      statusDiv.style.border = `1px solid ${
        type === 'error' ? '#ef9a9a' : 
        type === 'success' ? '#a5d6a7' : '#90caf9'}`;
      statusDiv.style.opacity = '1';
      
      // Auto-hide after 3 seconds
      if (this.statusTimer) {
        clearTimeout(this.statusTimer);
      }
      this.statusTimer = setTimeout(() => {
        if (statusDiv) {
          statusDiv.style.opacity = '0';
          setTimeout(() => {
            if (statusDiv && statusDiv.parentNode) {
              statusDiv.parentNode.removeChild(statusDiv);
            }
          }, 300);
        }
      }, 3000);
    } catch (error) {
      console.error('Error showing position status:', error);
    }
  }

  updatePositionDisplay() {
    try {
      const positionInfo = document.getElementById('chesspal-position-info') || 
                         this.createPositionInfoElement();
      
      if (!this.currentFen) {
        positionInfo.textContent = 'No position detected';
        return;
      }

      // Extract active color from FEN (second part is the active color)
      const activeColor = this.currentFen.split(' ')[1];
      const isWhiteToMove = activeColor === 'w';
      
      // Try to detect player color from chess.com UI
      let playerColor = this.detectPlayerColor();
      
      // If we couldn't detect player color, use the active color from FEN
      if (!playerColor) {
        playerColor = isWhiteToMove ? 'white' : 'black';
      }

      positionInfo.innerHTML = `
        <div>Player: <strong>${playerColor}</strong></div>
        <div>To move: <strong>${isWhiteToMove ? 'White' : 'Black'}</strong></div>
        <div class="fen-preview">${this.currentFen.split(' ')[0]}</div>
      `;

    } catch (error) {
      this.debugLog('Error updating position display:', error);
    }
  }

  createPositionInfoElement() {
    const container = document.createElement('div');
    container.id = 'chesspal-position-info';
    container.style.padding = '10px';
    container.style.marginTop = '10px';
    container.style.borderTop = '1px solid #ddd';
    container.style.fontSize = '12px';
    
    const sidebar = document.querySelector('.chesspal-sidebar');
    if (sidebar) {
      sidebar.appendChild(container);
    }
    
    return container;
  }

  detectPlayerColor() {
    try {
      // Method 1: Check chess.com player info
      const playerElements = document.querySelectorAll('.player');
      const username = this.getChesscomUsername();
      
      if (username && playerElements.length >= 2) {
        for (const el of playerElements) {
          if (el.textContent.includes(username)) {
            return el.classList.contains('black') ? 'black' : 'white';
          }
        }
      }
      
      // Method 2: Check board orientation
      const board = document.querySelector('.board');
      if (board) {
        // Check if board is flipped (player is black)
        const isFlipped = board.classList.contains('flipped') || 
                         board.getAttribute('data-flipped') === 'true';
        return isFlipped ? 'black' : 'white';
      }
      
      return null;
    } catch (error) {
      this.debugLog('Error detecting player color:', error);
      return null;
    }
  }

  getChesscomUsername() {
    try {
      // Try to get from user menu
      const userMenu = document.querySelector('[data-cy="user-menu"]');
      if (userMenu) {
        const username = userMenu.getAttribute('aria-label') || 
                        userMenu.textContent.trim();
        if (username) return username;
      }
      
      // Try to get from URL if on profile page
      const profileMatch = window.location.pathname.match(/^\/([^/]+)/);
      if (profileMatch && profileMatch[1] !== 'play' && profileMatch[1] !== 'game') {
        return profileMatch[1];
      }
      
      return null;
    } catch (error) {
      this.debugLog('Error getting username:', error);
      return null;
    }
  }

  analyzePosition() {
    // Auto-analysis for coach mode
    if (this.currentFen) {
      setTimeout(() => this.getSuggestion(), 500);
    }
  }
}

// Initialize ChessPal extension when the DOM is fully loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    try {
      window.chesspal = new ChessPalExtension();
      console.log('ChessPal extension initialized successfully');
    } catch (error) {
      console.error('Failed to initialize ChessPal extension:', error);
    }
  });
} else {
  try {
    window.chesspal = new ChessPalExtension();
    console.log('ChessPal extension initialized successfully');
  } catch (error) {
    console.error('Failed to initialize ChessPal extension:', error);
  }
}

// Clean up on page unload
window.addEventListener('beforeunload', () => {
  if (window.chesspal) {
    try {
      // Clean up any observers or event listeners
      if (window.chesspal.gameObserver && window.chesspal.gameObserver.disconnect) {
        window.chesspal.gameObserver.disconnect();
      }
      // Remove sidebar if it exists
      const sidebar = document.getElementById('chesspal-sidebar');
      if (sidebar && sidebar.parentNode) {
        sidebar.parentNode.removeChild(sidebar);
      }
    } catch (error) {
      console.error('Error during ChessPal cleanup:', error);
    }
  }
}