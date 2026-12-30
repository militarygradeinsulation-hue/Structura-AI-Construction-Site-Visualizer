import React from 'react';
import { 
  Building2, 
  Video, 
  Sparkles, 
  FileSearch, 
  MessageSquareCode, 
  User, 
  FolderGit2,
  HardHat,
  Cpu
} from 'lucide-react';
import { UserProfile } from '../types';

export type ActiveTab = 'visualizer' | 'veo-video' | 'image-lab' | 'intelligence' | 'chat';

interface NavigationProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  user: UserProfile;
  onOpenUserModal: () => void;
  projectName: string;
  onOpenProjectModal: () => void;
}

export function Navigation({
  activeTab,
  setActiveTab,
  user,
  onOpenUserModal,
  projectName,
  onOpenProjectModal,
}: NavigationProps) {
  const tabs = [
    {
      id: 'visualizer' as ActiveTab,
      label: 'Site & Blueprint BIM',
      icon: Building2,
      badge: 'Takeoff',
    },
    {
      id: 'veo-video' as ActiveTab,
      label: 'Veo 3 Video Gen',
      icon: Video,
      badge: 'Veo-3.1',
    },
    {
      id: 'image-lab' as ActiveTab,
      label: 'Studio Concept Lab',
      icon: Sparkles,
      badge: '1K-4K',
    },
    {
      id: 'intelligence' as ActiveTab,
      label: 'Media Scanner & Voice',
      icon: FileSearch,
      badge: 'Vision/Audio',
    },
    {
      id: 'chat' as ActiveTab,
      label: 'Engineering AI Agent',
      icon: MessageSquareCode,
      badge: 'Grounding',
    },
  ];

  return (
    <header className="bg-zinc-950 border-b border-zinc-800/80 sticky top-0 z-40 px-4 py-2.5 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand & Project Info */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 via-amber-600 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/20 ring-1 ring-amber-400/30">
              <HardHat className="w-5 h-5 text-zinc-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight bg-gradient-to-r from-zinc-100 via-zinc-200 to-amber-200 bg-clip-text text-transparent">
                  STRUCTURA AI
                </span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  v3.1 Pro
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono flex items-center gap-1">
                <Cpu className="w-3 h-3 text-amber-400" />
                Construction & Architectural Intelligence
              </p>
            </div>
          </div>

          <button
            onClick={onOpenProjectModal}
            className="flex items-center gap-2 text-xs bg-zinc-900/90 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 px-3 py-1.5 rounded-lg transition"
            title="Switch or manage active project"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-medium truncate max-w-[130px]">{projectName}</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <nav className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 md:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap relative ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-zinc-400'}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[9px] px-1 py-0.2 rounded font-mono ${
                    isActive ? 'bg-amber-400/20 text-amber-300' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </nav>

        {/* User Account / Session Profile */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenUserModal}
            className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg transition"
            title="User Profile & Workspace"
          >
            <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-[11px] font-bold text-amber-300">
              {user.name.charAt(0)}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-medium text-zinc-200 leading-tight">{user.name}</p>
              <p className="text-[10px] text-zinc-400 leading-tight font-mono">{user.role}</p>
            </div>
            <User className="w-3.5 h-3.5 text-zinc-400 ml-0.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
