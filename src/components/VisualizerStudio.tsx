import React, { useState, useRef } from 'react';
import { 
  Scan, 
  Layers, 
  Box, 
  Sparkles, 
  Upload, 
  RotateCcw, 
  RotateCw, 
  Palette, 
  Ruler, 
  FileSpreadsheet, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Maximize2,
  Download,
  Send,
  Plus
} from 'lucide-react';
import { ConstructionElement, ProjectState } from '../types';
import { ThreeDViewer } from './ThreeDViewer';
import { 
  detectBlueprintElements, 
  processMaterialsList, 
  getRoomDimensions, 
  editConstructionImage 
} from '../services/geminiService';

interface VisualizerStudioProps {
  project: ProjectState;
  onUpdateProject: (updater: (prev: ProjectState) => ProjectState) => void;
  onSendToVideoStudio: (imageUrl: string) => void;
}

export function VisualizerStudio({
  project,
  onUpdateProject,
  onSendToVideoStudio,
}: VisualizerStudioProps) {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [isScanning, setIsScanning] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isProcessingDoc, setIsProcessingDoc] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [editColor, setEditColor] = useState('red');
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  // Takeoff / Scan
  const handlePerformTakeoff = async () => {
    setIsScanning(true);
    setError(null);
    setStatusMessage('Running Chief Estimator & Architect high-thinking takeoff with gemini-3.1-pro-preview...');

    try {
      const elements = await detectBlueprintElements(project.currentImageUrl);
      onUpdateProject((prev) => ({
        ...prev,
        elements: elements.map((e) => ({
          ...e,
          assignedMaterials: [],
        })),
      }));
      setStatusMessage('');
    } catch (err: any) {
      console.error('Takeoff scan error:', err);
      setError(err.message || 'Blueprint takeoff failed.');
    } finally {
      setIsScanning(false);
    }
  };

  // Generative Natural Language Edit
  const handleApplyEdit = async () => {
    if (!editPrompt.trim()) return;

    setIsEditing(true);
    setError(null);
    setStatusMessage(`Applying generative modifications highlighted in ${editColor.toUpperCase()}...`);

    try {
      const result = await editConstructionImage(
        project.currentImageUrl,
        editPrompt,
        project.type === 'blueprint',
        editColor
      );

      if (result.imageUrl) {
        onUpdateProject((prev) => {
          const newHistory = [...prev.history.slice(0, prev.historyIndex + 1), result.imageUrl];
          return {
            ...prev,
            currentImageUrl: result.imageUrl,
            history: newHistory,
            historyIndex: newHistory.length - 1,
          };
        });
        setEditPrompt('');
      }
      setStatusMessage('');
    } catch (err: any) {
      console.error('Generative edit error:', err);
      setError(err.message || 'Image edit failed.');
    } finally {
      setIsEditing(false);
    }
  };

  // Undo / Redo
  const handleUndo = () => {
    if (project.historyIndex > 0) {
      onUpdateProject((prev) => ({
        ...prev,
        historyIndex: prev.historyIndex - 1,
        currentImageUrl: prev.history[prev.historyIndex - 1],
      }));
    }
  };

  const handleRedo = () => {
    if (project.historyIndex < project.history.length - 1) {
      onUpdateProject((prev) => ({
        ...prev,
        historyIndex: prev.historyIndex + 1,
        currentImageUrl: prev.history[prev.historyIndex + 1],
      }));
    }
  };

  // Upload new image/blueprint
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        onUpdateProject((prev) => ({
          ...prev,
          originalImageUrl: url,
          currentImageUrl: url,
          history: [url],
          historyIndex: 0,
          elements: [],
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload Materials List document (PDF/Image)
  const handleMaterialsUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && project.elements.length > 0) {
      setIsProcessingDoc(true);
      setError(null);
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const data = event.target?.result as string;
          const mappings = await processMaterialsList(data, file.type, project.elements);
          onUpdateProject((prev) => ({
            ...prev,
            elements: prev.elements.map((el) => {
              const match = mappings.find((m) => m.elementId === el.id);
              return match ? { ...el, assignedMaterials: match.materials } : el;
            }),
          }));
        } catch (err: any) {
          setError('Failed to map materials document.');
        } finally {
          setIsProcessingDoc(false);
        }
      };
      reader.readAsDataURL(file);
    } else if (project.elements.length === 0) {
      setError('Please perform a Blueprint Takeoff first before mapping a materials list.');
    }
  };

  const selectedElement = project.elements.find((e) => e.id === selectedElementId);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Top Toolbar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2">
          {/* 2D / 3D Toggle */}
          <div className="flex items-center bg-zinc-950 p-1 rounded-lg border border-zinc-800 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition ${
                viewMode === '2d'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              2D Plan / Site
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition ${
                viewMode === '3d'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D BIM Extrusion
            </button>
          </div>

          {/* Undo / Redo */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={project.historyIndex <= 0}
              className="p-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-300 disabled:opacity-40 transition"
              title="Undo edit"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={project.historyIndex >= project.history.length - 1}
              className="p-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-lg text-zinc-300 disabled:opacity-40 transition"
              title="Redo edit"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowBoundingBoxes(!showBoundingBoxes)}
            className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition ${
              showBoundingBoxes
                ? 'bg-zinc-800 text-amber-300 border-zinc-700'
                : 'bg-zinc-950 text-zinc-500 border-zinc-800'
            }`}
            title="Toggle bounding box tags"
          >
            {showBoundingBoxes ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Overlays</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Send to Video Studio */}
          <button
            type="button"
            onClick={() => onSendToVideoStudio(project.currentImageUrl)}
            className="flex items-center gap-1.5 text-xs bg-zinc-950 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 px-3 py-1.5 rounded-lg transition"
            title="Animate this photo in Veo Video Studio"
          >
            <Send className="w-3.5 h-3.5 text-amber-400" />
            <span>Animate in Veo</span>
          </button>

          {/* Upload New Image */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 text-xs bg-zinc-950 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 px-3 py-1.5 rounded-lg transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Replace Plan</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          {/* Takeoff Scan */}
          <button
            type="button"
            onClick={handlePerformTakeoff}
            disabled={isScanning}
            className="flex items-center gap-1.5 text-xs bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-zinc-950 font-bold px-3.5 py-1.5 rounded-lg shadow-sm shadow-amber-500/20 disabled:opacity-50 transition"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Scanning Takeoff...</span>
              </>
            ) : (
              <>
                <Scan className="w-3.5 h-3.5" />
                <span>AI Takeoff (High Thinking)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main View Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Visualizer Canvas (8 cols) */}
        <div className="lg:col-span-8 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-lg flex flex-col min-h-[500px]">
          <div className="flex-1 relative bg-zinc-950 flex items-center justify-center p-2 min-h-[480px]">
            {viewMode === '2d' ? (
              <div className="relative inline-block max-w-full max-h-[600px] overflow-hidden rounded-lg">
                <img
                  src={project.currentImageUrl}
                  alt="Site Blueprint"
                  className="max-w-full max-h-[560px] object-contain block select-none"
                />

                {/* Bounding box overlays */}
                {showBoundingBoxes &&
                  project.elements.map((el) => {
                    if (!el.bbox) return null;
                    const [ymin, xmin, ymax, xmax] = el.bbox;
                    const isSelected = el.id === selectedElementId;

                    return (
                      <div
                        key={el.id}
                        onClick={() => setSelectedElementId(el.id)}
                        style={{
                          top: `${ymin / 10}%`,
                          left: `${xmin / 10}%`,
                          height: `${(ymax - ymin) / 10}%`,
                          width: `${(xmax - xmin) / 10}%`,
                        }}
                        className={`absolute border-2 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-amber-400 bg-amber-400/25 ring-2 ring-amber-400/50'
                            : 'border-blue-500/70 bg-blue-500/10 hover:border-amber-400/80 hover:bg-amber-400/15'
                        }`}
                      >
                        <span className="absolute top-0 left-0 bg-black/80 text-white font-mono text-[9px] px-1 py-0.2 rounded truncate max-w-[120px]">
                          {el.label} {el.dimensions ? `(${el.dimensions})` : ''}
                        </span>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="w-full h-[520px]">
                <ThreeDViewer elements={project.elements} />
              </div>
            )}
          </div>

          {/* Generative Image Painter & Modification Bar */}
          <div className="p-3.5 bg-zinc-950/90 border-t border-zinc-800 space-y-2.5">
            <div className="flex flex-col sm:flex-row items-center gap-2">
              {/* Color Picker for edits */}
              <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                <span className="text-[10px] text-zinc-400 px-1 font-mono">Ink:</span>
                {[
                  { id: 'red', color: 'bg-red-500' },
                  { id: 'amber', color: 'bg-amber-500' },
                  { id: 'emerald', color: 'bg-emerald-500' },
                  { id: 'blue', color: 'bg-blue-500' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setEditColor(c.id)}
                    className={`w-4 h-4 rounded-full ${c.color} transition ${
                      editColor === c.id ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                    }`}
                    title={`Highlight changes in ${c.id}`}
                  />
                ))}
              </div>

              {/* Prompt input */}
              <div className="flex-1 flex items-center gap-2 w-full">
                <input
                  type="text"
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyEdit()}
                  placeholder="E.g., Add structural I-beam across living room, or add a 36-inch glass sliding door..."
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition"
                />
                <button
                  type="button"
                  onClick={handleApplyEdit}
                  disabled={!editPrompt.trim() || isEditing}
                  className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs px-3.5 py-2 rounded-lg disabled:opacity-40 transition shadow-sm"
                >
                  {isEditing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Apply Edit
                    </span>
                  )}
                </button>
              </div>
            </div>

            {statusMessage && (
              <p className="text-[11px] text-amber-400 font-mono animate-pulse">{statusMessage}</p>
            )}
            {error && <p className="text-[11px] text-red-400 font-mono">{error}</p>}
          </div>
        </div>

        {/* Takeoff & BIM Elements Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Elements & Takeoff Panel */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-sm space-y-3 flex flex-col h-[580px]">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-amber-400" />
                  Takeoff Elements ({project.elements.length})
                </h3>
                <p className="text-[10px] text-zinc-400">Dimensions & materials inventory</p>
              </div>

              {/* Upload Materials Document */}
              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                disabled={isProcessingDoc}
                className="text-[11px] bg-zinc-950 hover:bg-zinc-800 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-md transition flex items-center gap-1"
                title="Upload PDF or image of materials specification sheet"
              >
                <FileSpreadsheet className="w-3 h-3 text-amber-400" />
                <span>Map Specs</span>
              </button>
              <input
                ref={docInputRef}
                type="file"
                accept="image/*,application/pdf"
                onChange={handleMaterialsUpload}
                className="hidden"
              />
            </div>

            {/* Elements List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {project.elements.length === 0 ? (
                <div className="p-6 text-center text-zinc-500 text-xs">
                  <p>No elements detected yet.</p>
                  <p className="text-[11px] text-zinc-600 mt-1">
                    Click "AI Takeoff" above to extract rooms, exterior walls, doors, windows, and exact dimensions.
                  </p>
                </div>
              ) : (
                project.elements.map((el) => {
                  const isSelected = el.id === selectedElementId;
                  return (
                    <div
                      key={el.id}
                      onClick={() => setSelectedElementId(el.id)}
                      className={`p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                        isSelected
                          ? 'border-amber-500/60 bg-amber-500/10 text-amber-200'
                          : 'border-zinc-800 bg-zinc-950 hover:bg-zinc-850 text-zinc-300'
                      }`}
                    >
                      <div className="flex items-center justify-between font-medium">
                        <span className="font-semibold">{el.label}</span>
                        <span className="text-[10px] font-mono uppercase bg-zinc-900 px-1.5 py-0.2 rounded border border-zinc-800 text-zinc-400">
                          {el.type}
                        </span>
                      </div>

                      {el.dimensions && (
                        <div className="text-[11px] text-amber-400 font-mono mt-1">
                          📐 {el.dimensions}
                        </div>
                      )}

                      {el.assignedMaterials && el.assignedMaterials.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {el.assignedMaterials.map((mat, mIdx) => (
                            <span
                              key={mIdx}
                              className="text-[9px] bg-zinc-900 text-zinc-300 border border-zinc-800 px-1.5 py-0.2 rounded"
                            >
                              {mat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Selected Element Detail Box */}
            {selectedElement && (
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-zinc-200">
                  <span>{selectedElement.label}</span>
                  <span className="text-[10px] font-mono text-amber-400">{selectedElement.dimensions || 'N/A'}</span>
                </div>
                <p className="text-[10px] text-zinc-400">
                  Type: <span className="text-zinc-300 capitalize">{selectedElement.type}</span> | BBox:{' '}
                  <span className="font-mono text-zinc-500">[{selectedElement.bbox?.join(', ')}]</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
