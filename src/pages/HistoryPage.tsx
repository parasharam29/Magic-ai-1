import React, { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { Transformation } from '../types';
import { Image as ImageIcon, Video, Trash2, Download, ExternalLink, Calendar, Search, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const HistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [transformations, setTransformations] = useState<Transformation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchHistory = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/transformations');
      const data = await res.json();
      if (Array.isArray(data)) {
        setTransformations(data);
      }
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this from your history?")) return;
    try {
      const res = await fetch(`/api/transformations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setTransformations(prev => prev.filter(t => t.id !== id));
      }
    } catch (error) {
      console.error("Error deleting transformation:", error);
    }
  };

  const filteredData = transformations.filter(t => {
    const matchesFilter = filter === 'all' || t.type === filter;
    const matchesSearch = t.style.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Recent';
    try {
      return new Date(timestamp).toLocaleDateString();
    } catch (e) {
      return 'Recent';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-3 mb-4"
          >
            <div className="p-2 bg-gray-900 rounded-xl text-white">
              <History size={24} />
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Creative History</h1>
          </motion.div>
          <p className="text-gray-500 text-lg max-w-xl">
            Revisit your artistic journey. All your AI-powered transformations are saved here for easy access and download.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Search by style..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-11 pr-4 py-3 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-64 shadow-sm transition-all"
            />
          </div>
          <div className="flex bg-white border border-gray-100 rounded-2xl p-1.5 shadow-sm">
            {(['all', 'image', 'video'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                  filter === f ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 bg-gray-100 animate-pulse rounded-[32px]" />
          ))}
        </div>
      ) : filteredData.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {filteredData.map((t) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group"
              >
                <div className="aspect-video relative overflow-hidden bg-gray-900 flex group">
                  <div className="absolute inset-0 flex">
                    <div className="w-1/2 h-full relative border-r border-white/10">
                      {t.type === 'image' ? (
                        <img
                          src={t.originalUrl}
                          alt="Original"
                          className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <video
                          src={t.originalUrl}
                          className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity"
                          muted
                        />
                      )}
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/60 text-[8px] text-white font-bold uppercase rounded">Original</div>
                    </div>
                    <div className="w-1/2 h-full relative">
                      {t.type === 'image' ? (
                        <img
                          src={t.transformedUrl}
                          alt="Transformed"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <video
                          src={t.transformedUrl}
                          className="w-full h-full object-cover"
                          muted
                          loop
                          autoPlay
                          playsInline
                        />
                      )}
                      <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-indigo-600/80 text-[8px] text-white font-bold uppercase rounded">Toonified</div>
                    </div>
                  </div>

                  <div className="absolute top-4 left-4 flex gap-2 z-10">
                    <div className="px-3 py-1 bg-black/70 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider rounded-full border border-white/20">
                      {t.style}
                    </div>
                    <div className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider rounded-full flex items-center space-x-1 shadow-lg">
                      {t.type === 'image' ? <ImageIcon size={10} /> : <Video size={10} />}
                      <span>{t.type}</span>
                    </div>
                  </div>
                  
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 z-20">
                    <a 
                      href={t.transformedUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-900 hover:scale-110 transition-transform"
                    >
                      <ExternalLink size={20} />
                    </a>
                    <button 
                      onClick={() => handleDelete(t.id!)}
                      className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2 text-gray-500 text-sm font-bold">
                      <Calendar size={16} className="text-gray-400" />
                      <span>{formatDate(t.createdAt)}</span>
                    </div>
                    <button 
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = t.transformedUrl;
                        link.download = `toonify-${t.id}.png`;
                        link.click();
                      }}
                      className="text-indigo-600 hover:text-indigo-700 font-black text-xs uppercase tracking-widest flex items-center space-x-2 transition-colors"
                    >
                      <Download size={16} />
                      <span>Download</span>
                    </button>
                  </div>
                  <div className="pt-4 border-t border-gray-50 space-y-4">
                    {t.styleDescription && (
                      <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-1.5">Style Detail</p>
                        <p className="text-sm text-gray-600 leading-relaxed line-clamp-2 font-medium">{t.styleDescription}</p>
                      </div>
                    )}
                    
                    <div>
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-1.5">Original Source</p>
                      <a 
                        href={t.originalUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-gray-500 hover:text-indigo-600 truncate block font-medium transition-colors"
                      >
                        {t.originalUrl.substring(0, 40)}...
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-white rounded-[40px] border-2 border-dashed border-gray-200 p-20 text-center">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
            <History size={48} />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">No history found</h3>
          <p className="text-gray-500 max-w-sm mx-auto mb-8">
            You haven't created any transformations that match your current filters.
          </p>
          <button 
            onClick={() => {setFilter('all'); setSearchTerm('');}}
            className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};
