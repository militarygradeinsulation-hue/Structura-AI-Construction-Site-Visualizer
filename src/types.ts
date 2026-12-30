export interface ConstructionElement {
  id: string;
  type: 'exterior' | 'room' | 'door' | 'window' | 'fireplace' | 'beam' | 'wall' | 'other';
  label: string;
  confidence?: number;
  bbox?: [number, number, number, number]; // [ymin, xmin, ymax, xmax] in normalized coordinates (0-1000)
  dimensions?: string;
  material?: string;
  assignedMaterials?: string[];
}

export interface ProjectState {
  id: string;
  name: string;
  originalImageUrl: string;
  currentImageUrl: string;
  history: string[]; // Array of image URLs
  historyIndex: number;
  elements: ConstructionElement[];
  type: 'site' | 'blueprint';
  createdAt: string;
  selectedPoint?: { x: number; y: number };
  selectedElementId?: string;
  notes?: string;
}

export interface LibraryItem {
  id: string;
  name: string;
  thumbnail: string;
  type: 'site' | 'blueprint';
  lastModified: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'Lead Architect' | 'General Contractor' | 'Safety Inspector' | 'Chief Estimator';
  avatarUrl: string;
  isLoggedIn: boolean;
}

export interface StudioImage {
  id: string;
  prompt: string;
  imageUrl: string;
  model: 'gemini-3-pro-image' | 'gemini-3.1-flash-image';
  aspectRatio: string;
  imageSize: string;
  createdAt: string;
}

export interface GeneratedVideo {
  id: string;
  prompt: string;
  videoUrl: string;
  aspectRatio: '16:9' | '9:16';
  resolution: string;
  createdAt: string;
  thumbnailUrl?: string;
}

export interface MediaAnalysis {
  id: string;
  type: 'image' | 'video' | 'audio';
  title: string;
  sourcePreviewUrl: string;
  analysisText: string;
  createdAt: string;
}
