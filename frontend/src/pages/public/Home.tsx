import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '../../components/ui/GlassCard';
import { Calendar, BookOpen, FileText, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/api';

const Home: React.FC = () => {
  // Fetch a preview of events (limit to 3)
  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['events-preview'],
    queryFn: async () => {
      const response = await api.get('/events?limit=3');
      return response.data;
    },
  });

  const features = [
    {
      icon: <Calendar className="w-8 h-8 text-indigo-400" />,
      title: 'University Events',
      description: 'Discover workshops, guest lectures, and cultural events. Register instantly and track in your schedule.',
    },
    {
      icon: <BookOpen className="w-8 h-8 text-purple-400" />,
      title: 'Study Resources',
      description: 'Access lecture notes, past papers, syllabus materials, and references uploaded by professors and peers.',
    },
    {
      icon: <FileText className="w-8 h-8 text-pink-400" />,
      title: 'Assignments Vault',
      description: 'Submit course papers digitally in PDF, monitor evaluation statuses, and receive grading feedbacks.',
    },
  ];

  return (
    <div className="relative min-h-screen pt-32 pb-20 px-6 flex flex-col items-center">
      {/* Decorative Glow elements */}
      <div className="glow-indigo top-20 left-10"></div>
      <div className="glow-purple top-1/2 right-10"></div>

      {/* Hero Section */}
      <div className="max-w-5xl text-center flex flex-col items-center z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-indigo-300 mb-6 uppercase tracking-wider shadow-inner"
        >
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          <span>Empowering Academic Connection</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent leading-tight mb-6"
        >
          University Events & Academic <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
            Resource Gateway
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg text-slate-400 max-w-2xl leading-relaxed mb-10"
        >
          An integrated MSc-level solution connecting students, academic materials, and university administrators in one modern, glassmorphic space.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20"
        >
          <Link
            to="/events"
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-500/20 border border-indigo-400/20 hover:scale-105 transition-all duration-300"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-white/5 hover:bg-white/10 text-slate-200 font-semibold rounded-2xl border border-white/10 hover:border-white/20 transition-all duration-300"
          >
            Join Campus Connect
          </Link>
        </motion.div>
      </div>

      {/* Feature Grid */}
      <div className="max-w-7xl w-full grid grid-cols-1 md:grid-cols-3 gap-6 px-4 z-10 mb-24">
        {features.map((feat, index) => (
          <GlassCard key={index} className="flex flex-col h-full" delay={0.1 * index}>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 w-fit mb-6">
              {feat.icon}
            </div>
            <h3 className="text-xl font-bold text-slate-100 mb-3">{feat.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed flex-grow">{feat.description}</p>
          </GlassCard>
        ))}
      </div>

      {/* Upcoming Events Preview */}
      <div className="max-w-7xl w-full px-4 z-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Featured Events</h2>
            <p className="text-slate-400 text-sm mt-1">Check out what is happening on campus soon.</p>
          </div>
          <Link to="/events" className="flex items-center space-x-1.5 text-indigo-400 hover:text-indigo-300 font-semibold text-sm transition-colors group">
            <span>View All</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((num) => (
              <div key={num} className="h-60 rounded-2xl bg-white/5 border border-white/5 animate-pulse"></div>
            ))}
          </div>
        ) : eventsData?.events?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {eventsData.events.map((event: any, idx: number) => (
              <GlassCard key={event._id} className="flex flex-col h-full" delay={0.1 * idx}>
                {event.image && (
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-40 object-cover rounded-xl border border-white/10 mb-4"
                  />
                )}
                <div className="flex-grow">
                  <span className="text-[10px] font-bold text-indigo-400 tracking-wider uppercase">
                    {new Date(event.date).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <h3 className="text-lg font-bold text-slate-100 mt-1 mb-2 line-clamp-1">
                    {event.title}
                  </h3>
                  <p className="text-slate-400 text-xs line-clamp-3 mb-4 leading-relaxed">
                    {event.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium line-clamp-1">{event.location}</span>
                  <Link
                    to="/events"
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
                  >
                    <span>Register</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard className="text-center py-10" hoverEffect={false}>
            <p className="text-slate-400">No events currently scheduled. Check back later!</p>
          </GlassCard>
        )}
      </div>
    </div>
  );
};

export default Home;
