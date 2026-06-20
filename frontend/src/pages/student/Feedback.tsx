import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import GlassCard from '../../components/ui/GlassCard';
import { useAuth } from '../../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';
import { Star, MessageSquare, Edit2, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

const feedbackSchema = z.object({
  rating: z.preprocess(
    (val) => parseInt(val as string, 10),
    z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5')
  ),
  message: z.string().min(3, 'Message must be at least 3 characters'),
});

type FeedbackFields = z.infer<typeof feedbackSchema>;

const Feedback: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editingFeedbackId, setEditingFeedbackId] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Fetch all feedbacks (filter to own feedbacks for management)
  const { data: feedbacks = [], isLoading } = useQuery({
    queryKey: ['feedbacks'],
    queryFn: async () => {
      const response = await api.get('/feedbacks');
      return response.data || [];
    },
  });

  const ownFeedbacks = feedbacks.filter(
    (fb: any) => (fb.userId?._id || fb.userId) === user?._id
  );

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFields>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      rating: 5,
      message: '',
    },
  });

  // Submit/Add feedback mutation
  const submitMutation = useMutation({
    mutationFn: async (data: FeedbackFields) => {
      if (editingFeedbackId) {
        // Edit feedback
        const response = await api.patch(`/feedbacks/${editingFeedbackId}`, data);
        return response.data;
      } else {
        // Add feedback
        const response = await api.post('/feedbacks', data);
        return response.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
      reset();
      setEditingFeedbackId(null);
    },
    onError: (err: any) => {
      setApiError(err.message || 'Failed to submit feedback.');
    },
  });

  // Delete feedback mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/feedbacks/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to delete feedback.');
    },
  });

  const handleEditClick = (fb: any) => {
    setEditingFeedbackId(fb._id);
    setValue('rating', fb.rating);
    setValue('message', fb.message);
  };

  const handleCancelEdit = () => {
    setEditingFeedbackId(null);
    reset();
  };

  const onSubmit = (data: FeedbackFields) => {
    setApiError(null);
    submitMutation.mutate(data);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Student Feedback</h1>
        <p className="text-slate-400 text-xs mt-1">Submit feedback to improve resource and event management.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feedback Submission form */}
        <div className="lg:col-span-1">
          <GlassCard className="p-5 sticky top-28 border border-white/10" hoverEffect={false}>
            <h2 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              <span>{editingFeedbackId ? 'Update Feedback' : 'Write Feedback'}</span>
            </h2>

            {apiError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/15 text-rose-300 text-xs flex items-start space-x-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Rating Star selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Satisfaction Rating</label>
                <select
                  {...register('rating')}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm cursor-pointer"
                >
                  <option value="5">⭐⭐⭐⭐⭐ (5 - Excellent)</option>
                  <option value="4">⭐⭐⭐⭐ (4 - Very Good)</option>
                  <option value="3">⭐⭐⭐ (3 - Satisfactory)</option>
                  <option value="2">⭐⭐ (2 - Needs Improvement)</option>
                  <option value="1">⭐ (1 - Unsatisfactory)</option>
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Message Description</label>
                <textarea
                  placeholder="Tell us about your experience..."
                  rows={4}
                  {...register('message')}
                  className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm resize-none ${
                    errors.message ? 'border-rose-500/30' : ''
                  }`}
                />
                {errors.message && (
                  <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.message.message}</p>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                {editingFeedbackId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl text-xs font-semibold transition-all border border-white/5"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting || submitMutation.isPending}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg border border-indigo-400/20 transition-all flex items-center justify-center space-x-1.5"
                >
                  {isSubmitting || submitMutation.isPending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>{editingFeedbackId ? 'Save Changes' : 'Submit Review'}</span>
                  )}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>

        {/* Previous Feedback Submissions */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-200 pl-1">My Feedback History</h2>

          {isLoading ? (
            <div className="space-y-4">
              <div className="h-24 rounded-2xl bg-white/5 border border-white/5 animate-pulse"></div>
            </div>
          ) : ownFeedbacks.length > 0 ? (
            <div className="space-y-4">
              {ownFeedbacks.map((fb: any) => (
                <GlassCard key={fb._id} className="p-4" hoverEffect={false}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      {/* Rating stars */}
                      <div className="flex items-center space-x-1 text-amber-400">
                        {Array.from({ length: fb.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="text-slate-300 text-xs mt-2.5 leading-relaxed">{fb.message}</p>
                      <span className="text-[10px] text-slate-500 block mt-2">
                        Submitted on {new Date(fb.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <button
                        onClick={() => handleEditClick(fb)}
                        className="p-2 rounded-xl text-slate-400 hover:text-indigo-400 hover:bg-white/5 border border-transparent hover:border-white/5 transition-all"
                        title="Edit Feedback"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this feedback submission?')) {
                            deleteMutation.mutate(fb._id);
                          }
                        }}
                        disabled={deleteMutation.isPending}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/10 transition-all"
                        title="Delete Feedback"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="text-center py-12" hoverEffect={false}>
              <p className="text-slate-400 text-xs">You haven't submitted any feedback records yet.</p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default Feedback;
