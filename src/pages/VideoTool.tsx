import React, { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, Video, Sparkles, Trash2, Download, Save, 
  Check, Loader2, Play, Info, AlertCircle, ArrowRight,
  Layers, Wand2, History, Zap
} from 'lucide-react';
import { TOON_STYLES, ToonStyle } from '../types';
import { transformVideo, transformImage } from '../services/aiService';
import { useAuth } from '../AuthContext';
import confetti from 'canvas-confetti';

export const VideoTool: React.FC = () => {
  const { user } = useAuth();
  const [video, setVideo] = useState<string | null>(null);
  const [transformedVideoUrl, setTransformedVideoUrl] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<ToonStyle | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingStatus, setProcessingStatus] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [freeAnimationFrames, setFreeAnimationFrames] = useState<string[]>([]);
  const [isGeneratingFreeAnimation, setIsGeneratingFreeAnimation] = useState(false);
  const [currentAnimationFrame, setCurrentAnimationFrame] = useState(0);
  const [hasKey, setHasKey] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Check for API key on mount
  React.useEffect(() => {
    const checkKey = async () => {
      const aiStudio = (window as any).aistudio;
      if (aiStudio?.hasSelectedApiKey) {
        const selected = await aiStudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeyDialog = async () => {
    const aiStudio = (window as any).aistudio;
    if (aiStudio?.openSelectKey) {
      await aiStudio.openSelectKey();
      setHasKey(true);
    }
  };

  // Animation loop for free sequence
  React.useEffect(() => {
    if (freeAnimationFrames.length > 0) {
      const interval = setInterval(() => {
        setCurrentAnimationFrame(prev => (prev + 1) % freeAnimationFrames.length);
      }, 500); // 2 FPS for a "flipbook" feel
      return () => clearInterval(interval);
    }
  }, [freeAnimationFrames]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    const url = URL.createObjectURL(file);
    setVideo(url);
    setTransformedVideoUrl(null);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': [] },
    multiple: false
  } as any);

  const captureFrame = (): string | null => {
    if (!videoRef.current) return null;
    
    // Ensure video is ready
    if (videoRef.current.readyState < 2) {
      console.warn("Video not ready for frame capture");
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  };

  const handlePreviewFrame = async () => {
    if (!selectedStyle) return;
    setIsPreviewing(true);
    setError(null);
    
    try {
      const frameBase64 = captureFrame();
      if (!frameBase64) throw new Error("Could not capture video frame");
      
      const prompt = `Transform this image into a ${selectedStyle.name} style. ${selectedStyle.description}.`;
      const result = await transformImage(frameBase64, prompt, "image/png", selectedStyle.id);
      setPreviewImageUrl(result);
      
      confetti({
        particleCount: 80,
        spread: 50,
        origin: { y: 0.8 },
        colors: ['#A855F7', '#EC4899']
      });
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate view. Please try again.");
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleFreeAnimation = async () => {
    if (!video || !selectedStyle || !videoRef.current) return;
    setIsGeneratingFreeAnimation(true);
    setFreeAnimationFrames([]);
    setError(null);
    
    try {
      const frames: string[] = [];
      const duration = videoRef.current.duration || 5;
      const step = Math.min(duration / 4, 1); // Capture 5 frames over a short span
      
      for (let i = 0; i < 5; i++) {
        setProcessingStatus(`Capturing frame ${i + 1}/5...`);
        
        // Seek to timestamp
        videoRef.current.currentTime = i * step;
        
        // Wait for seeked event
        await new Promise((resolve) => {
          const onSeeked = () => {
            videoRef.current?.removeEventListener('seeked', onSeeked);
            resolve(true);
          };
          videoRef.current?.addEventListener('seeked', onSeeked);
          // Fallback if seeked doesn't fire
          setTimeout(resolve, 500);
        });

        const frameBase64 = captureFrame();
        if (frameBase64) {
          setProcessingStatus(`Toonifying frame ${i + 1}/5...`);
          const prompt = `Transform this image into a ${selectedStyle.name} style. ${selectedStyle.description}.`;
          const result = await transformImage(frameBase64, prompt, "image/png", selectedStyle.id);
          frames.push(result);
          // Update frames progressively for better UX
          setFreeAnimationFrames([...frames]);
        }
      }
      
      // Auto-save to history
      handleSave(true);

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.8 },
        colors: ['#3B82F6', '#10B981']
      });
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate animation. Please try again.");
    } finally {
      setIsGeneratingFreeAnimation(false);
      setProcessingStatus('');
    }
  };

  const handleGenerateVideo = async () => {
    if (!video || !selectedStyle) return;
    setIsGeneratingVideo(true);
    setError(null);
    setProcessingStatus('Connecting to Cloud AI...');
    
    try {
      const result = await transformVideo(selectedStyle.prompt, previewImageUrl || undefined);
      setTransformedVideoUrl(result);
      // Auto-save to history
      handleSave(true);
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate video. Please ensure you have a valid paid API key.");
    } finally {
      setIsGeneratingVideo(false);
      setProcessingStatus('');
    }
  };

  const handleDownload = async () => {
    if (!transformedVideoUrl && freeAnimationFrames.length === 0) return;
    
    if (transformedVideoUrl) {
      const link = document.createElement('a');
      link.href = transformedVideoUrl;
      link.download = `ai-video-${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (freeAnimationFrames.length > 0) {
      // For flipbook, we could download as a sequence or just save to history
      // The user wants it to be displayed in history
    }

    // Auto-save to history
    handleSave(true);
  };

  const handleSave = async (silent = false) => {
    const urlToSave = transformedVideoUrl || previewImageUrl || (freeAnimationFrames.length > 0 ? freeAnimationFrames[0] : null);
    if (!user || !urlToSave || !selectedStyle) return;
    try {
      const res = await fetch('/api/transformations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: transformedVideoUrl ? 'video' : 'image',
          originalUrl: video,
          transformedUrl: urlToSave,
          style: selectedStyle.name,
          styleDescription: selectedStyle.description,
          config: { 
            styleId: selectedStyle.id,
            prompt: selectedStyle.prompt,
            isFlipbook: !transformedVideoUrl && freeAnimationFrames.length > 0
          }
        }),
      });
      if (res.ok && !silent) {
        alert("Saved to history!");
      }
    } catch (err) {
      console.error("Error saving transformation:", err);
    }
  };

  const reset = () => {
    setVideo(null);
    setTransformedVideoUrl(null);
    setPreviewImageUrl(null);
    setFreeAnimationFrames([]);
    setSelectedStyle(null);
    setError(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-3 mb-4"
        >
          <div className="p-2 bg-purple-600 rounded-xl text-white">
            <Video size={24} />
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Video Toonify</h1>
        </motion.div>
        <p className="text-gray-500 text-lg max-w-2xl">
          Create stunning AI "Flipbook" animations from your videos. Upload a clip, select a style, and generate a sequence of cartoon frames.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        
        {/* Left Panel: Video Display */}
        <div className="lg:col-span-8 space-y-6">
          {!video ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              {...getRootProps()}
              className={`aspect-video rounded-[48px] border-4 border-dashed transition-all flex flex-col items-center justify-center p-12 text-center cursor-pointer group ${
                isDragActive ? 'border-purple-500 bg-purple-50' : 'border-gray-200 bg-white hover:border-purple-300 hover:bg-gray-50/50'
              }`}
            >
              <input {...getInputProps()} />
              <div className="w-24 h-24 bg-purple-50 rounded-[32px] flex items-center justify-center text-purple-600 mb-8 group-hover:scale-110 transition-transform duration-500">
                <Upload size={40} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Drop your video here</h2>
              <p className="text-gray-500 max-w-sm text-lg leading-relaxed">
                Drag and drop or click to select an MP4 or MOV file.
              </p>
              <div className="mt-8 flex items-center space-x-2 text-sm font-medium text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full">
                <Zap size={16} />
                <span>Local AI Engine Active</span>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[48px] shadow-2xl shadow-purple-100/50 overflow-hidden border border-gray-100 relative"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30 backdrop-blur-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-200">
                    <Play size={20} fill="currentColor" />
                  </div>
                  <div>
                    <span className="block font-bold text-gray-900">
                      Original Video
                    </span>
                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                      {selectedStyle ? selectedStyle.name : 'No style selected'}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={reset} 
                  className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                  title="Remove video"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  src={video}
                  controls
                  className="max-h-full max-w-full"
                  crossOrigin="anonymous"
                />
              </div>

              <div className="p-10 bg-white">
                {(previewImageUrl || freeAnimationFrames.length > 0 || transformedVideoUrl) ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                    <button 
                      onClick={handleDownload}
                      className="w-full sm:w-auto px-10 py-5 bg-gray-900 text-white rounded-[24px] font-black text-lg hover:bg-purple-600 shadow-xl shadow-purple-100 flex items-center justify-center space-x-3 transition-all"
                    >
                      <Download size={24} />
                      <span>Download & Save</span>
                    </button>
                    <button 
                      onClick={() => {setPreviewImageUrl(null); setFreeAnimationFrames([]); setTransformedVideoUrl(null);}}
                      className="w-full sm:w-auto px-10 py-5 bg-white text-gray-900 border-2 border-gray-100 rounded-[24px] font-black text-lg hover:border-purple-200 hover:bg-purple-50/30 shadow-sm flex items-center justify-center space-x-3 transition-all"
                    >
                      <Trash2 size={24} />
                      <span>Clear Result</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-10">
                      <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100">
                        <div className="flex items-center space-x-3 mb-3 text-purple-600">
                          <Layers size={20} />
                          <span className="font-bold">Step 1</span>
                        </div>
                        <p className="text-sm text-gray-600">Pick an animation style from the sidebar that matches your vision.</p>
                      </div>
                      <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100">
                        <div className="flex items-center space-x-3 mb-3 text-purple-600">
                          <Zap size={20} />
                          <span className="font-bold">Step 2</span>
                        </div>
                        <p className="text-sm text-gray-600">Click "Free AI Animation" to generate a sequence of cartoon frames.</p>
                      </div>
                    </div>
                    
                    {!selectedStyle ? (
                      <div className="flex flex-col items-center space-y-4">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                          <ArrowRight size={32} />
                        </div>
                        <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Select a style to continue</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center space-y-6 w-full">
                        <div className="grid grid-cols-1 gap-4 w-full">
                          <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleFreeAnimation}
                            disabled={isProcessing || isPreviewing || isGeneratingFreeAnimation || isGeneratingVideo}
                            className="px-6 py-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-[24px] font-black text-xl hover:from-purple-700 hover:to-indigo-700 transition-all shadow-xl shadow-purple-100 flex flex-col items-center justify-center space-y-1 disabled:opacity-50"
                          >
                            <div className="flex items-center space-x-3">
                              {isGeneratingFreeAnimation ? <Loader2 className="animate-spin" size={24} /> : <Zap size={24} />}
                              <span>AI Animation</span>
                            </div>
                          </motion.button>
                        </div>

                        <div className="flex items-center space-x-4">
                          <button 
                            onClick={handlePreviewFrame}
                            disabled={isProcessing || isPreviewing || isGeneratingFreeAnimation || isGeneratingVideo}
                            className="text-sm font-bold text-gray-500 hover:text-purple-600 transition-colors flex items-center space-x-2"
                          >
                            <Wand2 size={16} />
                            <span>Preview Style on Frame</span>
                          </button>
                        </div>
                        
                        <p className="text-xs text-gray-400 font-medium text-center">
                          Transform your video into a unique cartoon animation using our built-in AI engine.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {transformedVideoUrl && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 bg-indigo-600 text-white rounded-[32px] space-y-6 shadow-2xl shadow-indigo-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Sparkles size={24} />
                  <h3 className="text-xl font-black tracking-tight">Full AI Transformation</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <a 
                    href={transformedVideoUrl} 
                    download="toonified-video.mp4"
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <Download size={20} />
                  </a>
                  <button 
                    onClick={() => setTransformedVideoUrl(null)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
              
              <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
                <video 
                  src={transformedVideoUrl} 
                  controls 
                  className="w-full h-full"
                />
              </div>
              
              <p className="text-sm text-indigo-100 leading-relaxed font-medium">
                Your full video has been transformed using the <span className="font-bold text-white">{selectedStyle?.name}</span> style and high-end Cloud AI. You can now download it or save it to your history.
              </p>
            </motion.div>
          )}

          {previewImageUrl && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 bg-white border-2 border-purple-100 rounded-[32px] space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 text-purple-600">
                  <Wand2 size={24} />
                  <h3 className="text-xl font-black tracking-tight">Style Preview</h3>
                </div>
                <button 
                  onClick={() => setPreviewImageUrl(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <Trash2 size={20} className="text-gray-400" />
                </button>
              </div>
              
              <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100 border border-gray-100 shadow-inner">
                <img 
                  src={previewImageUrl} 
                  alt="Style Preview" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              
              <p className="text-sm text-gray-500 leading-relaxed">
                This is a preview of how the <span className="font-bold text-purple-600">{selectedStyle?.name}</span> style looks on your video's current frame. This preview was generated using the basic AI model.
              </p>
            </motion.div>
          )}

          {freeAnimationFrames.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 bg-indigo-50 border-2 border-indigo-100 rounded-[32px] space-y-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 text-indigo-600">
                  <Zap size={24} />
                  <h3 className="text-xl font-black tracking-tight">AI Animation</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold bg-indigo-600 text-white px-2 py-1 rounded-full uppercase tracking-widest">
                    {freeAnimationFrames.length}/5 Frames
                  </span>
                  <button 
                    onClick={() => setFreeAnimationFrames([])}
                    className="p-2 hover:bg-indigo-100 rounded-full transition-colors"
                  >
                    <Trash2 size={20} className="text-indigo-400" />
                  </button>
                </div>
              </div>
              
              <div className="aspect-video rounded-2xl overflow-hidden bg-gray-900 border border-indigo-200 shadow-2xl relative">
                <img 
                  src={freeAnimationFrames[currentAnimationFrame]} 
                  alt="Free Animation" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
                
                {isGeneratingFreeAnimation && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                    <Loader2 className="animate-spin mb-2" size={32} />
                    <span className="text-xs font-bold uppercase tracking-widest">{processingStatus}</span>
                  </div>
                )}
              </div>
              
              <div className="flex justify-center space-x-1">
                {freeAnimationFrames.map((_, idx) => (
                  <div 
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${idx === currentAnimationFrame ? 'w-8 bg-indigo-600' : 'w-2 bg-indigo-200'}`}
                  />
                ))}
              </div>
              
              <p className="text-sm text-indigo-700 leading-relaxed font-medium">
                This animation was created using the <span className="font-bold">{selectedStyle?.name}</span> style. It transforms a sequence of frames to create a unique flipbook effect.
              </p>
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 bg-red-50 border-2 border-red-100 text-red-600 rounded-[32px] flex items-start space-x-5"
            >
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm">
                <AlertCircle size={28} />
              </div>
              <div className="flex-1">
                <h4 className="font-black text-xl mb-2 tracking-tight">Transformation Error</h4>
                <p className="text-red-500/80 leading-relaxed font-medium">{error}</p>
                
                <div className="flex items-center space-x-4 mt-6">
                  <button 
                    onClick={() => setError(null)}
                    className="text-sm font-bold uppercase tracking-widest hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Panel: Styles */}
        <div className="lg:col-span-4">
          <div className="sticky top-24">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Choose Style</h2>
              <span className="text-xs font-bold text-purple-600 bg-purple-50 px-3 py-1 rounded-full uppercase tracking-widest">
                {TOON_STYLES.length} Styles
              </span>
            </div>
            
            <div className="space-y-4 max-h-[calc(100vh-250px)] overflow-y-auto pr-4 custom-scrollbar">
              {TOON_STYLES.map((style, idx) => (
                <motion.button
                  key={style.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelectedStyle(style)}
                  className={`w-full text-left p-5 rounded-[32px] border-2 transition-all flex items-center space-x-5 group relative overflow-hidden ${
                    selectedStyle?.id === style.id 
                      ? 'border-purple-600 bg-purple-50/50 shadow-xl shadow-purple-100' 
                      : 'border-gray-100 bg-white hover:border-purple-200 hover:shadow-lg'
                  }`}
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-sm group-hover:scale-105 transition-transform duration-500">
                    <img 
                      src={style.previewUrl} 
                      alt={style.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer" 
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-black tracking-tight mb-1 ${selectedStyle?.id === style.id ? 'text-purple-600' : 'text-gray-900'}`}>
                      {style.name}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2 leading-snug font-medium">
                      {style.description}
                    </p>
                  </div>
                  {selectedStyle?.id === style.id && (
                    <motion.div 
                      layoutId="active-check"
                      className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white shadow-lg"
                    >
                      <Check size={16} strokeWidth={3} />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            <div className="mt-8 p-6 bg-gray-900 rounded-[32px] text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl group-hover:bg-purple-500/40 transition-all" />
              <div className="relative flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <History size={24} className="text-purple-400" />
                </div>
                <div>
                  <h4 className="font-bold">View History</h4>
                  <p className="text-xs text-gray-400">Access all your previous creations</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
