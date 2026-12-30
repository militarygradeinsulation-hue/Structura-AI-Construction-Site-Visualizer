import React, { useState, useRef } from 'react';
import { 
  FileSearch, 
  Image as ImageIcon, 
  Video as VideoIcon, 
  Mic, 
  MicOff, 
  Upload, 
  Loader2, 
  BrainCircuit, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Volume2,
  FileText,
  Clock,
  Sparkles,
  Trash2
} from 'lucide-react';
import { MediaAnalysis } from '../types';
import { analyzeConstructionImage, analyzeVideoContent, transcribeAudio } from '../services/geminiService';

interface MediaIntelligenceHubProps {
  reports: MediaAnalysis[];
  onAddReport: (report: MediaAnalysis) => void;
  onDeleteReport: (id: string) => void;
}

export function MediaIntelligenceHub({
  reports,
  onAddReport,
  onDeleteReport,
}: MediaIntelligenceHubProps) {
  const [activeMode, setActiveMode] = useState<'image' | 'video' | 'audio'>('image');
  
  // Image analysis state
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [imagePrompt, setImagePrompt] = useState('Conduct an exhaustive structural, safety, and defect inspection. Identify structural integrity risks, OSHA compliance status, protective gear adherence, and phase progress.');
  
  // Video analysis state
  const [videoFile, setVideoFile] = useState<string | null>(null);
  const [videoPrompt, setVideoPrompt] = useState('Analyze this construction site video footage. Provide a chronological breakdown of site activities, heavy equipment operations, worker positioning safety, and notable structural progress.');
  
  // Audio state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  // Common processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Handle Photo Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageFile(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Video Upload
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 35 * 1024 * 1024) {
        setError('Video size exceeds 35MB. Please choose a shorter clip for fast analysis.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setVideoFile(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Start Mic Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setAudioBase64(reader.result as string);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Microphone access error:', err);
      setError('Microphone access denied or not available. Ensure microphone permissions are enabled.');
    }
  };

  // Stop Mic Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  // Execute Analysis
  const handleRunAnalysis = async () => {
    setError(null);
    setIsProcessing(true);

    try {
      if (activeMode === 'image') {
        if (!imageFile) throw new Error('Please upload an image first.');
        const result = await analyzeConstructionImage(imageFile, imagePrompt, 'HIGH');
        const report: MediaAnalysis = {
          id: `rep-${Date.now()}`,
          type: 'image',
          title: 'Structural & Safety Visual Inspection',
          sourcePreviewUrl: imageFile,
          analysisText: result,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        onAddReport(report);
      } else if (activeMode === 'video') {
        if (!videoFile) throw new Error('Please upload a construction video clip first.');
        const result = await analyzeVideoContent(videoFile, 'video/mp4', videoPrompt);
        const report: MediaAnalysis = {
          id: `rep-${Date.now()}`,
          type: 'video',
          title: 'Construction Video Inspection Log',
          sourcePreviewUrl: videoFile,
          analysisText: result,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        onAddReport(report);
      } else if (activeMode === 'audio') {
        if (!audioBase64) throw new Error('Please record or upload a voice memo first.');
        const result = await transcribeAudio(
          audioBase64,
          'audio/webm',
          'Transcribe this contractor site voice recording into clean, formatted field inspection notes.'
        );
        const report: MediaAnalysis = {
          id: `rep-${Date.now()}`,
          type: 'audio',
          title: 'Contractor Voice Memo Transcription',
          sourcePreviewUrl: '',
          analysisText: result,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        onAddReport(report);
        setAudioBase64(null);
      }
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError(err.message || 'Media analysis failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-zinc-100">Site Media Scanner & Voice Notes</h2>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-mono px-2 py-0.5 rounded border border-amber-500/30">
                  Multimodal Pro
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Scan site photos (gemini-3.1-pro-preview), analyze inspection walkthrough videos, and transcribe contractor audio memos (gemini-3.5-flash).
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Selection & Scanner */}
        <div className="lg:col-span-5 space-y-5 bg-zinc-900/90 border border-zinc-800 rounded-xl p-5 shadow-sm">
          {/* Mode Selector Tabs */}
          <div className="grid grid-cols-3 gap-2 p-1 bg-zinc-950 rounded-lg border border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveMode('image')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition ${
                activeMode === 'image'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Photo Scan
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('video')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition ${
                activeMode === 'video'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <VideoIcon className="w-3.5 h-3.5" />
              Video Clip
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('audio')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-md transition ${
                activeMode === 'audio'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              Voice Memo
            </button>
          </div>

          {/* Mode 1: Photo Scanner */}
          {activeMode === 'image' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-zinc-300 block mb-1.5">Upload Construction Site Photo</label>
                {imageFile ? (
                  <div className="relative rounded-lg overflow-hidden border border-zinc-700 bg-zinc-950 aspect-video group">
                    <img src={imageFile} alt="Uploaded site photo" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImageFile(null)}
                      className="absolute top-2 right-2 bg-black/80 hover:bg-red-500 text-white text-[10px] px-2 py-1 rounded transition"
                    >
                      Change Photo
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-zinc-700 hover:border-amber-500/60 rounded-xl cursor-pointer bg-zinc-950 hover:bg-zinc-900/50 transition">
                    <Upload className="w-6 h-6 text-zinc-400 mb-2" />
                    <span className="text-xs font-medium text-zinc-200">Click or drop site image here</span>
                    <span className="text-[11px] text-zinc-500 mt-0.5">PNG, JPG, WebP up to 20MB</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-300 block mb-1.5">Inspection Focus / Prompt</label>
                <textarea
                  rows={2}
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition resize-none"
                />
              </div>
            </div>
          )}

          {/* Mode 2: Video Walkthrough Analyzer */}
          {activeMode === 'video' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-zinc-300 block mb-1.5">Upload Site Video Footage</label>
                {videoFile ? (
                  <div className="relative rounded-lg overflow-hidden border border-zinc-700 bg-black aspect-video group">
                    <video src={videoFile} controls className="w-full h-full object-contain" />
                    <button
                      type="button"
                      onClick={() => setVideoFile(null)}
                      className="absolute top-2 right-2 bg-black/80 hover:bg-red-500 text-white text-[10px] px-2 py-1 rounded transition"
                    >
                      Change Video
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-zinc-700 hover:border-amber-500/60 rounded-xl cursor-pointer bg-zinc-950 hover:bg-zinc-900/50 transition">
                    <VideoIcon className="w-6 h-6 text-zinc-400 mb-2" />
                    <span className="text-xs font-medium text-zinc-200">Upload Walkthrough MP4 or WebM</span>
                    <span className="text-[11px] text-zinc-500 mt-0.5">Up to 35MB video clip</span>
                    <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
                  </label>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-300 block mb-1.5">Video Analysis Objectives</label>
                <textarea
                  rows={2}
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 transition resize-none"
                />
              </div>
            </div>
          )}

          {/* Mode 3: Voice Audio Recorder */}
          {activeMode === 'audio' && (
            <div className="space-y-4">
              <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 text-center space-y-3">
                <div className="flex justify-center">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                      isRecording
                        ? 'bg-red-500/20 border-2 border-red-500 text-red-400 animate-pulse'
                        : 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                    }`}
                  >
                    <Mic className="w-7 h-7" />
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-zinc-200">
                    {isRecording ? `Recording... (${recordingTime}s)` : 'Contractor Voice Memo'}
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Speak your site inspection findings, material quantities, or subcontractor notes.
                  </p>
                </div>

                <div className="flex justify-center gap-3">
                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-md shadow-amber-500/20 transition"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      Start Mic Recording
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="bg-red-500 hover:bg-red-600 text-white font-bold text-xs px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-md shadow-red-500/20 transition"
                    >
                      <MicOff className="w-3.5 h-3.5" />
                      Stop & Transcribe
                    </button>
                  )}
                </div>

                {audioBase64 && !isRecording && (
                  <div className="p-2 bg-zinc-900 rounded-lg border border-zinc-800 flex items-center justify-between text-xs text-emerald-400 font-mono">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Voice Memo Captured Ready for Gemini Transcription
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2 text-xs text-red-400">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Button */}
          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={isProcessing || isRecording}
            className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:brightness-110 text-zinc-950 font-bold text-xs py-3 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing Gemini Intelligence...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyze with Gemini Pro / Flash
              </>
            )}
          </button>
        </div>

        {/* Right: Inspection Reports & Transcripts */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            Inspection Reports & Voice Transcripts ({reports.length})
          </h3>

          {reports.length === 0 ? (
            <div className="bg-zinc-900/60 border border-dashed border-zinc-800 rounded-xl p-10 text-center flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-500">
                <FileSearch className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-300">No Inspection Reports Generated Yet</p>
                <p className="text-[11px] text-zinc-400 max-w-sm mt-1">
                  Upload an image, video footage, or record audio notes on the left to generate structured AI site intelligence reports.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-h-[720px] overflow-y-auto pr-1">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 shadow-md space-y-3 transition"
                >
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {rep.type === 'image' && <ImageIcon className="w-3.5 h-3.5" />}
                        {rep.type === 'video' && <VideoIcon className="w-3.5 h-3.5" />}
                        {rep.type === 'audio' && <Volume2 className="w-3.5 h-3.5" />}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-100">{rep.title}</h4>
                        <span className="text-[10px] text-zinc-500 font-mono">{rep.createdAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(rep.id, rep.analysisText)}
                        className="text-zinc-400 hover:text-zinc-200 text-xs flex items-center gap-1 p-1 rounded hover:bg-zinc-800 transition"
                        title="Copy analysis report"
                      >
                        {copiedId === rep.id ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReport(rep.id)}
                        className="text-zinc-500 hover:text-red-400 p-1 rounded hover:bg-zinc-800 transition"
                        title="Delete report"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {rep.sourcePreviewUrl && (
                    <div className="w-28 h-18 rounded overflow-hidden border border-zinc-800 bg-black">
                      {rep.type === 'image' ? (
                        <img src={rep.sourcePreviewUrl} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <video src={rep.sourcePreviewUrl} className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}

                  <div className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap font-sans bg-zinc-950 p-3 rounded-lg border border-zinc-850">
                    {rep.analysisText}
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
