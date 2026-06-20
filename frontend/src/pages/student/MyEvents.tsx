import React from 'react';
import { useAuth } from '../../context/AuthContext';
import GlassCard from '../../components/ui/GlassCard';
import { Calendar as CalendarIcon, MapPin, Award, Trash2, ShieldAlert } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';

const MyEvents: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch events
  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['student-events'],
    queryFn: async () => {
      const response = await api.get('/events');
      return response.data?.events || [];
    },
  });

  // Filter registered events
  const registeredEvents = eventsData?.filter((event: any) =>
    event.registeredStudents?.some((student: any) => (student._id || student) === user?._id)
  ) || [];

  // Withdraw mutation
  const withdrawMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const response = await api.post(`/events/${eventId}/register`, {});
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-events'] });
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to withdraw from event.');
    },
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">My Registered Events</h1>
        <p className="text-slate-400 text-xs mt-1">Review schedules and manage your upcoming event enrolments.</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white/5 border border-white/5 animate-pulse"></div>
          ))}
        </div>
      ) : registeredEvents.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {registeredEvents.map((event: any) => {
            const isWithdrawing = withdrawMutation.isPending && withdrawMutation.variables === event._id;

            return (
              <GlassCard key={event._id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" hoverEffect={false}>
                <div className="flex items-start gap-4">
                  {event.image ? (
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-16 h-16 object-cover rounded-xl border border-white/10 hidden sm:block bg-slate-900"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/5 hidden sm:flex items-center justify-center text-indigo-400">
                      <CalendarIcon className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-base font-bold text-slate-100">{event.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-slate-400 text-xs">
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="w-3.5 h-3.5 text-indigo-400" />
                        <span>
                          {new Date(event.date).toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span>{event.location}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-purple-400" />
                        <span className="italic">Organizer: {event.organizer}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => withdrawMutation.mutate(event._id)}
                  disabled={isWithdrawing}
                  className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/15 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 self-stretch sm:self-auto disabled:opacity-50"
                >
                  {isWithdrawing ? (
                    <div className="w-4 h-4 border-2 border-rose-300 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Withdraw</span>
                    </>
                  )}
                </button>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <GlassCard className="text-center py-16 flex flex-col items-center justify-center border border-dashed border-white/10" hoverEffect={false}>
          <ShieldAlert className="w-10 h-10 text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-300 mb-1">No enrolled events</h3>
          <p className="text-slate-500 text-xs max-w-sm mb-4">
            You haven't registered for any upcoming seminars or activities.
          </p>
        </GlassCard>
      )}
    </div>
  );
};

export default MyEvents;
