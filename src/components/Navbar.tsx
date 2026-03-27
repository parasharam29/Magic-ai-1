import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, History, Image as ImageIcon, Video, LayoutDashboard, Sparkles } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Navbar: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Sparkles size={24} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              Toonify AI
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            {user ? (
              <>
                <Link to="/dashboard" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors flex items-center space-x-1">
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
                <Link to="/image-tool" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors flex items-center space-x-1">
                  <ImageIcon size={18} />
                  <span>Image Tool</span>
                </Link>
                <Link to="/video-tool" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors flex items-center space-x-1">
                  <Video size={18} />
                  <span>Video Tool</span>
                </Link>
                <Link to="/history" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors flex items-center space-x-1">
                  <History size={18} />
                  <span>History</span>
                </Link>
                <div className="h-6 w-px bg-gray-200" />
                <Link to="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                    {profile?.displayName?.[0] || user.email?.[0]?.toUpperCase()}
                  </div>
                  <span className="font-medium">{profile?.displayName || 'Profile'}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-indigo-600 text-white px-5 py-2 rounded-full font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button could go here */}
        </div>
      </div>
    </nav>
  );
};
