// Room 관련 타입
export enum RoomStatus {
  WAITING = 'waiting',
  PLAYING = 'playing',
  FINISHED = 'finished',
}

export interface Room {
  id: string;
  title: string;
  inviteCode: string;
  maxPlayers: number;
  currentPlayers: number;
  isPrivate: boolean;
  status: RoomStatus;
  hostNickname: string;
  createdAt: Date;
}

// User 관련 타입
export interface User {
  id: string;
  nickname: string;
  avatarColor?: string;
  isOnline: boolean;
  currentRoomId?: string;
}

// Game 관련 타입
export enum PlayerRole {
  CITIZEN = 'citizen',
  IMPOSTOR = 'impostor',
}

export enum PlayerStatus {
  ALIVE = 'alive',
  DEAD = 'dead',
  DISCONNECTED = 'disconnected',
}

export interface GamePlayer {
  id: string;
  userId: string;
  nickname: string;
  role?: PlayerRole;
  status: PlayerStatus;
  isReady: boolean;
  avatarColor: string;
  currentLocation?: string;
}

// Chat 관련 타입
export interface ChatMessage {
  id: string;
  userId: string;
  nickname: string;
  content: string;
  type: 'user' | 'system' | 'game_event';
  timestamp: Date;
  avatarColor?: string;
}

// Mission 관련 타입
export enum MissionStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  location: string;
  status: MissionStatus;
  progress?: number;
  maxProgress?: number;
}

// Location 관련 타입
export interface Location {
  id: string;
  name: string;
  description: string;
  players: string[];
  missions: Mission[];
}

// Game State 관련 타입
export enum GamePhase {
  LOBBY = 'lobby',
  PLAYING = 'playing',
  VOTING = 'voting',
  DISCUSSION = 'discussion',
  GAME_OVER = 'game_over',
}

export interface GameState {
  phase: GamePhase;
  currentTurn: number;
  turnTimeRemaining: number;
  missionProgress: number;
  totalMissions: number;
  impostorWin: boolean;
  citizenWin: boolean;
  sabotageActive: boolean;
}