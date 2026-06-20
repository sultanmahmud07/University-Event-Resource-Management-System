import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import GlassCard from '../../components/ui/GlassCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/api';
import { Plus, Edit2, Trash2, Calendar as CalendarIcon, MapPin, X, Upload, FileCheck, CheckCircle2, AlertCircle } from 'lucide-react';

const eventSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  location: z.string().min(2, 'Location is required'),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid date format'),
  organizer: z.string().min(2, 'Organizer name is required'),
});

type EventFields = z.infer<typeof eventSchema>;

const AdminEvents: React.FC = () => {
  const queryClient = useQueryClient();
  const [showEditor, setShowEditor] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Fetch Events
  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['admin-events-list'],
    queryFn: async () => {
      const response = await api.get('/events?limit=100');
      return response.data || {};
    },
  });
  const events = eventsData?.events || [];

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EventFields>({
    resolver: zodResolver(eventSchema),
  });

  // Create or Update Event mutation
  const saveMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (editingEvent) {
        const response = await api.patch(`/events/${editingEvent._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
      } else {
        const response = await api.post('/events', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-events-list'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['events-preview'] });
      handleCloseEditor();
    },
    onError: (err: any) => {
      setApiError(err.message || 'Failed to save event details.');
    },
  });

  // Delete Event mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/events/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-events-list'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['events-preview'] });
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to delete event.');
    },
  });

  const handleEditClick = (eventItem: any) => {
    setEditingEvent(eventItem);
    setValue('title', eventItem.title);
    setValue('description', eventItem.description);
    setValue('location', eventItem.location);
    setValue('organizer', eventItem.organizer);
    
    // Format date string to match input field (YYYY-MM-DD)
    const formattedDate = new Date(eventItem.date).toISOString().split('T')[0];
    setValue('date', formattedDate);
    
    setBannerPreview(eventItem.image || null);
    setShowEditor(true);
  };

  const handleCreateClick = () => {
    setEditingEvent(null);
    reset({
      title: '',
      description: '',
      location: '',
      organizer: '',
      date: '',
    });
    setBanner(null);
    setBannerPreview(null);
    setShowEditor(true);
  };

  const handleCloseEditor = () => {
    setShowEditor(false);
    setEditingEvent(null);
    setBanner(null);
    setBannerPreview(null);
    setApiError(null);
    reset();
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        alert('Please select an image banner format.');
        return;
      }
      setBanner(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = (data: EventFields) => {
    setApiError(null);
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('location', data.location);
    formData.append('organizer', data.organizer);
    formData.append('date', new Date(data.date).toISOString());
    
    if (banner) {
      formData.append('image', banner);
    }

    saveMutation.mutate(formData);
  };

  return (
    <div className="space-y-6 relative animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Manage Events</h1>
          <p className="text-slate-400 text-xs mt-1">Create, edit, or delete scheduled university events.</p>
        </div>
        <button
          onClick={handleCreateClick}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg border border-indigo-400/20 transition-all self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Create Event</span>
        </button>
      </div>

      {/* Events Table List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-white/5 border border-white/5 animate-pulse"></div>
          ))}
        </div>
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {events.map((eventItem: any) => (
            <GlassCard key={eventItem._id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" hoverEffect={false}>
              <div className="flex items-start gap-4">
                {eventItem.image ? (
                  <img
                    src={eventItem.image}
                    alt={eventItem.title}
                    className="w-16 h-16 object-cover rounded-xl border border-white/10 hidden sm:block bg-slate-900"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/5 hidden sm:flex items-center justify-center text-indigo-400">
                    <CalendarIcon className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-bold text-slate-100">{eventItem.title}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-slate-400 text-xs">
                    <span className="flex items-center gap-1">
                      <CalendarIcon className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{new Date(eventItem.date).toLocaleDateString()}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      <span>{eventItem.location}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      Organized by: {eventItem.organizer}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 self-stretch sm:self-auto justify-end">
                <button
                  onClick={() => handleEditClick(eventItem)}
                  className="px-3.5 py-2 hover:bg-white/5 text-slate-300 hover:text-indigo-400 border border-white/5 hover:border-indigo-500/20 rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this event? All student registrations will be wiped.')) {
                      deleteMutation.mutate(eventItem._id);
                    }
                  }}
                  disabled={deleteMutation.isPending}
                  className="px-3.5 py-2 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-white/5 hover:border-rose-500/25 rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="text-center py-16" hoverEffect={false}>
          <p className="text-slate-400 text-xs">No events scheduled yet. Click "Create Event" to begin.</p>
        </GlassCard>
      )}

      {/* Event Editor Drawer Modal */}
      {showEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <GlassCard className="max-w-md w-full border border-white/10 relative" hoverEffect={false}>
            <button
              onClick={handleCloseEditor}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-xl hover:bg-white/5 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-indigo-400" />
                <span>{editingEvent ? 'Edit Event Details' : 'Create New Event'}</span>
              </h2>
              <p className="text-slate-400 text-xs mt-1">Configure schedule date, venue, and descriptions.</p>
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
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Event Title</label>
                <input
                  type="text"
                  placeholder="e.g. Annual Programming Hackathon"
                  {...register('title')}
                  className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm ${
                    errors.title ? 'border-rose-500/30' : ''
                  }`}
                />
                {errors.title && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.title.message}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Description</label>
                <textarea
                  placeholder="Details about schedule, registration scopes, eligibility..."
                  rows={3}
                  {...register('description')}
                  className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm resize-none ${
                    errors.description ? 'border-rose-500/30' : ''
                  }`}
                />
                {errors.description && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.description.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Date */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Schedule Date</label>
                  <input
                    type="date"
                    {...register('date')}
                    className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm cursor-pointer ${
                      errors.date ? 'border-rose-500/30' : ''
                    }`}
                  />
                  {errors.date && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.date.message}</p>}
                </div>

                {/* Organizer */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Organizer</label>
                  <input
                    type="text"
                    placeholder="MSc Department"
                    {...register('organizer')}
                    className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm ${
                      errors.organizer ? 'border-rose-500/30' : ''
                    }`}
                  />
                  {errors.organizer && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.organizer.message}</p>}
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Venue Location</label>
                <input
                  type="text"
                  placeholder="e.g. Auditorium Hall B"
                  {...register('location')}
                  className={`w-full px-4 py-2.5 rounded-xl glass-input text-sm ${
                    errors.location ? 'border-rose-500/30' : ''
                  }`}
                />
                {errors.location && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.location.message}</p>}
              </div>

              {/* Banner Image */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Event Banner Image</label>
                {bannerPreview ? (
                  <div className="relative group rounded-xl overflow-hidden h-28 border border-white/10 mb-2">
                    <img src={bannerPreview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setBanner(null);
                        setBannerPreview(null);
                      }}
                      className="absolute right-2 top-2 p-1.5 rounded-xl bg-black/60 hover:bg-black text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="relative border border-dashed border-white/10 rounded-xl p-4 text-center hover:border-indigo-500/30 transition-all bg-white/5">
                    <input
                      type="file"
                      onChange={handleBannerChange}
                      accept="image/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center justify-center space-y-1">
                      <Upload className="w-6 h-6 text-indigo-400" />
                      <span className="text-[11px] font-medium text-slate-300">Click to upload banner</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit triggers */}
              <div className="flex items-center justify-end space-x-2 pt-4">
                <button
                  type="button"
                  onClick={handleCloseEditor}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || saveMutation.isPending}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center space-x-1.5"
                >
                  {(isSubmitting || saveMutation.isPending) ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>Save Event</span>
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

export default AdminEvents;
