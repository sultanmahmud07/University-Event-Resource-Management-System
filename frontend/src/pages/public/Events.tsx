import React, { useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '../../components/ui/GlassCard';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar as CalendarIcon, Users, Check, AlertCircle, ArrowLeftRight } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';

const Events: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [sortBy, setSortBy] = useState('asc');

  // React Query fetch events
  const { data: eventsData, isLoading, error } = useQuery({
    queryKey: ['events', search, locationFilter, sortBy],
    queryFn: async () => {
      const response = await api.get(
        `/events?search=${search}&location=${locationFilter}&sort=${sortBy}&limit=100`
      );
      return response.data;
    },
  });

  // Toggle event registration mutation
  const toggleRegistrationMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const response = await api.post(`/events/${eventId}/register`, {});
      return response.data;
    },
    onSuccess: () => {
      // Invalidate events queries to trigger live reload of list states
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['events-preview'] });
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to toggle registration.');
    },
  });

  const handleRegisterClick = (eventId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    toggleRegistrationMutation.mutate(eventId);
  };

  const isUserRegistered = (event: any) => {
    if (!user) return false;
    return event.registeredStudents.some(
      (student: any) => (student._id || student) === user._id
    );
  };

  return (
    <div className="relative min-h-screen pt-32 pb-20 px-6 flex flex-col items-center">
      {/* Glow elements */}
      <div className="glow-indigo top-40 left-10"></div>
      <div className="glow-purple bottom-10 right-10"></div>

      <div className="max-w-6xl w-full z-10">
        {/* Title */}
        <div className="mb-12">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
            University Events
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            Explore workshops, hackathons, seminars, and networking gatherings.
          </p>
        </div>

        {/* Filters and Searches */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search by event title or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl glass-input text-sm"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Filter by location..."
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl glass-input text-sm"
            />
          </div>
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-3 rounded-xl glass-input text-sm cursor-pointer"
            >
              <option value="asc">Date: Upcoming first</option>
              <option value="desc">Date: Furthest first</option>
            </select>
          </div>
        </div>

        {/* Catalog */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((num) => (
              <div
                key={num}
                className="h-80 rounded-2xl bg-white/5 border border-white/5 animate-pulse"
              ></div>
            ))}
          </div>
        ) : error ? (
          <GlassCard className="text-center py-12 flex flex-col items-center justify-center">
            <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
            <h3 className="text-lg font-bold text-slate-100 mb-1">Failed to fetch events</h3>
            <p className="text-slate-400 text-xs">{(error as any).message}</p>
          </GlassCard>
        ) : eventsData?.events?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {eventsData.events.map((event: any, idx: number) => {
              const registered = isUserRegistered(event);
              const isMutating =
                toggleRegistrationMutation.isPending &&
                toggleRegistrationMutation.variables === event._id;

              return (
                <GlassCard key={event._id} className="flex flex-col h-full" delay={0.05 * idx}>
                  {event.image && (
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-44 object-cover rounded-xl border border-white/10 mb-4 bg-slate-900"
                    />
                  )}
                  <div className="flex-grow">
                    <span className="text-[10px] font-bold text-indigo-400 tracking-wider uppercase flex items-center gap-1.5">
                      <CalendarIcon className="w-3.5 h-3.5 text-indigo-400" />
                      {new Date(event.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <h3 className="text-lg font-bold text-slate-100 mt-2 mb-2 line-clamp-2">
                      {event.title}
                    </h3>
                    <p className="text-slate-400 text-xs line-clamp-4 leading-relaxed mb-6">
                      {event.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex flex-col space-y-4">
                    <div className="flex items-center justify-between text-slate-500 text-xs">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span className="line-clamp-1">{event.location}</span>
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-semibold">
                        <Users className="w-3.5 h-3.5" />
                        <span>{event.registeredStudents?.length || 0} enrolled</span>
                      </span>
                    </div>

                    <button
                      onClick={() => handleRegisterClick(event._id)}
                      disabled={isMutating}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold border transition-all duration-300 flex items-center justify-center space-x-1.5 ${
                        registered
                          ? 'bg-rose-500/10 text-rose-300 border-rose-500/20 hover:bg-rose-500/20'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400/20 hover:shadow-lg hover:shadow-indigo-500/10'
                      } disabled:opacity-50`}
                    >
                      {isMutating ? (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-transparent animate-spin"></div>
                      ) : registered ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Leave Event</span>
                        </>
                      ) : (
                        <span>Register Now</span>
                      )}
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        ) : (
          <GlassCard className="text-center py-16" hoverEffect={false}>
            <p className="text-slate-400">No events found matching your criteria.</p>
          </GlassCard>
        )}
      </div>
    </div>
  );
};

export default Events;
