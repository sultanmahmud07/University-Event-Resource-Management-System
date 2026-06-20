import React from 'react';
import { useAuth } from '../../context/AuthContext';
import GlassCard from '../../components/ui/GlassCard';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/api';
import { Users, Calendar, BookOpen, FileText, AlertCircle, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminOverview: React.FC = () => {
  const { user } = useAuth();

  // Fetch Users
  const { data: users = [] } = useQuery({
    queryKey: ['admin-users-list'],
    queryFn: async () => {
      const response = await api.get('/users');
      return response.data || [];
    },
  });

  // Fetch Events
  const { data: eventsData } = useQuery({
    queryKey: ['admin-events-list'],
    queryFn: async () => {
      const response = await api.get('/events?limit=100');
      return response.data || {};
    },
  });
  const events = eventsData?.events || [];

  // Fetch Resources
  const { data: resources = [] } = useQuery({
    queryKey: ['admin-resources-list'],
    queryFn: async () => {
      const response = await api.get('/resources');
      return response.data || [];
    },
  });

  // Fetch Assignments
  const { data: assignments = [] } = useQuery({
    queryKey: ['admin-assignments-list'],
    queryFn: async () => {
      const response = await api.get('/assignments');
      return response.data || [];
    },
  });

  const pendingAssignments = assignments.filter((asg: any) => asg.status === 'pending').length;
  const pendingResources = resources.filter((res: any) => res.status === 'pending').length;

  const stats = [
    {
      icon: <Users className="w-5 h-5 text-indigo-400" />,
      label: 'Total Users Enrolled',
      value: users.length,
      color: 'border-indigo-500/20 text-indigo-300',
      path: '/dashboard/admin/users',
    },
    {
      icon: <Calendar className="w-5 h-5 text-purple-400" />,
      label: 'Scheduled Events',
      value: events.length,
      color: 'border-purple-500/20 text-purple-300',
      path: '/dashboard/admin/events',
    },
    {
      icon: <BookOpen className="w-5 h-5 text-amber-400" />,
      label: 'Notes Pending Moderation',
      value: pendingResources,
      color: 'border-amber-500/20 text-amber-300',
      path: '/dashboard/admin/resources',
    },
    {
      icon: <FileText className="w-5 h-5 text-pink-400" />,
      label: 'Assignments Awaiting Grading',
      value: pendingAssignments,
      color: 'border-pink-500/20 text-pink-300',
      path: '/dashboard/admin/assignments',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 flex items-center gap-2">
          <span>Control Panel,</span>
          <span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
            {user?.name}
          </span>
          <span className="text-xl">🛠️</span>
        </h1>
        <p className="text-slate-400 text-xs mt-1">Global administrative overview of database collections.</p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => (
          <Link key={idx} to={stat.path} className="block transition-transform hover:scale-[1.02]">
            <GlassCard hoverEffect={false} className={`border ${stat.color} h-full`}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.label}</span>
                <div className="p-2 bg-white/5 rounded-xl border border-white/5">{stat.icon}</div>
              </div>
              <span className="text-3xl font-extrabold text-white">{stat.value}</span>
            </GlassCard>
          </Link>
        ))}
      </div>

      {/* Quick shortcuts and critical actions alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-200 pl-1">Critical Tasks</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <GlassCard className="p-5 flex flex-col justify-between" hoverEffect={false}>
              <div>
                <span className="text-[10px] font-bold text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 uppercase tracking-wide">
                  Moderation Required
                </span>
                <h3 className="text-base font-bold text-slate-200 mt-3">Moderate Study Resources</h3>
                <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                  There are {pendingResources} new study notes uploaded by students that require review and approval before they are visible in the resource library.
                </p>
              </div>
              <Link
                to="/dashboard/admin/resources"
                className="mt-5 w-fit text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
              >
                <span>Moderate Library</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </GlassCard>

            <GlassCard className="p-5 flex flex-col justify-between" hoverEffect={false}>
              <div>
                <span className="text-[10px] font-bold text-pink-400 px-2 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/20 uppercase tracking-wide">
                  Grading Required
                </span>
                <h3 className="text-base font-bold text-slate-200 mt-3">Evaluate Course Assignments</h3>
                <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                  There are {pendingAssignments} assignment submissions waiting for grading. Submit scores and write constructive feedback.
                </p>
              </div>
              <Link
                to="/dashboard/admin/assignments"
                className="mt-5 w-fit text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
              >
                <span>Evaluate Papers</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </GlassCard>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-200 pl-1">Admin Guide</h2>
          <GlassCard className="p-5" hoverEffect={false}>
            <div className="flex items-start gap-3">
              <Award className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-slate-200">University Management</h3>
                <p className="text-slate-400 text-[11px] mt-1.5 leading-relaxed">
                  As an administrator, you have full control over site content. When editing events, you can upload new event banners which will automatically sync to image hosting.
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
