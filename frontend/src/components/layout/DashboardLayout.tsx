import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, Calendar, BookOpen, FileText, MessageSquare, User, LogOut, Award } from 'lucide-react';

const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const studentLinks = [
    { label: 'Overview', path: '/dashboard/student', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'My Events', path: '/dashboard/student/events', icon: <Calendar className="w-4 h-4" /> },
    { label: 'Study Resources', path: '/dashboard/student/resources', icon: <BookOpen className="w-4 h-4" /> },
    { label: 'Assignments', path: '/dashboard/student/assignments', icon: <FileText className="w-4 h-4" /> },
    { label: 'Feedback', path: '/dashboard/student/feedback', icon: <MessageSquare className="w-4 h-4" /> },
    { label: 'My Profile', path: '/dashboard/student/profile', icon: <User className="w-4 h-4" /> },
  ];

  const adminLinks = [
    { label: 'Overview', path: '/dashboard/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Users Directory', path: '/dashboard/admin/users', icon: <Users className="w-4 h-4" /> },
    { label: 'Events CRUD', path: '/dashboard/admin/events', icon: <Calendar className="w-4 h-4" /> },
    { label: 'Moderate Library', path: '/dashboard/admin/resources', icon: <BookOpen className="w-4 h-4" /> },
    { label: 'Grade Coursework', path: '/dashboard/admin/assignments', icon: <FileText className="w-4 h-4" /> },
    { label: 'Student Feedbacks', path: '/dashboard/admin/feedback', icon: <MessageSquare className="w-4 h-4" /> },
  ];

  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  const activeLinkStyle = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 border ${
      isActive
        ? 'bg-indigo-600/10 text-indigo-300 border-indigo-500/25 shadow-[0_0_15px_rgba(99,102,241,0.06)]'
        : 'text-slate-400 border-transparent hover:text-white hover:bg-white/5'
    }`;

  return (
    <div className="min-h-screen pt-28 pb-10 px-4 max-w-7xl mx-auto flex flex-col md:flex-row gap-6 relative">
      {/* Side Navigation Panel */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <div className="glass-panel border border-white/10 rounded-2xl p-5 sticky top-28 space-y-6">
          {/* User badge */}
          <div className="flex items-center space-x-3 bg-white/5 border border-white/5 p-3.5 rounded-xl">
            <img
              src={user?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
              alt="Avatar"
              className="w-10 h-10 rounded-full border border-indigo-500/30 object-cover bg-slate-900"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-slate-200 truncate">{user?.name}</span>
              <span className="text-[9px] font-bold tracking-wider text-indigo-400 uppercase mt-0.5">
                {user?.role} Account
              </span>
            </div>
          </div>

          <hr className="border-white/10" />

          {/* Links list */}
          <nav className="flex flex-col space-y-1">
            {links.map((link) => (
              <NavLink key={link.path} to={link.path} className={activeLinkStyle} end={link.path.endsWith('/admin') || link.path.endsWith('/student')}>
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>

          <hr className="border-white/10" />

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/10 transition-all text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content Render Area */}
      <main className="flex-grow min-w-0">
        <div className="glass-panel border border-white/10 rounded-2xl p-6 md:p-8 min-h-[500px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
