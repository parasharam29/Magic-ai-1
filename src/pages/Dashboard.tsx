import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Transformation } from '../types';
import { Image as ImageIcon, Video, History, Sparkles, ArrowRight, Clock, Zap } from 'lucide-react';
import { motion } from 'motion/react';

export const Dashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [recentTransformations, setRecentTransformations] = useState<Transformation[]>([]);
  const [stats, setStats] = useState({ images: 0, videos: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const res = await fetch('/api/transformations');
        const data = await res.json();
        if (Array.isArray(data)) {
          setRecentTransformations(data.slice(0, 4));
          setStats({
            images: data.filter((t: any) => t.type === 'image').length,
            videos: data.filter((t: any) => t.type === 'video').length
          });
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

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
      <header className="mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {profile?.displayName?.split(' ')[0] || 'Creator'}!
          </h1>
          <div className="flex items-center space-x-2 text-emerald-600 font-medium">
            <Zap size={16} />
            <span>Local AI Engine Active • Unlimited & Free</span>
          </div>
        </motion.div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-6">
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
            <ImageIcon size={32} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Images Toonified</p>
            <p className="text-3xl font-bold text-gray-900">{stats.images}</p>
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-6">
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
            <Video size={32} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Videos Toonified</p>
            <p className="text-3xl font-bold text-gray-900">{stats.videos}</p>
          </div>
        </div>
        <div className="bg-emerald-600 p-8 rounded-3xl shadow-xl shadow-emerald-100 flex items-center space-x-6 text-white">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <Sparkles size={32} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white/70 uppercase tracking-wider">Total Magic</p>
            <p className="text-3xl font-bold">{stats.images + stats.videos}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Quick Actions */}
        <div className="lg:col-span-1 space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <Link
            to="/image-tool"
            className="block p-6 bg-white rounded-3xl border border-gray-100 hover:border-indigo-600 hover:shadow-lg transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                <ImageIcon size={24} />
              </div>
              <ArrowRight size={20} className="text-gray-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Toonify Image</h3>
            <p className="text-gray-500 text-sm mt-1">Transform photos with AI styles and professional editing tools.</p>
          </Link>

          <Link
            to="/video-tool"
            className="block p-6 bg-white rounded-3xl border border-gray-100 hover:border-purple-600 hover:shadow-lg transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                <Video size={24} />
              </div>
              <ArrowRight size={20} className="text-gray-300 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Toonify Video</h3>
            <p className="text-gray-500 text-sm mt-1">Convert real-world videos into stunning AI animations.</p>
          </Link>
        </div>

        {/* Recent History */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Recent Transformations</h2>
            <Link to="/history" className="text-indigo-600 font-bold text-sm hover:underline flex items-center space-x-1">
              <span>View All</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-3xl" />
              ))}
            </div>
          ) : recentTransformations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {recentTransformations.map((t) => (
                <motion.div
                  key={t.id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm"
                >
                  <div className="aspect-video relative overflow-hidden bg-gray-100">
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
                        onMouseOver={(e) => e.currentTarget.play()}
                        onMouseOut={(e) => e.currentTarget.pause()}
                      />
                    )}
                    <div className="absolute top-3 left-3 px-3 py-1 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider rounded-full">
                      {t.style}
                    </div>
                  </div>
                  <div className="p-5">
                    {t.styleDescription && (
                      <p className="text-xs text-gray-500 line-clamp-1 mb-3 font-medium italic">
                        "{t.styleDescription}"
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-gray-500 text-[10px] font-bold uppercase tracking-widest">
                        <Clock size={12} />
                        <span>{formatDate(t.createdAt)}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-indigo-600">
                        {t.type === 'image' ? <ImageIcon size={12} /> : <Video size={12} />}
                        <span className="text-[10px] font-bold uppercase tracking-widest">{t.type}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border-2 border-dashed border-gray-200 p-12 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                <History size={32} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">No history yet</h3>
              <p className="text-gray-500 mb-6">Start your first transformation to see it here!</p>
              <Link
                to="/image-tool"
                className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all"
              >
                <Sparkles size={18} />
                <span>Create Something</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
