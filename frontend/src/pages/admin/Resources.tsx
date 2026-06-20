import React, { useState } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';
import { FileText, Image as ImageIcon, Check, X, Trash2, Search, HelpCircle, Download } from 'lucide-react';

const AdminResources: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Fetch all resources
  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['admin-resources-list', search, statusFilter],
    queryFn: async () => {
      let url = `/resources?search=${search}`;
      if (statusFilter !== 'All') {
        url += `&status=${statusFilter}`;
      }
      const response = await api.get(url);
      return response.data || [];
    },
  });

  // Approve/Reject mutation
  const approveMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'approved' | 'rejected' }) => {
      const response = await api.patch(`/resources/${id}/approve`, { status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resources-list'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to update resource approval status.');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/resources/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resources-list'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to delete resource.');
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25';
      case 'rejected':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/25';
      default:
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/25';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Study Resources Moderation</h1>
        <p className="text-slate-400 text-xs mt-1">Review student uploads, approve notes, and manage the study library.</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Search resources by title or uploader name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl glass-input text-sm"
          />
        </div>
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-3 rounded-xl glass-input text-sm cursor-pointer"
          >
            <option value="All">All Moderation Statuses</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Resources Table list */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((num) => (
            <div key={num} className="h-20 rounded-xl bg-white/5 border border-white/5 animate-pulse"></div>
          ))}
        </div>
      ) : resources.length > 0 ? (
        <div className="space-y-4">
          {resources.map((res: any) => {
            const isApproving =
              approveMutation.isPending &&
              approveMutation.variables?.id === res._id &&
              approveMutation.variables?.status === 'approved';
            const isRejecting =
              approveMutation.isPending &&
              approveMutation.variables?.id === res._id &&
              approveMutation.variables?.status === 'rejected';

            return (
              <GlassCard key={res._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4" hoverEffect={false}>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-indigo-400">
                    {res.category === 'Images' ? <ImageIcon className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-slate-100">{res.title}</h3>
                      <span className="text-[9px] font-bold text-indigo-400 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/25">
                        {res.category}
                      </span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${getStatusBadge(res.status)}`}>
                        {res.status}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed max-w-2xl">{res.description}</p>
                    <div className="flex flex-wrap items-center gap-x-4 mt-2.5 text-[10px] text-slate-500 font-medium">
                      <span>Uploader: {res.uploadedBy?.name || 'Academic staff'}</span>
                      <span>Email: {res.uploadedBy?.email}</span>
                      <span>Date: {new Date(res.createdAt).toLocaleDateString()}</span>
                    </div>
                    <a
                      href={res.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-indigo-400 hover:underline mt-2 inline-flex items-center gap-1 font-medium"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Attachment</span>
                    </a>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-stretch sm:self-auto justify-end">
                  {res.status === 'pending' && (
                    <>
                      <button
                        onClick={() => approveMutation.mutate({ id: res._id, status: 'approved' })}
                        disabled={approveMutation.isPending}
                        className="px-3.5 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => approveMutation.mutate({ id: res._id, status: 'rejected' })}
                        disabled={approveMutation.isPending}
                        className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      if (confirm('Delete this resource from library?')) {
                        deleteMutation.mutate(res._id);
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    className="p-2.5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-white/5 hover:border-rose-500/20 rounded-xl text-xs font-bold transition-all"
                    title="Delete Resource"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <GlassCard className="text-center py-16" hoverEffect={false}>
          <p className="text-slate-400 text-xs">No resources found under this status filter.</p>
        </GlassCard>
      )}
    </div>
  );
};

export default AdminResources;
