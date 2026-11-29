export type AppId =
  | "my-computer"
  | "file-explorer"
  | "terminal"
  | "system-monitor"
  | "system-logs"
  | "recovery-center"
  | "secret-archive"
  | "digital-journal"
  | "settings"
  | "about"
  | "judge-mode";

export type TerminalTheme = "phosphor" | "amber" | "midnight";

export interface WindowState {
  id: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  payload?: Record<string, unknown>;
}

export type FileStatus = "OK" | "CORRUPTED" | "ENCRYPTED" | "HIDDEN";

export interface VirtualNode {
  id: string;
  name: string;
  path: string;
  parentPath: string;
  type: "dir" | "file";
  sizeBytes: number;
  modified: string;
  status: FileStatus;
  hidden?: boolean;
  description: string;
  content?: string;
  recoveredContent?: string;
  corruptedPreview?: string;
  requiredForLevel?: 1 | 2 | 3;
}

export interface RouteEntry {
  path: string;
  title: string;
  description: string;
  category: string;
}

export interface RouteMatch {
  route: RouteEntry;
  confidence: number; // 0 - 100
  reason: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "INFO" | "WARN" | "ERROR" | "404";
  source: string;
  message: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  author: string;
  body: string;
  hiddenNote: string;
  clueTag?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  secret?: boolean;
}

export interface OSSettings {
  soundEnabled: boolean;
  volume: number; // 0 to 1
  crtScanlines: boolean;
  crtFlicker: boolean;
  reducedMotion: boolean;
  terminalTheme: TerminalTheme;
  wallpaper: "grid" | "matrix" | "void";
}

export interface MysteryState {
  level1Solved: boolean;
  level2Solved: boolean;
  level3Solved: boolean;
  recoveredFiles: string[];
  discoveredFiles: string[];
  unlockedAchievements: string[];
  secretBootUnlocked: boolean;
}
