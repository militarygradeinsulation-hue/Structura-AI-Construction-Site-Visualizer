import React, { useState } from 'react';
import { X, FolderGit2, Plus, Check, Building, Trash2 } from 'lucide-react';
import { ProjectState } from '../types';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectState[];
  currentProjectId: string;
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string, type: 'blueprint' | 'site', imageUrl?: string) => void;
  onDeleteProject: (id: string) => void;
}

export function ProjectModal({
  isOpen,
  onClose,
  projects,
  currentProjectId,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
}: ProjectModalProps) {
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectType, setNewProjectType] = useState<'blueprint' | 'site'>('blueprint');

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    onCreateProject(newProjectName.trim(), newProjectType);
    setNewProjectName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-zinc-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Project Workspace Library</h3>
              <p className="text-xs text-zinc-400">Select or initialize a construction plan</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Create New Project Form */}
          <form onSubmit={handleCreate} className="space-y-3 bg-zinc-950 p-3.5 rounded-lg border border-zinc-800/80">
            <h4 className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              Create New Project
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="E.g., Skyview Heights Phase 2"
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
              <select
                value={newProjectType}
                onChange={(e) => setNewProjectType(e.target.value as any)}
                className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              >
                <option value="blueprint">Blueprint</option>
                <option value="site">Site Photo</option>
              </select>
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs px-3.5 py-2 rounded-lg transition"
              >
                Create
              </button>
            </div>
          </form>

          {/* Existing Projects List */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-300 block">Existing Projects ({projects.length})</label>
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {projects.map((proj) => {
                const isSelected = proj.id === currentProjectId;
                return (
                  <div
                    key={proj.id}
                    className={`flex items-center justify-between p-3 rounded-lg border text-xs transition ${
                      isSelected
                        ? 'border-amber-500/60 bg-amber-500/10 text-amber-300 font-semibold'
                        : 'border-zinc-800 bg-zinc-950 hover:bg-zinc-850 text-zinc-300'
                    }`}
                  >
                    <div
                      onClick={() => {
                        onSelectProject(proj.id);
                        onClose();
                      }}
                      className="flex items-center gap-3 cursor-pointer flex-1"
                    >
                      <div className="w-10 h-10 rounded bg-zinc-900 overflow-hidden border border-zinc-800 flex-shrink-0">
                        <img src={proj.currentImageUrl} alt={proj.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-xs font-medium">{proj.name}</p>
                        <p className="text-[10px] text-zinc-400 font-mono">
                          {proj.type.toUpperCase()} • {proj.elements.length} Elements
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isSelected ? (
                        <span className="p-1 text-amber-400">
                          <Check className="w-4 h-4" />
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProject(proj.id);
                            onClose();
                          }}
                          className="text-[11px] text-zinc-400 hover:text-zinc-100 underline font-mono"
                        >
                          Select
                        </button>
                      )}

                      {projects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteProject(proj.id)}
                          className="p-1 text-zinc-500 hover:text-red-400 transition"
                          title="Delete project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
