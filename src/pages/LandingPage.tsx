import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Sparkles, Video, Image as ImageIcon, Zap, Shield, 
  Clock, ArrowRight, Play, Star, Users, Globe,
  Wand2, Layers, Download, Check
} from 'lucide-react';
import { useAuth } from '../AuthContext';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="bg-white overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-48">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-100 rounded-full blur-[120px] opacity-60 animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-[120px] opacity-60 animate-pulse" style={{ animationDelay: '2s' }} />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-gray-900 text-white text-sm font-bold mb-8 shadow-xl"
            >
              <Zap size={16} className="text-yellow-400" />
              <span className="uppercase tracking-widest text-[10px]">Powered by Gemini AI Studio</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-7xl md:text-9xl font-black text-gray-900 tracking-tighter leading-[0.85] mb-10"
            >
              TOONIFY <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600">EVERYTHING.</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-gray-500 max-w-3xl mx-auto mb-12 leading-relaxed font-medium"
            >
              The world's most advanced AI animation studio. Transform your photos and videos into cinematic masterpieces in seconds.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-6"
            >
              <Link
                to={user ? "/dashboard" : "/signup"}
                className="group relative px-12 py-6 bg-gray-900 text-white rounded-[24px] font-black text-xl hover:bg-purple-600 transition-all shadow-2xl shadow-purple-200 flex items-center space-x-4 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center space-x-4">
                  <span>Get Started Free</span>
                  <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                </div>
              </Link>
              <button className="px-12 py-6 bg-white text-gray-900 border-2 border-gray-100 rounded-[24px] font-black text-xl hover:border-purple-200 hover:bg-purple-50/30 transition-all flex items-center space-x-4">
                <Play size={24} fill="currentColor" />
                <span>Watch Demo</span>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-32 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: <Video size={32} />,
                title: "Flipbook Animation",
                desc: "Convert real-world footage into stunning AI flipbook sequences with unique cartoon styles.",
                color: "bg-purple-600"
              },
              {
                icon: <ImageIcon size={32} />,
                title: "Image Styling",
                desc: "Apply professional artistic styles to any photo. Perfect for avatars, posters, and social media.",
                color: "bg-indigo-600"
              },
              {
                icon: <Wand2 size={32} />,
                title: "Smart Editing",
                desc: "Remove backgrounds, crop with precision, and enhance details automatically with one click.",
                color: "bg-emerald-600"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="p-10 bg-white rounded-[48px] shadow-xl shadow-gray-200/50 border border-gray-100 hover:scale-[1.02] transition-transform"
              >
                <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center text-white mb-8 shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-4 tracking-tight">{feature.title}</h3>
                <p className="text-gray-500 leading-relaxed font-medium">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase Section */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="lg:w-1/2">
              <h2 className="text-5xl md:text-7xl font-black text-gray-900 tracking-tighter leading-none mb-8">
                UNLEASH YOUR <br />
                <span className="text-purple-600 italic">IMAGINATION.</span>
              </h2>
              <p className="text-xl text-gray-500 mb-10 leading-relaxed font-medium">
                Our advanced neural networks understand the context of your media, ensuring that every transformation feels natural yet extraordinary.
              </p>
              <div className="space-y-6">
                {[
                  "Cinematic 3D Renderings",
                  "Classic Hand-Drawn Anime",
                  "Whimsical Claymation Styles",
                  "Vibrant Pop Art Aesthetics"
                ].map((item, i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                      <Check size={14} strokeWidth={4} />
                    </div>
                    <span className="font-bold text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:w-1/2 relative">
              <div className="absolute -inset-4 bg-gradient-to-tr from-purple-500 to-indigo-500 rounded-[60px] blur-2xl opacity-20 animate-pulse" />
              <div className="relative grid grid-cols-2 gap-4">
                <img 
                  src="https://picsum.photos/seed/toon1/600/800" 
                  alt="Showcase 1" 
                  className="rounded-[40px] shadow-2xl hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="space-y-4 mt-12">
                  <img 
                    src="https://picsum.photos/seed/toon2/600/400" 
                    alt="Showcase 2" 
                    className="rounded-[40px] shadow-2xl hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <img 
                    src="https://picsum.photos/seed/toon3/600/400" 
                    alt="Showcase 3" 
                    className="rounded-[40px] shadow-2xl hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            {[
              { label: "Creations", value: "2M+" },
              { label: "Users", value: "500K+" },
              { label: "Styles", value: "20+" },
              { label: "Countries", value: "150+" }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-5xl font-black mb-2 tracking-tighter">{stat.value}</div>
                <div className="text-gray-400 font-bold uppercase tracking-widest text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-purple-600" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none mb-10">
            READY TO <br />
            ANIMATE YOUR WORLD?
          </h2>
          <Link
            to={user ? "/dashboard" : "/signup"}
            className="inline-flex items-center space-x-4 px-12 py-6 bg-white text-purple-600 rounded-[24px] font-black text-2xl hover:bg-gray-50 transition-all shadow-2xl"
          >
            <span>Start Creating Now</span>
            <Sparkles size={28} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-6">
            <Sparkles size={24} className="text-purple-600" />
            <span className="text-xl font-black tracking-tighter">TOONIFY.AI</span>
          </div>
          <p className="text-gray-400 text-sm font-medium">
            © 2026 Toonify AI Studio. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
