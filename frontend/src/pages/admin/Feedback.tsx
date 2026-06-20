import React from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';
import { Star, MessageSquare, Trash2, ShieldAlert } from 'lucide-react';

const AdminFeedback: React.FC = () => {
  const queryClient = useQueryClient();

  // Fetch Feedbacks
  const { data: feedbacks = [], isLoading } = useQuery({
    queryKey: ['admin-feedbacks-list'],
    queryFn: async () => {
      const response = await api.get('/feedbacks');
      return response.data || [];
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/feedbacks/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-feedbacks-list'] });
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to delete feedback review.');
    },
  });

  // Calculate overall statistics
  const totalFeedbacks = feedbacks.length;
  const averageRating =
    totalFeedbacks > 0
      ? (feedbacks.reduce((acc: number, item: any) => acc + item.rating, 0) / totalFeedbacks).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Student Feedbacks Directory</h1>
        <p className="text-slate-400 text-xs mt-1">Audit satisfaction ratings and moderating reviews.</p>
      </div>

      {/* Analytics header cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl">
        <GlassCard hoverEffect={false}>
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Average Satisfaction</span>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-3xl font-black text-white">{averageRating}</span>
            <div className="flex text-amber-400">
              <Star className="w-5 h-5 fill-current" />
            </div>
            <span className="text-xs text-slate-500 font-medium">/ 5.0 stars</span>
          </div>
        </GlassCard>

        <GlassCard hoverEffect={false}>
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Total Submissions</span>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-3xl font-black text-white">{totalFeedbacks}</span>
            <span className="text-xs text-slate-500 font-medium">responses logged</span>
          </div>
        </GlassCard>
      </div>

      {/* Feedbacks browser list */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-white/5 border border-white/5 animate-pulse"></div>
          ))}
        </div>
      ) : feedbacks.length > 0 ? (
        <div className="space-y-4">
          {feedbacks.map((fb: any) => (
            <GlassCard key={fb._id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" hoverEffect={false}>
              <div className="flex items-start gap-4">
                <img
                  src={fb.userId?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}
                  alt="Student Avatar"
                  className="w-10 h-10 rounded-full object-cover border border-white/10 bg-slate-900"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-100">{fb.userId?.name || 'MSc Student'}</h3>
                    <span className="text-[10px] text-slate-500 font-medium">({fb.userId?.email || 'Anonymous'})</span>
                  </div>

                  <div className="flex items-center space-x-1 text-amber-400 mt-1.5">
                    {Array.from({ length: fb.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3 h-3 fill-current" />
                    ))}
                  </div>

                  <p className="text-slate-300 text-xs mt-2.5 leading-relaxed">{fb.message}</p>
                  <span className="text-[9px] text-slate-500 block mt-2">
                    Logged on {new Date(fb.createdAt).toLocaleDateString()} at{' '}
                    {new Date(fb.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (confirm('Permanently delete this feedback review entry?')) {
                    deleteMutation.mutate(fb._id);
                  }
                }}
                disabled={deleteMutation.isPending}
                className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 self-start sm:self-auto disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="text-center py-12" hoverEffect={false}>
          <p className="text-slate-400 text-xs">No feedback reviews have been submitted by students yet.</p>
        </GlassCard>
      )}
    </div>
  );
};

export default AdminFeedback;
