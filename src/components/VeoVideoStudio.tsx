import React, { useState } from 'react';
import { 
  Video, 
  Sparkles, 
  Upload, 
  Play, 
  Download, 
  Clock, 
  Layers, 
  Monitor, 
  Smartphone, 
  AlertCircle,
  Loader2,
  Film,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { GeneratedVideo } from '../types';
import { generateVeoVideo } from '../services/geminiService';

interface VeoVideoStudioProps {
  videos: GeneratedVideo[];
  onAddVideo: (video: GeneratedVideo) => void;
  onDeleteVideo: (id: string) => void;
  currentProjectImage?: string;
}

export function VeoVideoStudio({
  videos,
  onAddVideo,
  onDeleteVideo,
  currentProjectImage,
}: VeoVideoStudioProps) {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [resolution, setResolution] = useState<'720p' | '1080p' | '4k'>('720p');
  const [useUploadedImage, setUseUploadedImage] = useState(false);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Preset inspiration prompts
  const presets = [
    'Cinematic drone flyover around a multi-story glass facade office complex under construction during sunset.',
    'Time-lapse architectural animation transforming an empty foundation into a luxury steel-frame residence.',
    'Dynamic 3D camera pan through an illuminated interior living room framed by concrete pillars and floor-to-ceiling windows.',
    'Construction safety inspection walkthrough with cranes rotating and construction workers in high-vis vests.',
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomImage(event.target?.result as string);
        setUseUploadedImage(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseCurrentProjectImage = () => {
    if (currentProjectImage) {
      setCustomImage(currentProjectImage);
      setUseUploadedImage(true);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !customImage) {
      setError('Please provide a descriptive prompt or upload a reference image.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setStatusMessage('Submitting request to Google Veo 3 Video engine...');

    try {
      const activeImage = useUploadedImage && customImage ? customImage : undefined;
      const videoUrl = await generateVeoVideo(prompt, {
        base64Image: activeImage,
        aspectRatio,
        resolution,
        onStatusUpdate: (msg) => setStatusMessage(msg),
      });

      const newVideo: GeneratedVideo = {
        id: `veo-${Date.now()}`,
        prompt: prompt || 'Architectural animation from photo reference',
        videoUrl,
        aspectRatio,
        resolution,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        thumbnailUrl: activeImage,
      };

      onAddVideo(newVideo);
      setStatusMessage('');
      setPrompt('');
    } catch (err: any) {
      console.error('Veo video generation error:', err);
      setError(err.message || 'Video generation failed. Please verify your GEMINI_API_KEY supports Veo.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-inner">
              <Film className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-zinc-100">Veo 3 AI Video Studio</h2>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-mono px-2 py-0.5 rounded border border-amber-500/30">
                  veo-3.1-generate-preview
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Generate cinematic walkthrough videos from text prompts or animate site blueprints & photos into dynamic construction footage.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Video Creation Form */}
        <div className="lg:col-span-6 space-y-5 bg-zinc-900/90 border border-zinc-800 rounded-xl p-5 shadow-sm">
          {/* Prompt input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Animation or Text Prompt
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., Smooth drone walkthrough over a modern concrete and glass residence under construction with realistic golden hour sunlight..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500/80 transition resize-none"
            />
            {/* Quick Inspiration Pills */}
            <div className="space-y-1.5">
              <p className="text-[11px] text-zinc-400 font-medium">Quick Inspiration Presets:</p>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPrompt(preset)}
                    className="text-[10px] bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-amber-500/40 text-zinc-300 px-2.5 py-1 rounded-md transition text-left truncate max-w-full"
                  >
                    "{preset.slice(0, 55)}..."
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Animate Photo Reference Toggle & Upload */}
          <div className="bg-zinc-950 border border-zinc-800/80 rounded-lg p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-200 flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useUploadedImage}
                  onChange={(e) => setUseUploadedImage(e.target.checked)}
                  className="rounded bg-zinc-900 border-zinc-700 text-amber-500 focus:ring-0"
                />
                <span>Animate Starting Photo / Blueprint into Video</span>
              </label>
              {currentProjectImage && (
                <button
                  type="button"
                  onClick={handleUseCurrentProjectImage}
                  className="text-[10px] text-amber-400 hover:text-amber-300 underline font-mono"
                >
                  Use Active Site Photo
                </button>
              )}
            </div>

            {useUploadedImage && (
              <div className="pt-2 border-t border-zinc-800/60 flex items-center gap-3">
                {customImage ? (
                  <div className="relative w-20 h-16 rounded-md overflow-hidden border border-zinc-700 group flex-shrink-0">
                    <img src={customImage} alt="Starting Frame" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setCustomImage(null)}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] text-red-400 font-semibold transition"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="flex-1 flex flex-col items-center justify-center p-3 border border-dashed border-zinc-700 rounded-lg hover:border-amber-500/50 cursor-pointer bg-zinc-900/50 transition">
                    <Upload className="w-4 h-4 text-zinc-400 mb-1" />
                    <span className="text-[11px] text-zinc-300">Upload initial frame photo</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
                <p className="text-[11px] text-zinc-400">
                  Veo will use this image as the anchor starting frame and fluidly extrapolate motion and realistic camera shifts.
                </p>
              </div>
            )}
          </div>

          {/* Video Configuration: Aspect Ratio & Resolution */}
          <div className="grid grid-cols-2 gap-3">
            {/* Aspect Ratio */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-300 font-medium block">Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAspectRatio('16:9')}
                  className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-mono border transition ${
                    aspectRatio === '16:9'
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-300 font-semibold'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  16:9 Landscape
                </button>
                <button
                  type="button"
                  onClick={() => setAspectRatio('9:16')}
                  className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-mono border transition ${
                    aspectRatio === '9:16'
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-300 font-semibold'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  9:16 Reel
                </button>
              </div>
            </div>

            {/* Resolution */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-300 font-medium block">Resolution</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['720p', '1080p', '4k'] as const).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setResolution(res)}
                    className={`py-2 rounded-lg text-xs font-mono border text-center transition ${
                      resolution === res
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-300 font-semibold'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {res.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Loading Indicator */}
          {isGenerating && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 space-y-2 animate-pulse">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Veo 3 Video Pipeline Active</span>
              </div>
              <p className="text-xs text-zinc-300 font-mono">{statusMessage}</p>
              <p className="text-[11px] text-zinc-400">
                Veo generates full photorealistic frames. This typically takes 30-90 seconds to render high fidelity video.
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 text-zinc-950 font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Rendering Veo Video...
              </>
            ) : (
              <>
                <Video className="w-4 h-4" />
                Generate Veo 3 Video ({aspectRatio})
              </>
            )}
          </button>
        </div>

        {/* Right: Generated Video Showcase */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-400" />
              Generated Walkthroughs & Animations ({videos.length})
            </h3>
          </div>

          {videos.length === 0 ? (
            <div className="bg-zinc-900/60 border border-dashed border-zinc-800 rounded-xl p-8 text-center flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-500">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-300">No Veo Videos Generated Yet</p>
                <p className="text-[11px] text-zinc-400 max-w-sm mt-1">
                  Type a prompt on the left or upload an architectural site photo to generate your first AI video walkthrough.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1">
              {videos.map((vid) => (
                <div
                  key={vid.id}
                  className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl overflow-hidden shadow-md transition"
                >
                  <div className="relative bg-black flex items-center justify-center">
                    <video
                      src={vid.videoUrl}
                      controls
                      className="w-full max-h-[340px] object-contain rounded-t-xl"
                    />
                  </div>

                  <div className="p-3.5 space-y-2 bg-zinc-950/80 border-t border-zinc-800/80">
                    <p className="text-xs text-zinc-200 font-medium leading-relaxed">{vid.prompt}</p>
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="bg-zinc-850 px-2 py-0.5 rounded border border-zinc-800 text-amber-400">
                          {vid.aspectRatio}
                        </span>
                        <span className="bg-zinc-850 px-2 py-0.5 rounded border border-zinc-800">
                          {vid.resolution}
                        </span>
                        <span className="text-zinc-500">{vid.createdAt}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={vid.videoUrl}
                          download={`structura-veo-${vid.id}.mp4`}
                          className="flex items-center gap-1 text-zinc-300 hover:text-amber-300 transition"
                          title="Download video"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteVideo(vid.id)}
                          className="text-zinc-500 hover:text-red-400 transition"
                          title="Delete video"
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
