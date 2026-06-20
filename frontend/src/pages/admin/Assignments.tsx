import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import GlassCard from '../../components/ui/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';
import { FileText, Award, Check, X, Search, ChevronRight, Eye, ClipboardList, AlertCircle, HelpCircle } from 'lucide-react';

const gradeSchema = z.object({
  grade: z.string().min(1, 'Grade mark is required (e.g. A, B, 85, 90)'),
  feedback: z.string().min(3, 'Constructive feedback must be at least 3 characters'),
  status: z.enum(['graded', 'rejected']),
});

type GradeFields = z.infer<typeof gradeSchema>;

const AdminAssignments: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeSubmission, setActiveSubmission] = useState<any | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Fetch all assignments
  const { data: assignments = [], isLoading } = useQuery({
    queryKey: ['admin-assignments-list'],
    queryFn: async () => {
      const response = await api.get('/assignments');
      return response.data || [];
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GradeFields>({
    resolver: zodResolver(gradeSchema),
    defaultValues: {
      status: 'graded',
      grade: '',
      feedback: '',
    },
  });

  // Grade submission mutation
  const gradeMutation = useMutation({
    mutationFn: async (data: GradeFields) => {
      const response = await api.patch(`/assignments/${activeSubmission._id}/grade`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-assignments-list'] });
      setActiveSubmission(null);
      reset();
    },
    onError: (err: any) => {
      setApiError(err.message || 'Failed to grade submission.');
    },
  });

  const handleGradeClick = (sub: any) => {
    setActiveSubmission(sub);
    setValue('grade', sub.grade || '');
    setValue('feedback', sub.feedback || '');
    setValue('status', sub.status === 'rejected' ? 'rejected' : 'graded');
    setApiError(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'graded':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25';
      case 'rejected':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/25';
      default:
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/25';
    }
  };

  const onSubmit = (data: GradeFields) => {
    setApiError(null);
    gradeMutation.mutate(data);
  };

  return (
    <div className="space-y-6 relative animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Course Assignments Grading</h1>
        <p className="text-slate-400 text-xs mt-1">Review student PDF submissions, input scores, and write feedback.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Submissions List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-200 pl-1">Submissions</h2>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 rounded-xl bg-white/5 border border-white/5 animate-pulse"></div>
              ))}
            </div>
          ) : assignments.length > 0 ? (
            <div className="space-y-3">
              {assignments.map((sub: any) => (
                <GlassCard
                  key={sub._id}
                  className={`p-4 cursor-pointer hover:border-indigo-500/25 transition-all ${
                    activeSubmission?._id === sub._id ? 'border-indigo-500/30 bg-indigo-500/5' : ''
                  }`}
                  onClick={() => handleGradeClick(sub)}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-white/5 border border-white/5 rounded-xl text-indigo-400">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-slate-100">{sub.title}</h3>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${getStatusBadge(sub.status)}`}>
                            {sub.status}
                          </span>
                        </div>
                        <p className="text-slate-500 text-[10px] mt-1.5 font-medium">
                          Student: {sub.studentId?.name || 'MSc Student'} ({sub.studentId?.email})
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="w-5 h-5 text-slate-500" />
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="text-center py-16" hoverEffect={false}>
              <p className="text-slate-400 text-xs">No assignments have been uploaded to the vault yet.</p>
            </GlassCard>
          )}
        </div>

        {/* Grading Panel Detail Drawer */}
        <div className="lg:col-span-1">
          {activeSubmission ? (
            <GlassCard className="p-5 border border-white/10 sticky top-28" hoverEffect={false}>
              <div className="mb-6">
                <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-indigo-400" />
                  <span>Evaluation Panel</span>
                </h2>
                <span className="text-[10px] text-slate-500 block mt-1.5">
                  Sub: {activeSubmission.title}
                </span>
                <a
                  href={activeSubmission.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/20 rounded-xl text-[11px] font-bold transition-all flex items-center justify-center space-x-1 mt-4"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Student Document</span>
                </a>
              </div>

              {apiError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/15 text-rose-300 text-xs flex items-start space-x-1.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{apiError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Status Toggle */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Review Result</label>
                  <select
                    {...register('status')}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-sm cursor-pointer"
                  >
                    <option value="graded">Graded / Approved</option>
                    <option value="rejected">Rejected / Incomplete</option>
                  </select>
                </div>

                {/* Grade mark input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Award Grade Score</label>
                  <input
                    type="text"
                    placeholder="e.g. A, A-, B+, 95/100"
                    {...register('grade')}
                    className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm ${
                      errors.grade ? 'border-rose-500/30' : ''
                    }`}
                  />
                  {errors.grade && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.grade.message}</p>}
                </div>

                {/* Feedback text */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Constructive Feedback</label>
                  <textarea
                    placeholder="Write feedback notes explaining the score mark..."
                    rows={4}
                    {...register('feedback')}
                    className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm resize-none ${
                      errors.feedback ? 'border-rose-500/30' : ''
                    }`}
                  />
                  {errors.feedback && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.feedback.message}</p>}
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveSubmission(null)}
                    className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl text-xs font-semibold transition-all border border-white/5"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || gradeMutation.isPending}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg border border-indigo-400/20 transition-all flex items-center justify-center space-x-1.5"
                  >
                    {isSubmitting || gradeMutation.isPending ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <span>Submit Marks</span>
                    )}
                  </button>
                </div>
              </form>
            </GlassCard>
          ) : (
            <GlassCard className="text-center py-12 border border-dashed border-white/10 flex flex-col items-center justify-center sticky top-28" hoverEffect={false}>
              <HelpCircle className="w-10 h-10 text-slate-600 mb-3" />
              <h3 className="text-sm font-bold text-slate-300 mb-1">No selection made</h3>
              <p className="text-slate-500 text-[11px] max-w-[200px] leading-relaxed">
                Select a submission from the list on the left to grade and review.
              </p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAssignments;
