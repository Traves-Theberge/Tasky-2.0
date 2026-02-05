

export interface Settings {

  enableAssistant: boolean;
  autoStart: boolean;

  selectedAvatar: string;
  darkMode: boolean;
  enableAnimation: boolean;
  timeFormat: '12h' | '24h';
  timezone?: string;
  enableDragging: boolean;
  assistantLayer: 'above' | 'below';


  customAvatarPath: string;
  customAvatars: CustomAvatar[];

  // Task management settings
  enableTasks: boolean;
  taskNotifications: boolean;
  autoArchiveCompleted: boolean;
  taskSortBy: 'dueDate' | 'created' | 'status';
  showTaskStats: boolean;
  taskStoragePath?: string;
  // LLM provider settings
  llmProvider?: string;
  llmApiKey?: string;
  llmModel?: string;
  llmBaseUrl?: string;
  // Prompt engineering
  llmSystemPrompt?: string;
  llmUseCustomPrompt?: boolean;
  // Dynamic theme settings
  themeMode: 'auto' | 'light' | 'dark' | 'custom' | 'perano-purple' | 'ocean-blue' | 'forest-green' | 'sunset-orange' | 'midnight-dark' | 'rose-gold';
  customTheme?: {
    background: string;
    foreground: string;
    border: string;
    button: string;
    // Special UI element colors
    accent: string;        // For progress indicators, active states
    success: string;       // For completed/success states  
    warning: string;       // For pending/warning states
    checkbox: string;      // For checkboxes and toggle elements
    weekday: string;       // For days of the week highlights
    pomodoro: string;      // For Pomodoro timer elements
  };
}

export interface CustomAvatar {
  name: string;
  label: string;
  description: string;
  type: 'custom';
  filePath: string;
}

export interface DefaultAvatar {
  name: string;
  label: string;
  description: string;
  type: 'default';
}

export type Avatar = DefaultAvatar | CustomAvatar;

export interface ElectronAPI {


  // Settings management
  getSetting: (key: keyof Settings) => Promise<any>;
  setSetting: (key: keyof Settings, value: any) => void;
  setSystemPrompt?: (text: string) => void;

  // Notification controls


  toggleAssistantDragging: (enabled: boolean) => void;
  setAssistantLayer: (layer: 'above' | 'below') => void;

  // Assistant controls
  showAssistant: (message: string) => void;
  hideAssistant: () => void;
  changeAvatar: (avatar: string) => void;

  selectAvatarFile: () => Promise<string>;
  getAvatarDataUrl: (filePath: string) => Promise<string>;

  // IPC invoke method for general purpose calls
  invoke: (channel: string, ...args: any[]) => Promise<any>;

  // Task management methods
  createTask: (task: any) => Promise<any>;
  updateTask: (id: string, updates: any) => Promise<any>;
  deleteTask: (id: string) => Promise<void>;
  getTasks: (filters?: any) => Promise<any[]>;
  getTask: (id: string) => Promise<any>;
  getTaskStats: () => Promise<any>;
  archiveTask: (id: string) => Promise<void>;
  bulkUpdateTaskStatus: (taskIds: string[], status: string) => Promise<any[]>;
  archiveCompletedTasks: () => Promise<any[]>;
  analyzeTasksOverview: () => Promise<any>;
  exportTasks: () => Promise<any>;
  importTasks: (importData: any) => Promise<any[]>;
  executeTask: (id: string, options?: { agent?: 'claude' | 'gemini' }) => Promise<any>;

  // Chat transcript persistence
  createChat: (title?: string) => Promise<string>;
  listChats: (limit?: number) => Promise<Array<{ id: string; title: string | null; createdAt: string; updatedAt: string }>>;
  loadChat: (chatId: string) => Promise<Array<{ id: string; chatId: string; role: 'user' | 'assistant'; content: string; createdAt: string }>>;
  saveChat: (chatId: string, messages: Array<{ role: 'user' | 'assistant'; content: string }>) => Promise<{ success: boolean }>;
  deleteChat: (chatId: string) => Promise<{ success: boolean }>;
  resetChats: () => Promise<{ success: boolean }>;

  // MCP communication via IPC
  mcpToolsList: () => Promise<any>;
  mcpToolsCall: (toolName: string, toolArgs: any) => Promise<any>;

  // AI Model Fetching
  getOpenRouterModels: (apiKey: string) => Promise<any[]>;
  getLMStudioModels: (url: string) => Promise<any[]>;



  // Window controls
  closeWindow: () => void;
  minimizeWindow: () => void;
  forceQuit: () => void;


  // Event listeners
  onAssistantMessage: (callback: (event: any, ...args: any[]) => void) => void;
  onSettingsUpdate: (callback: (event: any, ...args: any[]) => void) => void;
  removeAllListeners: (channel: string) => void;
  // Push updates
  onTasksUpdated: (callback: () => void) => void;
  onSwitchTab: (callback: (event: any, tabId: string) => void) => void;
}

// Component prop types are declared alongside components and not exported globally

// Global window interface extension
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
