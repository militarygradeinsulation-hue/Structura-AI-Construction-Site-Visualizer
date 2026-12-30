import { ProjectState, UserProfile, StudioImage, GeneratedVideo, MediaAnalysis } from '../types';

export const initialUser: UserProfile = {
  id: 'user-default',
  name: 'Elena Vance (Lead Architect)',
  email: 'militarygradeinsulation@gmail.com',
  role: 'Lead Architect',
  avatarUrl: '',
  isLoggedIn: true,
};

export const sampleProjects: ProjectState[] = [
  {
    id: 'proj-skyview-1',
    name: 'Skyview Modern Residence (Level 1)',
    originalImageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    currentImageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    history: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
    historyIndex: 0,
    type: 'site',
    createdAt: '2026-08-18',
    elements: [
      {
        id: 'room-living',
        label: 'Great Living Hall',
        type: 'room',
        confidence: 0.98,
        bbox: [150, 100, 750, 850],
        dimensions: '28\'-0" x 34\'-6"',
        assignedMaterials: ['Polished Concrete Floor', 'Double-Glazed Curtain Wall', 'Exposed Glulam Beams'],
      },
      {
        id: 'beam-support-1',
        label: 'Primary Steel Girder W14x30',
        type: 'beam',
        confidence: 0.96,
        bbox: [180, 200, 240, 800],
        dimensions: '30\'-0" Span',
        assignedMaterials: ['A992 Structural Steel', 'Fireproofing Intumescent Coating'],
      },
      {
        id: 'exterior-patio',
        label: 'Cantilevered Sunset Terrace',
        type: 'exterior',
        confidence: 0.94,
        bbox: [700, 50, 950, 950],
        dimensions: '14\'-0" x 45\'-0"',
        assignedMaterials: ['Ipe Hardwood Decking', 'Stainless Glass Railings'],
      }
    ],
  },
  {
    id: 'proj-blueprint-1',
    name: 'Pacific Architectural Blueprint Plan',
    originalImageUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    currentImageUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    history: ['https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80'],
    historyIndex: 0,
    type: 'blueprint',
    createdAt: '2026-08-18',
    elements: [
      {
        id: 'room-master',
        label: 'Primary Suite',
        type: 'room',
        bbox: [200, 150, 600, 550],
        dimensions: '16\'-4" x 19\'-0"',
        assignedMaterials: ['Oak Engineered Hardwood', 'Sound Isolation Drywall Type X'],
      },
      {
        id: 'door-front',
        label: 'Main Entry Pivot Door',
        type: 'door',
        bbox: [580, 480, 680, 560],
        dimensions: '42" x 96" Custom Pivot',
        assignedMaterials: ['Solid White Oak', 'Mortise Lockset'],
      },
      {
        id: 'window-bay',
        label: 'Floor-to-Ceiling Ribbon Windows',
        type: 'window',
        bbox: [200, 550, 400, 600],
        dimensions: '12\'-0" x 8\'-0"',
        assignedMaterials: ['Low-E Argon Double Glazed Aluminum Frame'],
      }
    ],
  },
];

export const sampleStudioImages: StudioImage[] = [
  {
    id: 'img-demo-1',
    prompt: 'Brutalist concrete cantilevered villa with floor-to-ceiling glass and green terrace foliage during golden hour',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    model: 'gemini-3-pro-image',
    aspectRatio: '16:9',
    imageSize: '2K',
    createdAt: '12:05 PM',
  },
  {
    id: 'img-demo-2',
    prompt: 'Industrial timber mass wood framing construction interior with heavy glulam columns and skylight illumination',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=1200&q=80',
    model: 'gemini-3-pro-image',
    aspectRatio: '4:3',
    imageSize: '1K',
    createdAt: '11:45 AM',
  },
];

export const sampleVideos: GeneratedVideo[] = [
  {
    id: 'veo-demo-1',
    prompt: 'Dynamic drone flyover of steel-frame high-rise construction site at sunrise',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    aspectRatio: '16:9',
    resolution: '1080p',
    createdAt: '11:30 AM',
  }
];

export const sampleReports: MediaAnalysis[] = [
  {
    id: 'rep-demo-1',
    type: 'image',
    title: 'Foundation & Rebar Grid Inspection',
    sourcePreviewUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=800&q=80',
    analysisText: `### Structural Field Inspection Summary
- **Foundation Status**: Grade beam reinforcement placement matches structural specification S-102.
- **Rebar Spacing**: #5 bars verified at 12" O.C. transverse ties intact.
- **OSHA / Safety Check**: Perimeter safety cable and debris netting installed. All 4 active personnel wearing hardhats and high-visibility vests.
- **Recommendations**: Clear gravel debris in footing trenches prior to concrete pump placement scheduled for 07:00 AM.`,
    createdAt: '10:15 AM',
  }
];
