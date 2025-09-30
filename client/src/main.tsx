import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Import chess.js
import { Chess } from 'chess.js';

// Make Chess globally available for development/debugging
(window as any).Chess = Chess;

createRoot(document.getElementById("root")!).render(<App />);
