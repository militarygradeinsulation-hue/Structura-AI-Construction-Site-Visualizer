import React, { useState, useEffect } from 'react';
import { Navigation, ActiveTab } from './components/Navigation';
import { VisualizerStudio } from './components/VisualizerStudio';
import { VeoVideoStudio } from './components/VeoVideoStudio';
import { StudioImageLab } from './components/StudioImageLab';
import { MediaIntelligenceHub } from './components/MediaIntelligenceHub';
import { GeminiChatbot } from './components/GeminiChatbot';
import { UserAccountModal } from './components/UserAccountModal';
import { ProjectModal } from './components/ProjectModal';
import { 
  ProjectState, 
  UserProfile, 
  StudioImage, 
  GeneratedVideo, 
  MediaAnalysis 
} from './types';
import { 
  initialUser, 
  sampleProjects, 
  sampleStudioImages, 
  sampleVideos, 
  sampleReports 
} from './data/sampleProjects';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('visualizer');

  // User profile
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('structura_user');
      return saved ? JSON.parse(saved) : initialUser;
    } catch {
      return initialUser;
    }
  });

  // Projects list
  const [projects, setProjects] = useState<ProjectState[]>(() => {
    try {
      const saved = localStorage.getItem('structura_projects');
      return saved ? JSON.parse(saved) : sampleProjects;
    } catch {
      return sampleProjects;
    }
  });

  // Active Project ID
  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem('structura_active_project_id');
      if (savedId && projects.some((p) => p.id === savedId)) return savedId;
    } catch {}
    return sampleProjects[0]?.id || '';
  });

  // Studio Images
  const [studioImages, setStudioImages] = useState<StudioImage[]>(() => {
    try {
      const saved = localStorage.getItem('structura_studio_images');
      return saved ? JSON.parse(saved) : sampleStudioImages;
    } catch {
      return sampleStudioImages;
    }
  });

  // Veo Videos
  const [videos, setVideos] = useState<GeneratedVideo[]>(() => {
    try {
      const saved = localStorage.getItem('structura_veo_videos');
      return saved ? JSON.parse(saved) : sampleVideos;
    } catch {
      return sampleVideos;
    }
  });

  // Media Inspection Reports
  const [reports, setReports] = useState<MediaAnalysis[]>(() => {
    try {
      const saved = localStorage.getItem('structura_reports');
      return saved ? JSON.parse(saved) : sampleReports;
    } catch {
      return sampleReports;
    }
  });

  // Modals state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('structura_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('structura_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('structura_active_project_id', activeProjectId);
  }, [activeProjectId]);

  useEffect(() => {
    localStorage.setItem('structura_studio_images', JSON.stringify(studioImages));
  }, [studioImages]);

  useEffect(() => {
    localStorage.setItem('structura_veo_videos', JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem('structura_reports', JSON.stringify(reports));
  }, [reports]);

  // Current active project
  const currentProject = projects.find((p) => p.id === activeProjectId) || projects[0] || sampleProjects[0];

  const handleUpdateProject = (updater: (prev: ProjectState) => ProjectState) => {
    setProjects((prevProjects) =>
      prevProjects.map((p) => (p.id === currentProject.id ? updater(p) : p))
    );
  };

  const handleCreateProject = (name: string, type: 'blueprint' | 'site', imageUrl?: string) => {
    const defaultImg = type === 'blueprint'
      ? sampleProjects[1].originalImageUrl
      : sampleProjects[0].originalImageUrl;

    const newProj: ProjectState = {
      id: `proj-${Date.now()}`,
      name,
      originalImageUrl: imageUrl || defaultImg,
      currentImageUrl: imageUrl || defaultImg,
      history: [imageUrl || defaultImg],
      historyIndex: 0,
      elements: [],
      type,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setProjects((prev) => [newProj, ...prev]);
    setActiveProjectId(newProj.id);
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (activeProjectId === id) {
      const remaining = projects.filter((p) => p.id !== id);
      if (remaining.length > 0) setActiveProjectId(remaining[0].id);
    }
  };

  const handleAddStudioImage = (img: StudioImage) => {
    setStudioImages((prev) => [img, ...prev]);
  };

  const handleDeleteStudioImage = (id: string) => {
    setStudioImages((prev) => prev.filter((i) => i.id !== id));
  };

  const handleSelectImageForBim = (imageUrl: string) => {
    handleCreateProject('Imported AI Studio Concept', 'site', imageUrl);
    setActiveTab('visualizer');
  };

  const handleAddVideo = (vid: GeneratedVideo) => {
    setVideos((prev) => [vid, ...prev]);
  };

  const handleDeleteVideo = (id: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  const handleAddReport = (rep: MediaAnalysis) => {
    setReports((prev) => [rep, ...prev]);
  };

  const handleDeleteReport = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Main Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenUserModal={() => setIsUserModalOpen(true)}
        projectName={currentProject.name}
        onOpenProjectModal={() => setIsProjectModalOpen(true)}
      />

      {/* Main Tab Panels */}
      <main className="flex-1 pb-10">
        {activeTab === 'visualizer' && (
          <VisualizerStudio
            project={currentProject}
            onUpdateProject={handleUpdateProject}
            onSendToVideoStudio={(imgUrl) => {
              setActiveTab('veo-video');
            }}
          />
        )}

        {activeTab === 'veo-video' && (
          <VeoVideoStudio
            videos={videos}
            onAddVideo={handleAddVideo}
            onDeleteVideo={handleDeleteVideo}
            currentProjectImage={currentProject.currentImageUrl}
          />
        )}

        {activeTab === 'image-lab' && (
          <StudioImageLab
            images={studioImages}
            onAddImage={handleAddStudioImage}
            onDeleteImage={handleDeleteStudioImage}
            onSelectForProject={handleSelectImageForBim}
          />
        )}

        {activeTab === 'intelligence' && (
          <MediaIntelligenceHub
            reports={reports}
            onAddReport={handleAddReport}
            onDeleteReport={handleDeleteReport}
          />
        )}

        {activeTab === 'chat' && <GeminiChatbot />}
      </main>

      {/* User Session & Account Modal */}
      <UserAccountModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        user={user}
        onUpdateUser={setUser}
      />

      {/* Project Switcher Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        projects={projects}
        currentProjectId={currentProject.id}
        onSelectProject={setActiveProjectId}
        onCreateProject={handleCreateProject}
        onDeleteProject={handleDeleteProject}
      />
    </div>
  );
}
