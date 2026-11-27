export type ToolCategory =
  | 'Draw'
  | 'Modify'
  | 'Annotation'
  | 'Layers'
  | 'Dimension'
  | 'Blocks'
  | 'Properties'
  | 'Groups'
  | 'Utilities'
  | 'Clipboard'
  | 'View';

export interface AutoCADVariation {
  id: string;
  name: string;
  code: string;
  description: string;
  steps: string[];
  purpose: string;
  practicalExample: string;
  commandSyntax: string;
  commandAlias: string;
  videoUrl?: string;
  /** Browser IndexedDB key used for a locally uploaded tutorial video. */
  videoStorageKey?: string;
  videoFileName?: string;
  videoDuration?: string;
  /** A screenshot, diagram, or annotated image that supports the written steps. */
  instructionImageUrl?: string;
  instructionImageAlt?: string;
  iconPath?: string;
  simulationConfig?: {
    drawType: string;
    promptSequence: string[];
    defaultCoords?: { x: number; y: number }[];
  };
}

export interface AutoCADTool {
  id: string;
  name: string;
  command: string;
  alias: string;
  category: ToolCategory;
  ribbonTab: 'Home' | 'Insert' | 'Annotate' | 'Parametric' | 'View' | 'Manage' | 'Output' | 'Add-ins' | 'Collaborate' | 'Express Tools' | 'Featured Apps';
  ribbonGroup: 'Draw' | 'Modify' | 'Annotation' | 'Layers' | 'Block' | 'Properties' | 'Groups' | 'Utilities' | 'Clipboard' | 'View';
  icon: string;
  iconPath?: string;
  purpose: string;
  shortDescription: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  applicableOsnaps: string[];
  relatedTools: string[];
  variations: AutoCADVariation[];
}

export interface UserAccount {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash?: string;
  role?: 'admin' | 'student';
  avatarUrl?: string;
  createdAt: string;
  completedTutorials: string[]; // list of variation IDs or tool IDs
  bookmarkedTutorials: string[];
  lastVisitedToolId?: string;
  lastVisitedVariationId?: string;
}

export interface CommandHistoryItem {
  id: string;
  text: string;
  type: 'input' | 'output' | 'system' | 'prompt';
  timestamp: string;
}

export interface OsnapSetting {
  id: string;
  name: string;
  shortcut: string;
  enabled: boolean;
  iconName: string;
}

export interface LayerItem {
  id: string;
  name: string;
  color: string;
  on: boolean;
  frozen: boolean;
  locked: boolean;
  lineweight: string;
  linetype: string;
}
