import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import GlassCard from '../../components/ui/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';
import { Search, Download, FileText, Image as ImageIcon, Plus, X, Upload, AlertCircle, FileCheck, CheckCircle2 } from 'lucide-react';

const uploadSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  category: z.enum(['PDF Notes', 'Images', 'Syllabus', 'Reference Books', 'Past Papers', 'Other']),
});

type UploadFields = z.infer<typeof uploadSchema>;

const Resources: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const categories = ['All', 'PDF Notes', 'Images', 'Syllabus', 'Reference Books', 'Past Papers', 'Other'];

  // React Query Fetch Resources
  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['resources', search, categoryFilter],
    queryFn: async () => {
      const response = await api.get(`/resources?search=${search}&category=${categoryFilter}`);
      return response.data || [];
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UploadFields>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      category: 'PDF Notes',
    },
  });

  // Upload Mutation
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await api.post('/resources', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      setShowUploadModal(false);
      reset();
      setUploadFile(null);
      setFileError(null);
    },
    onError: (err: any) => {
      setApiError(err.message || 'File upload failed.');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
      
      if (!allowedTypes.includes(file.type)) {
        setFileError('Only PDF notes and images (JPG, PNG, WEBP) are allowed.');
        setUploadFile(null);
      } else if (file.size > 10 * 1024 * 1024) {
        setFileError('File size cannot exceed 10MB.');
        setUploadFile(null);
      } else {
        setFileError(null);
        setUploadFile(file);
      }
    }
  };

  const onSubmit = (data: UploadFields) => {
    if (!uploadFile) {
      setFileError('Please select a file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('file', uploadFile);

    uploadMutation.mutate(formData);
  };

  return (
    <div className="space-y-6 relative animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Study Resources</h1>
          <p className="text-slate-400 text-xs mt-1">Download shared lectures, references, and study guides.</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg border border-indigo-400/20 transition-all self-start sm:self-auto hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Material</span>
        </button>
      </div>

      {/* Filters & Searches */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search resources by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl glass-input text-sm"
          />
        </div>
        <div className="flex overflow-x-auto space-x-2 py-1 scrollbar-none md:col-span-1">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-4 py-3 rounded-xl glass-input text-sm cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources Catalog List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((num) => (
            <div key={num} className="h-24 rounded-2xl bg-white/5 border border-white/5 animate-pulse"></div>
          ))}
        </div>
      ) : resources.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {resources.map((resItem: any) => (
            <GlassCard key={resItem._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4" hoverEffect={false}>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-indigo-400">
                  {resItem.category === 'Images' ? (
                    <ImageIcon className="w-6 h-6" />
                  ) : (
                    <FileText className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-100">{resItem.title}</h3>
                    <span className="text-[9px] font-bold text-indigo-400 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/25">
                      {resItem.category}
                    </span>
                    {resItem.status === 'pending' && (
                      <span className="text-[9px] font-bold text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25">
                        Moderation Pending
                      </span>
                    )}
                  </div>
                  <p className="text-slate-400 text-xs mt-1 leading-relaxed max-w-2xl">{resItem.description}</p>
                  <span className="text-[10px] text-slate-500 block mt-2">
                    Shared by {resItem.uploadedBy?.name || 'Academic staff'} on{' '}
                    {new Date(resItem.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {resItem.status === 'approved' ? (
                <a
                  href={resItem.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-indigo-500/10 transition-all flex items-center justify-center space-x-1.5 self-stretch sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              ) : (
                <span className="text-slate-500 text-xs italic pr-4 self-center">Approval Required</span>
              )}
            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="text-center py-16" hoverEffect={false}>
          <p className="text-slate-400 text-xs">No resources uploaded under this filter category.</p>
        </GlassCard>
      )}

      {/* Upload Modal Drawer */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <GlassCard className="max-w-md w-full border border-white/10 relative" hoverEffect={false}>
            <button
              onClick={() => setShowUploadModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-xl hover:bg-white/5 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-400" />
                Upload Study File
              </h2>
              <p className="text-slate-400 text-xs mt-1">Submit notes or books for student reference review.</p>
            </div>

            {apiError && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/15 text-rose-300 text-xs flex items-start space-x-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Reference Category</label>
                <select
                  {...register('category')}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-sm cursor-pointer"
                >
                  {categories.slice(1).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Material Title</label>
                <input
                  type="text"
                  placeholder="e.g. Chapter 4: Distributed Database Slides"
                  {...register('title')}
                  className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm ${
                    errors.title ? 'border-rose-500/30' : ''
                  }`}
                />
                {errors.title && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.title.message}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Brief Description</label>
                <textarea
                  placeholder="Include context like course details, unit numbers, etc..."
                  rows={3}
                  {...register('description')}
                  className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm resize-none ${
                    errors.description ? 'border-rose-500/30' : ''
                  }`}
                />
                {errors.description && (
                  <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.description.message}</p>
                )}
              </div>

              {/* File Attachment */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Document Attachment</label>
                <div className="relative border border-dashed border-white/10 rounded-xl p-6 text-center hover:border-indigo-500/30 transition-all bg-white/5">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <FileCheck className="w-8 h-8 text-indigo-400" />
                    <span className="text-xs font-medium text-slate-300">
                      {uploadFile ? uploadFile.name : 'Click to select or drag PDF/Image'}
                    </span>
                    <span className="text-[10px] text-slate-500">Max size limit: 10MB</span>
                  </div>
                </div>
                {fileError && <p className="text-rose-400 text-[10px] mt-1.5 pl-1">{fileError}</p>}
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploadMutation.isPending}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center space-x-1.5"
                >
                  {(isSubmitting || uploadMutation.isPending) ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Submit Review</span>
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

export default Resources;
