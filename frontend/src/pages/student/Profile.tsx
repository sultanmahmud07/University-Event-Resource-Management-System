import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import GlassCard from '../../components/ui/GlassCard';
import { useAuth } from '../../context/AuthContext';
import { useMutation } from '@tanstack/react-query';
import api from '../../api/api';
import { User as UserIcon, Mail, Lock, Camera, CheckCircle2, AlertCircle } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.preprocess((val) => (val === '' ? undefined : val), z.string().min(6, 'Password must be at least 6 characters').optional()),
});

type ProfileFields = z.infer<typeof profileSchema>;

const Profile: React.FC = () => {
  const { user, updateUserContext } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.profileImage || null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFields>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      password: '',
    },
  });

  // Profile update mutation
  const updateMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await api.patch(`/users/${user?._id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: (data: any) => {
      updateUserContext(data);
      setSuccessMsg('Profile settings updated successfully.');
      setAvatar(null);
      // Reset password field input
      setValue('password', '');
    },
    onError: (err: any) => {
      setApiError(err.message || 'Failed to update profile settings.');
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file format.');
        return;
      }
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const onSubmit = (data: ProfileFields) => {
    setSuccessMsg(null);
    setApiError(null);

    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('email', data.email);
    if (data.password) {
      formData.append('password', data.password);
    }
    if (avatar) {
      formData.append('profileImage', avatar);
    }

    updateMutation.mutate(formData);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">My Profile</h1>
        <p className="text-slate-400 text-xs mt-1">Manage personal details, avatar uploads, and passwords.</p>
      </div>

      <GlassCard className="p-6 border border-white/10" hoverEffect={false}>
        {successMsg && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/15 text-emerald-300 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {apiError && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/15 text-rose-300 text-xs flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Avatar Edit Profile */}
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
              <img
                src={avatarPreview || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                alt="Avatar"
                className="w-24 h-24 rounded-full border-2 border-indigo-500/30 object-cover group-hover:opacity-85 transition-opacity bg-slate-900"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                accept="image/*"
                className="hidden"
              />
            </div>
            <span className="text-xs text-slate-400">Click avatar image to change profile banner</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="John Doe"
                  {...register('name')}
                  className={`w-full pl-11 pr-4 py-2.5 rounded-xl glass-input text-sm ${
                    errors.name ? 'border-rose-500/30' : ''
                  }`}
                />
              </div>
              {errors.name && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  placeholder="name@university.edu"
                  {...register('email')}
                  className={`w-full pl-11 pr-4 py-2.5 rounded-xl glass-input text-sm ${
                    errors.email ? 'border-rose-500/30' : ''
                  }`}
                />
              </div>
              {errors.email && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.email.message}</p>}
            </div>
          </div>

          {/* Change Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">
              Change Password (Leave blank to keep current password)
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className={`w-full pl-11 pr-4 py-2.5 rounded-xl glass-input text-sm ${
                  errors.password ? 'border-rose-500/30' : ''
                }`}
              />
            </div>
            {errors.password && <p className="text-rose-400 text-[10px] mt-1 pl-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || updateMutation.isPending}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg border border-indigo-400/20 transition-all flex items-center justify-center space-x-2"
          >
            {isSubmitting || updateMutation.isPending ? (
              <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
            ) : (
              <span>Save Profile Settings</span>
            )}
          </button>
        </form>
      </GlassCard>
    </div>
  );
};

export default Profile;
