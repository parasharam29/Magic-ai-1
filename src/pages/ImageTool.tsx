import React, { useState, useRef, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, Image as ImageIcon, Sparkles, RotateCw, RotateCcw, 
  Trash2, Scissors, Wand2, Download, Save, Check, X, 
  Loader2, Zap, History, ArrowRight, AlertCircle
} from 'lucide-react';
import { TOON_STYLES, ToonStyle } from '../types';
import { transformImage, removeBackground } from '../services/aiService';
import { useAuth } from '../AuthContext';
import confetti from 'canvas-confetti';

export const ImageTool: React.FC = () => {
  const { user } = useAuth();
  const [image, setImage] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [transformedImage, setTransformedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [rotation, setRotation] = useState(0);
  const [selectedStyle, setSelectedStyle] = useState<ToonStyle | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'style'>('edit');
  const [error, setError] = useState<string | null>(null);
  const [processingStatus, setProcessingStatus] = useState('');
  
  const [isCropping, setIsCropping] = useState(false);
  
  const imgRef = useRef<HTMLImageElement>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setOriginalImage(reader.result as string);
      setTransformedImage(null);
      setRotation(0);
      setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  } as any);

  const handleCropComplete = async () => {
    if (!imgRef.current || !completedCrop) return;
    
    const canvas = document.createElement('canvas');
    const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
    const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.drawImage(
        imgRef.current,
        completedCrop.x * scaleX,
        completedCrop.y * scaleY,
        completedCrop.width * scaleX,
        completedCrop.height * scaleY,
        0,
        0,
        completedCrop.width,
        completedCrop.height
      );
      setImage(canvas.toDataURL('image/png'));
      setIsCropping(false);
      setCrop(undefined);
    }
  };

  const handleRotate = (dir: 'cw' | 'ccw') => {
    setRotation(prev => (dir === 'cw' ? prev + 90 : prev - 90));
  };

  const handleRemoveBg = async () => {
    if (!image) return;
    setIsProcessing(true);
    setError(null);
    setProcessingStatus('Removing background...');
    try {
      const result = await removeBackground(image);
      setImage(result);
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.7 },
        colors: ['#10B981']
      });
    } catch (err) {
      setError("Failed to remove background. Please try again.");
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleToonify = async () => {
    if (!image || !selectedStyle) return;
    setIsProcessing(true);
    setError(null);
    setProcessingStatus('AI Transformation in progress...');
    try {
      const result = await transformImage(image, selectedStyle.prompt, "image/png", selectedStyle.id);
      setTransformedImage(result);
      // Auto-save to history
      handleSave(true);
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#6366F1', '#8B5CF6', '#D946EF']
      });
    } catch (err) {
      setError("AI transformation failed. Please try a different style.");
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  const handleDownload = async () => {
    if (!transformedImage) return;
    
    // Trigger download
    const link = document.createElement('a');
    link.href = transformedImage;
    link.download = `ai-transform-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Auto-save to history
    handleSave(true);
  };

  const handleSave = async (silent = false) => {
    if (!user || !transformedImage || !selectedStyle) return;
    try {
      const res = await fetch('/api/transformations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'image',
          originalUrl: originalImage,
          transformedUrl: transformedImage,
          style: selectedStyle.name,
          styleDescription: selectedStyle.description,
          config: { 
            rotation, 
            styleId: selectedStyle.id,
            prompt: selectedStyle.prompt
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
    setImage(null);
    setOriginalImage(null);
    setTransformedImage(null);
    setSelectedStyle(null);
    setRotation(0);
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
          <div className="p-2 bg-indigo-600 rounded-xl text-white">
            <ImageIcon size={24} />
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Image Studio</h1>
        </motion.div>
        <p className="text-gray-500 text-lg max-w-2xl">
          Edit and transform your photos with state-of-the-art AI. Remove backgrounds, crop, and apply stunning artistic styles.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-10">
        
        {/* Left Panel: Editor */}
        <div className="lg:col-span-8 space-y-6">
          {!image ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              {...getRootProps()}
              className={`aspect-video rounded-[48px] border-4 border-dashed transition-all flex flex-col items-center justify-center p-12 text-center cursor-pointer group ${
                isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-300 hover:bg-gray-50/50'
              }`}
            >
              <input {...getInputProps()} />
              <div className="w-24 h-24 bg-indigo-50 rounded-[32px] flex items-center justify-center text-indigo-600 mb-8 group-hover:scale-110 transition-transform duration-500">
                <Upload size={40} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">Drop your photo here</h2>
              <p className="text-gray-500 max-w-sm text-lg leading-relaxed">
                Drag and drop or click to select a PNG, JPG, or WEBP file.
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
              className="bg-white rounded-[48px] shadow-2xl shadow-indigo-100/50 overflow-hidden border border-gray-100 relative"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => setActiveTab('edit')}
                    className={`px-6 py-2.5 rounded-2xl font-black text-sm transition-all ${activeTab === 'edit' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:bg-gray-100'}`}
                  >
                    Edit Tools
                  </button>
                  <button 
                    onClick={() => setActiveTab('style')}
                    className={`px-6 py-2.5 rounded-2xl font-black text-sm transition-all ${activeTab === 'style' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:bg-gray-100'}`}
                  >
                    AI Styles
                  </button>
                </div>
                <button 
                  onClick={reset} 
                  className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="relative aspect-video bg-gray-900 flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait">
                  {isProcessing && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 bg-gray-900/90 backdrop-blur-xl flex flex-col items-center justify-center text-white p-12 text-center"
                    >
                      <div className="relative mb-8">
                        <Loader2 size={64} className="animate-spin text-indigo-400" />
                        <Sparkles size={24} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white" />
                      </div>
                      <h3 className="text-3xl font-black mb-4 tracking-tight">{processingStatus}</h3>
                      <p className="text-indigo-200 max-w-md text-lg leading-relaxed opacity-80">
                        Our AI is processing your image with pixel-perfect precision.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div 
                  className="transition-transform duration-500 ease-out"
                  style={{ transform: `rotate(${rotation}deg)` }}
                >
                  {isCropping ? (
                    <ReactCrop
                      crop={crop}
                      onChange={c => setCrop(c)}
                      onComplete={c => setCompletedCrop(c)}
                    >
                      <img
                        ref={imgRef}
                        src={transformedImage || image}
                        alt="Editor"
                        className="max-h-[70vh] w-auto object-contain shadow-2xl"
                        referrerPolicy="no-referrer"
                      />
                    </ReactCrop>
                  ) : (
                    <img
                      ref={imgRef}
                      src={transformedImage || image}
                      alt="Editor"
                      className="max-h-[70vh] w-auto object-contain shadow-2xl"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              </div>

              {/* Bottom Controls */}
              <div className="p-10 bg-white">
                <AnimatePresence mode="wait">
                  {activeTab === 'edit' ? (
                    <motion.div 
                      key="edit-controls"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex flex-wrap items-center justify-center gap-4"
                    >
                      {isCropping ? (
                        <div className="flex items-center space-x-4">
                          <button 
                            onClick={handleCropComplete} 
                            className="flex items-center space-x-3 px-8 py-4 rounded-2xl bg-indigo-600 text-white font-black text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all"
                          >
                            <Check size={24} />
                            <span>Apply Crop</span>
                          </button>
                          <button 
                            onClick={() => setIsCropping(false)} 
                            className="flex items-center space-x-3 px-8 py-4 rounded-2xl border-2 border-gray-100 text-gray-600 font-black text-lg hover:bg-gray-50 transition-all"
                          >
                            <X size={24} />
                            <span>Cancel</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <button onClick={() => setIsCropping(true)} className="flex flex-col items-center space-y-2 p-4 rounded-3xl border-2 border-gray-50 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group">
                            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-indigo-600 group-hover:bg-white transition-all">
                              <Scissors size={24} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Crop</span>
                          </button>
                          <button onClick={() => handleRotate('ccw')} className="flex flex-col items-center space-y-2 p-4 rounded-3xl border-2 border-gray-50 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group">
                            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-indigo-600 group-hover:bg-white transition-all">
                              <RotateCcw size={24} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Rotate L</span>
                          </button>
                          <button onClick={() => handleRotate('cw')} className="flex flex-col items-center space-y-2 p-4 rounded-3xl border-2 border-gray-50 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group">
                            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-indigo-600 group-hover:bg-white transition-all">
                              <RotateCw size={24} />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Rotate R</span>
                          </button>
                          <div className="w-px h-12 bg-gray-100 mx-2" />
                          <button 
                            onClick={handleRemoveBg} 
                            className="flex items-center space-x-4 px-8 py-5 rounded-[24px] bg-emerald-600 text-white font-black text-lg hover:bg-emerald-700 shadow-xl shadow-emerald-100 transition-all"
                          >
                            <Wand2 size={24} />
                            <span>Remove Background</span>
                          </button>
                        </>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="style-controls"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="w-full flex flex-col items-center"
                    >
                      {!selectedStyle ? (
                        <div className="flex flex-col items-center space-y-4">
                          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                            <ArrowRight size={32} />
                          </div>
                          <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Select a style from the sidebar</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center space-y-8 w-full">
                          <div className="flex items-center space-x-4 px-6 py-3 rounded-2xl bg-indigo-50 text-indigo-600 border-2 border-indigo-100">
                            <Sparkles size={20} />
                            <span className="font-black text-lg">{selectedStyle.name}</span>
                          </div>
                          <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleToonify}
                            className="group relative px-12 py-5 bg-gray-900 text-white rounded-[24px] font-black text-xl hover:bg-indigo-600 transition-all shadow-2xl shadow-indigo-200 flex items-center space-x-4 overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative flex items-center space-x-4">
                              <Sparkles size={28} className="group-hover:rotate-12 transition-transform" />
                              <span>AI Transform</span>
                            </div>
                          </motion.button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {transformedImage && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6"
            >
              <button 
                onClick={handleDownload}
                className="w-full sm:w-auto px-10 py-5 bg-gray-900 text-white border-2 border-gray-900 rounded-[24px] font-black text-lg hover:bg-indigo-600 hover:border-indigo-600 shadow-xl shadow-indigo-100 flex items-center justify-center space-x-3 transition-all"
              >
                <Download size={24} />
                <span>Download & Save</span>
              </button>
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
              <div>
                <h4 className="font-black text-xl mb-2 tracking-tight">Processing Error</h4>
                <p className="text-red-500/80 leading-relaxed font-medium">{error}</p>
                <button 
                  onClick={() => setError(null)}
                  className="mt-4 text-sm font-bold uppercase tracking-widest hover:underline"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Panel: Styles Selection */}
        <div className="lg:col-span-4">
          <div className="sticky top-24">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Choose Style</h2>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-widest">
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
                  onClick={() => {
                    setSelectedStyle(style);
                    setActiveTab('style');
                  }}
                  className={`w-full text-left p-5 rounded-[32px] border-2 transition-all flex items-center space-x-5 group relative overflow-hidden ${
                    selectedStyle?.id === style.id 
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-xl shadow-indigo-100' 
                      : 'border-gray-100 bg-white hover:border-indigo-200 hover:shadow-lg'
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
                    <h3 className={`font-black tracking-tight mb-1 ${selectedStyle?.id === style.id ? 'text-indigo-600' : 'text-gray-900'}`}>
                      {style.name}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2 leading-snug font-medium">
                      {style.description}
                    </p>
                  </div>
                  {selectedStyle?.id === style.id && (
                    <motion.div 
                      layoutId="active-check-img"
                      className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg"
                    >
                      <Check size={16} strokeWidth={3} />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            <div className="mt-8 p-6 bg-gray-900 rounded-[32px] text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/40 transition-all" />
              <div className="relative flex items-center space-x-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <History size={24} className="text-indigo-400" />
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
