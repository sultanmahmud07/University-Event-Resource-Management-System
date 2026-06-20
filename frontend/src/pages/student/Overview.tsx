import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import GlassCard from '../../components/ui/GlassCard';
import { Calendar, BookOpen, FileText, MessageSquare, User, ArrowRight, Clock, CheckCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/api';

const StudentOverview: React.FC = () => {
  const { user } = useAuth();

  // Fetch student events list to count registrations
  const { data: eventsData } = useQuery({
    queryKey: ['student-events'],
    queryFn: async () => {
      const response = await api.get('/events');
      return response.data?.events || [];
    },
  });

  // Fetch student assignments submissions
  const { data: assignmentsData } = useQuery({
    queryKey: ['student-assignments'],
    queryFn: async () => {
      const response = await api.get('/assignments');
      return response.data || [];
    },
  });

  // Filter registered events
  const registeredEvents = eventsData?.filter((event: any) =>
    event.registeredStudents?.some((student: any) => (student._id || student) === user?._id)
  ) || [];

  const stats = [
    {
      icon: <Calendar className="w-5 h-5 text-indigo-400" />,
      label: 'My Events Enrolled',
      value: registeredEvents.length,
      color: 'border-indigo-500/20 text-indigo-300',
    },
    {
      icon: <FileText className="w-5 h-5 text-purple-400" />,
      label: 'Assignments Submitted',
      value: assignmentsData?.length || 0,
      color: 'border-purple-500/20 text-purple-300',
    },
    {
      icon: <CheckCircle className="w-5 h-5 text-emerald-400" />,
      label: 'Graded Submissions',
      value: assignmentsData?.filter((item: any) => item.status === 'graded').length || 0,
      color: 'border-emerald-500/20 text-emerald-300',
    },
  ];

  const quickLinks = [
    { label: 'Browse Events Calendar', path: '/events', icon: <Calendar className="w-4 h-4" /> },
    { label: 'Submit Course Assignment', path: '/dashboard/student/assignments', icon: <FileText className="w-4 h-4" /> },
    { label: 'Download Notes & Files', path: '/dashboard/student/resources', icon: <BookOpen className="w-4 h-4" /> },
    { label: 'Write Feedback to Admin', path: '/dashboard/student/feedback', icon: <MessageSquare className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 flex items-center gap-2">
          <span>Welcome,</span>
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            {user?.name}
          </span>
          <span className="text-xl">👋</span>
        </h1>
        <p className="text-slate-400 text-xs mt-1">Here is a quick snapshot of your academic activities.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {stats.map((stat, idx) => (
          <GlassCard key={idx} hoverEffect={true} className={`border ${stat.color}`}>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.label}</span>
              <div className="p-2 bg-white/5 rounded-xl border border-white/5">{stat.icon}</div>
            </div>
            <span className="text-3xl font-extrabold text-white">{stat.value}</span>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Registered Schedules */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-200 pl-1">My Upcoming Events</h2>
          
          {registeredEvents.length > 0 ? (
            <div className="space-y-3">
              {registeredEvents.slice(0, 3).map((event: any) => (
                <GlassCard key={event._id} className="p-4" hoverEffect={true}>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">{event.title}</h3>
                      <div className="flex items-center space-x-4 mt-2 text-slate-500 text-xs">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {new Date(event.date).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </span>
                        <span>{event.location}</span>
                      </div>
                    </div>
                    <Link
                      to="/events"
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 mt-1"
                    >
                      <span>Manage</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="text-center py-10" hoverEffect={false}>
              <p className="text-slate-400 text-xs">You are not registered for any events yet.</p>
              <Link to="/events" className="text-xs font-semibold text-indigo-400 hover:underline mt-2 inline-block">
                Browse Events Calendar
              </Link>
            </GlassCard>
          )}
        </div>

        {/* Quick Links Menu */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-200 pl-1">Quick Actions</h2>
          <GlassCard className="p-4" hoverEffect={false}>
            <div className="flex flex-col space-y-2">
              {quickLinks.map((link, idx) => (
                <Link
                  key={idx}
                  to={link.path}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 text-xs text-slate-300 hover:text-white transition-all group"
                >
                  <span className="flex items-center gap-2">
                    <span className="text-indigo-400">{link.icon}</span>
                    <span>{link.label}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default StudentOverview;
