import React, { useState } from 'react';
import { 
  Sparkles, 
  Layers, 
  Download, 
  Globe, 
  Send, 
  Image as ImageIcon, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  Maximize2,
  Trash2,
  Sliders,
  Ratio
} from 'lucide-react';
import { StudioImage } from '../types';
import { generateStudioImage } from '../services/geminiService';

interface StudioImageLabProps {
  images: StudioImage[];
  onAddImage: (img: StudioImage) => void;
  onDeleteImage: (id: string) => void;
  onSelectForProject: (imageUrl: string) => void;
}

export function StudioImageLab({
  images,
  onAddImage,
  onDeleteImage,
  onSelectForProject,
}: StudioImageLabProps) {
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState<'gemini-3-pro-image' | 'gemini-3.1-flash-image'>('gemini-3-pro-image');
  const [aspectRatio, setAspectRatio] = useState<string>('16:9');
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K' | '512px'>('2K');
  const [useSearch, setUseSearch] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const aspectRatios = [
    { label: '1:1 Square', value: '1:1' },
    { label: '16:9 Cinematic', value: '16:9' },
    { label: '9:16 Portrait', value: '9:16' },
    { label: '4:3 Standard', value: '4:3' },
    { label: '3:4 Vertical', value: '3:4' },
    { label: '3:2 Landscape', value: '3:2' },
    { label: '2:3 Poster', value: '2:3' },
    { label: '21:9 Ultra-wide', value: '21:9' },
  ];

  const presets = [
    'Ultra-detailed architectural blueprint rendering of a sustainable timber pavilion with solar glass canopy',
    'Photorealistic construction site framing with heavy timber rafters, steel tie rods, and sunset backlighting',
    'Modern brutalist residence concrete facade with lush green cantilevered gardens and dramatic shadows',
    'Industrial warehouse floor plan isometric 3D concept drawing with loading docks and mezzanine level',
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a descriptive prompt for the architectural image.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const data = await generateStudioImage(prompt, model, aspectRatio, imageSize, useSearch);
      const newImg: StudioImage = {
        id: `img-${Date.now()}`,
        prompt,
        imageUrl: data.imageUrl,
        model,
        aspectRatio,
        imageSize,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      onAddImage(newImg);
      setPrompt('');
    } catch (err: any) {
      console.error('Image generation error:', err);
      setError(err.message || 'Image generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-zinc-100">Studio Architectural Image Lab</h2>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-mono px-2 py-0.5 rounded border border-amber-500/30">
                  {model}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Generate high-resolution (1K, 2K, 4K) architectural concept visualizations with custom aspect ratios & search grounding.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Configuration Form */}
        <div className="lg:col-span-5 space-y-5 bg-zinc-900/90 border border-zinc-800 rounded-xl p-5 shadow-sm">
          {/* Prompt */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Image Concept Prompt
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the architectural concept, materials, framing, lighting, or floor plan..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500/80 transition resize-none"
            />
            {/* Presets */}
            <div className="space-y-1">
              <p className="text-[11px] text-zinc-400">Inspiration Presets:</p>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPrompt(preset)}
                    className="text-[10px] bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded-md transition text-left truncate max-w-full"
                  >
                    "{preset.slice(0, 48)}..."
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Model Selection */}
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-300 font-medium block">Model Engine</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setModel('gemini-3-pro-image')}
                className={`p-2.5 rounded-lg border text-left text-xs transition ${
                  model === 'gemini-3-pro-image'
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="font-semibold">gemini-3-pro-image</div>
                <div className="text-[10px] text-zinc-400">Studio Pro Quality (1K/2K/4K)</div>
              </button>
              <button
                type="button"
                onClick={() => setModel('gemini-3.1-flash-image')}
                className={`p-2.5 rounded-lg border text-left text-xs transition ${
                  model === 'gemini-3.1-flash-image'
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="font-semibold">gemini-3.1-flash-image</div>
                <div className="text-[10px] text-zinc-400">Ultra-fast generation</div>
              </button>
            </div>
          </div>

          {/* Aspect Ratio Selector */}
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-300 font-medium flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Ratio className="w-3.5 h-3.5 text-amber-400" />
                Aspect Ratio
              </span>
              <span className="text-[11px] font-mono text-amber-400">{aspectRatio}</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {aspectRatios.map((ar) => (
                <button
                  key={ar.value}
                  type="button"
                  onClick={() => setAspectRatio(ar.value)}
                  className={`p-1.5 text-[11px] font-mono rounded-lg border text-center transition ${
                    aspectRatio === ar.value
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-300 font-bold'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {ar.value}
                </button>
              ))}
            </div>
          </div>

          {/* Resolution Selector: 512px, 1K, 2K, 4K */}
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-300 font-medium block">Image Resolution</label>
            <div className="grid grid-cols-4 gap-2">
              {(['512px', '1K', '2K', '4K'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setImageSize(sz)}
                  className={`py-2 rounded-lg text-xs font-mono border text-center transition ${
                    imageSize === sz
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-300 font-bold'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Google Search Grounding Checkbox */}
          <div className="bg-zinc-950 border border-zinc-800/80 rounded-lg p-3 flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-300 flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useSearch}
                onChange={(e) => setUseSearch(e.target.checked)}
                className="rounded bg-zinc-900 border-zinc-700 text-amber-500 focus:ring-0"
              />
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                Google Search Grounding
              </span>
            </label>
            <span className="text-[10px] text-zinc-500 font-mono">Web context</span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Generate Button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 text-zinc-950 font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Rendering {imageSize} Concept...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Image ({imageSize} • {aspectRatio})
              </>
            )}
          </button>
        </div>

        {/* Right: Gallery of Generated Images */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-amber-400" />
            Studio Gallery ({images.length})
          </h3>

          {images.length === 0 ? (
            <div className="bg-zinc-900/60 border border-dashed border-zinc-800 rounded-xl p-10 text-center flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-500">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-300">No Studio Concepts Generated Yet</p>
                <p className="text-[11px] text-zinc-400 max-w-sm mt-1">
                  Choose your aspect ratio, resolution (1K-4K), and enter an architectural prompt to render high-fidelity concepts.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[720px] overflow-y-auto pr-1">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl overflow-hidden shadow-md flex flex-col justify-between group transition"
                >
                  <div className="relative bg-zinc-950 overflow-hidden flex items-center justify-center aspect-video">
                    <img
                      src={img.imageUrl}
                      alt={img.prompt}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-2 right-2 flex items-center gap-1.5">
                      <span className="bg-black/70 text-amber-300 text-[9px] font-mono px-1.5 py-0.5 rounded backdrop-blur-sm border border-amber-500/30">
                        {img.imageSize}
                      </span>
                      <span className="bg-black/70 text-zinc-300 text-[9px] font-mono px-1.5 py-0.5 rounded backdrop-blur-sm border border-zinc-700">
                        {img.aspectRatio}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-950 border-t border-zinc-800/80 space-y-2 flex-1 flex flex-col justify-between">
                    <p className="text-xs text-zinc-300 line-clamp-2 leading-tight">{img.prompt}</p>

                    <div className="pt-2 border-t border-zinc-850 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onSelectForProject(img.imageUrl)}
                        className="text-[11px] text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
                        title="Load into BIM Visualizer as active project"
                      >
                        <Send className="w-3 h-3" />
                        Load in BIM
                      </button>

                      <div className="flex items-center gap-2">
                        <a
                          href={img.imageUrl}
                          download={`structura-${img.id}.png`}
                          className="p-1 text-zinc-400 hover:text-zinc-200 transition"
                          title="Download high-res PNG"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteImage(img.id)}
                          className="p-1 text-zinc-500 hover:text-red-400 transition"
                          title="Delete image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
