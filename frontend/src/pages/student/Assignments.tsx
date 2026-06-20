import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import GlassCard from '../../components/ui/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';
import { FileText, Plus, X, Upload, FileCheck, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';

const submitSchema = z.object({
  title: z.string().min(3, 'Assignment title must be at least 3 characters'),
});

type SubmitFields = z.infer<typeof submitSchema>;

const Assignments: React.FC = () => {
  const queryClient = useQueryClient();
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Fetch student submissions history
  const { data: submissions = [], isLoading } = useQuery({
    queryKey: ['student-assignments'],
    queryFn: async () => {
      const response = await api.get('/assignments');
      return response.data || [];
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SubmitFields>({
    resolver: zodResolver(submitSchema),
  });

  // Submit Mutation
  const submitMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await api.post('/assignments', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-assignments'] });
      setShowSubmitModal(false);
      reset();
      setFile(null);
      setFileError(null);
    },
    onError: (err: any) => {
      setApiError(err.message || 'Submission failed.');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setFileError('Assignment document must be a PDF file.');
        setFile(null);
      } else if (selectedFile.size > 10 * 1024 * 1024) {
        setFileError('File size cannot exceed 10MB.');
        setFile(null);
      } else {
        setFileError(null);
        setFile(selectedFile);
      }
    }
  };

  const onSubmit = (data: SubmitFields) => {
    if (!file) {
      setFileError('Please attach your assignment PDF.');
      return;
    }

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('file', file);

    submitMutation.mutate(formData);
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

  return (
    <div className="space-y-6 relative animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Course Assignments</h1>
          <p className="text-slate-400 text-xs mt-1">Submit coursework papers and track evaluator marks.</p>
        </div>
        <button
          onClick={() => setShowSubmitModal(true)}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg border border-indigo-400/20 transition-all self-start sm:self-auto hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          <span>New Submission</span>
        </button>
      </div>

      {/* Submissions List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((num) => (
            <div key={num} className="h-28 bg-white/5 border border-white/5 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : submissions.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {submissions.map((sub: any) => (
            <GlassCard key={sub._id} className="p-5" hoverEffect={false}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-indigo-400">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-slate-100">{sub.title}</h3>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${getStatusBadge(sub.status)}`}>
                        {sub.status}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-1.5">
                      Submitted on {new Date(sub.submittedAt).toLocaleDateString()} at{' '}
                      {new Date(sub.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <a
                      href={sub.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-indigo-400 hover:underline mt-2 inline-flex items-center gap-1"
                    >
                      View Submitted PDF Document
                    </a>
                  </div>
                </div>

                {sub.status === 'graded' && (
                  <div className="sm:text-right bg-white/5 sm:bg-transparent p-4 sm:p-0 rounded-xl border border-white/5 sm:border-transparent flex flex-col items-start sm:items-end justify-center">
                    <span className="text-xs text-slate-400">Grade Awarded</span>
                    <span className="text-2xl font-black text-indigo-400 mt-1">{sub.grade}</span>
                  </div>
                )}
              </div>

              {sub.status === 'graded' && sub.feedback && (
                <div className="mt-4 p-3.5 bg-white/5 rounded-xl border border-white/5 text-xs">
                  <span className="font-semibold text-indigo-300 block mb-1">Evaluator Feedback:</span>
                  <p className="text-slate-400 leading-relaxed">{sub.feedback}</p>
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="text-center py-16" hoverEffect={false}>
          <p className="text-slate-400 text-xs">You haven't submitted any assignment files yet.</p>
        </GlassCard>
      )}

      {/* Submission Modal drawer */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <GlassCard className="max-w-md w-full border border-white/10 relative" hoverEffect={false}>
            <button
              onClick={() => setShowSubmitModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-xl hover:bg-white/5 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-400" />
                Submit Assignment
              </h2>
              <p className="text-slate-400 text-xs mt-1">Upload your coursework paper sheet as a PDF document.</p>
            </div>

            {apiError && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/15 text-rose-300 text-xs flex items-start space-x-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Course Assignment Title</label>
                <input
                  type="text"
                  placeholder="e.g. MSc Advanced Databases - Assignment 1"
                  {...register('title')}
                  className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm ${
                    errors.title ? 'border-rose-500/30' : ''
                  }`}
                />
                {errors.title && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.title.message}</p>}
              </div>

              {/* PDF upload box */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Attachment (PDF format only)</label>
                <div className="relative border border-dashed border-white/10 rounded-xl p-6 text-center hover:border-indigo-500/30 transition-all bg-white/5">
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <FileCheck className="w-8 h-8 text-indigo-400" />
                    <span className="text-xs font-medium text-slate-300">
                      {file ? file.name : 'Select or drag assignment PDF'}
                    </span>
                    <span className="text-[10px] text-slate-500">Maximum limit: 10MB</span>
                  </div>
                </div>
                {fileError && <p className="text-rose-400 text-[10px] mt-1.5 pl-1">{fileError}</p>}
              </div>

              {/* Submit triggers */}
              <div className="flex items-center justify-end space-x-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || submitMutation.isPending}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center space-x-1.5"
                >
                  {(isSubmitting || submitMutation.isPending) ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Upload PDF</span>
                  )}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default Assignments;
