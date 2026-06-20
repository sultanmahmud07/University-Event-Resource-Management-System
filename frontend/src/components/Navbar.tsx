import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LogOut, LayoutDashboard, User, Calendar, BookOpen, MessageSquare, Award } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Events', path: '/events' },
    { name: 'About', path: '/about' },
  ];

  const getDashboardPath = () => {
    if (!user) return '/';
    return user.role === 'admin' ? '/dashboard/admin' : '/dashboard/student';
  };

  const activeStyle = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'text-indigo-400 bg-white/5 border border-white/10 shadow-[0_0_15px_rgba(99,102,241,0.15)]'
        : 'text-slate-300 hover:text-white hover:bg-white/5'
    }`;

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-7xl z-50 glass-panel rounded-2xl px-6 py-4 flex items-center justify-between border border-white/10 backdrop-blur-md shadow-2xl">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center space-x-2 text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent hover:opacity-90 transition-opacity">
        <Award className="w-6 h-6 text-indigo-400" />
        <span>Campus Connect</span>
      </Link>

      {/* Desktop Links */}
      <div className="hidden md:flex items-center space-x-2">
        {navLinks.map((link) => (
          <NavLink key={link.path} to={link.path} className={activeStyle}>
            {link.name}
          </NavLink>
        ))}
      </div>

      {/* Auth Control (Desktop) */}
      <div className="hidden md:flex items-center space-x-4">
        {user ? (
          <div className="flex items-center space-x-4">
            {/* User details & Role tag */}
            <div className="flex items-center space-x-3 bg-white/5 border border-white/5 rounded-xl pl-3 pr-2 py-1">
              <div className="flex flex-col text-right">
                <span className="text-sm font-medium text-slate-200">{user.name}</span>
                <span className="text-[10px] font-semibold tracking-wider text-indigo-400 uppercase">
                  {user.role}
                </span>
              </div>
              <img
                src={user.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                alt="Profile"
                className="w-8 h-8 rounded-full border border-indigo-500/30 object-cover"
              />
            </div>
            
            <Link
              to={getDashboardPath()}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 transition-all"
              title="Dashboard"
            >
              <LayoutDashboard className="w-5 h-5" />
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/10 transition-all"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg transition-all"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-lg hover:shadow-indigo-500/20 border border-indigo-400/20 transition-all duration-200"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center space-x-2">
        {user && (
          <Link to={getDashboardPath()} className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 transition-all">
            <LayoutDashboard className="w-5 h-5" />
          </Link>
        )}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 transition-all"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="absolute top-20 left-0 w-full glass-panel border border-white/10 rounded-2xl p-6 flex flex-col space-y-4 shadow-2xl md:hidden animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-xl text-base font-medium ${
                    isActive ? 'text-indigo-400 bg-white/5' : 'text-slate-300 hover:bg-white/5'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          <hr className="border-white/10" />

          {user ? (
            <div className="flex flex-col space-y-4">
              <div className="flex items-center space-x-3 px-4 py-2">
                <img
                  src={user.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                  alt="Profile"
                  className="w-10 h-10 rounded-full border border-indigo-500/30 object-cover"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-200">{user.name}</span>
                  <span className="text-xs text-indigo-400 font-medium uppercase">{user.role}</span>
                </div>
              </div>

              <Link
                to={getDashboardPath()}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white"
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard Overview</span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 transition-all text-left"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-2 px-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 rounded-xl text-center text-sm font-medium text-slate-300 hover:text-white border border-white/10 transition-all"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 rounded-xl text-center text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
