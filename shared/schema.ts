import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  pgn: text("pgn").notNull(),
  fen: text("fen").notNull(),
  moves: text("moves").array(),
  result: text("result"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiAnalysis = pgTable("ai_analysis", {
  id: serial("id").primaryKey(),
  gameId: integer("game_id"),
  position: text("position").notNull(),
  bestMove: text("best_move"),
  evaluation: text("evaluation"),
  explanation: text("explanation"),
  alternatives: text("alternatives").array(),
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameSchema = createInsertSchema(games).omit({
  id: true,
  createdAt: true,
});

export const insertAnalysisSchema = createInsertSchema(aiAnalysis).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof games.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof aiAnalysis.$inferSelect;

// Chess-specific types
export type ChessMove = {
  from: string;
  to: string;
  promotion?: string;
  san: string;
  uci: string;
};

export type ChessPosition = {
  fen: string;
  moves: ChessMove[];
  turn: 'w' | 'b';
  moveNumber: number;
};

export type AISuggestion = {
  bestMove: ChessMove;
  evaluation: number;
  explanation: string;
  alternatives: Array<{
    move: ChessMove;
    evaluation: number;
  }>;
  feedback: string;
};
