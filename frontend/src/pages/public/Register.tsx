import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import GlassCard from '../../components/ui/GlassCard';
import { User as UserIcon, Mail, Lock, UserPlus, AlertCircle, ShieldAlert } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'admin']),
});

type RegisterFields = z.infer<typeof registerSchema>;

const Register: React.FC = () => {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFields>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'student',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: RegisterFields) => {
    setSubmitting(true);
    setApiError(null);
    try {
      const user = await authRegister(data);
      if (user.role === 'admin') {
        navigate('/dashboard/admin');
      } else {
        navigate('/dashboard/student');
      }
    } catch (err: any) {
      setApiError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 pt-28 pb-10">
      <div className="glow-indigo top-10 left-10"></div>
      <div className="glow-purple bottom-10 right-10"></div>

      <div className="max-w-md w-full z-10">
        <GlassCard className="border border-white/10" hoverEffect={false}>
          <div className="text-center mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Create Account</h2>
            <p className="text-slate-400 text-xs mt-1.5">Join your university peers and managers.</p>
          </div>

          {apiError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-start space-x-2 text-xs">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Role Switch Toggle */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2 pl-1">Join Campus Connect as a:</label>
              <div className="grid grid-cols-2 gap-2 bg-white/5 p-1 rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => setValue('role', 'student')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    selectedRole === 'student'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setValue('role', 'admin')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    selectedRole === 'admin'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Administrator
                </button>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="John Doe"
                  {...register('name')}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm ${
                    errors.name ? 'border-rose-500/40 focus:border-rose-500/60' : ''
                  }`}
                />
              </div>
              {errors.name && (
                <p className="text-rose-400 text-[10px] mt-1.5 pl-1">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  placeholder="name@university.edu"
                  {...register('email')}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm ${
                    errors.email ? 'border-rose-500/40 focus:border-rose-500/60' : ''
                  }`}
                />
              </div>
              {errors.email && (
                <p className="text-rose-400 text-[10px] mt-1.5 pl-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 pl-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm ${
                    errors.password ? 'border-rose-500/40 focus:border-rose-500/60' : ''
                  }`}
                />
              </div>
              {errors.password && (
                <p className="text-rose-400 text-[10px] mt-1.5 pl-1">{errors.password.message}</p>
              )}
            </div>

            {selectedRole === 'admin' && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[10px] leading-relaxed text-amber-300 flex items-start space-x-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
                <span>
                  <strong>Admin Account Notice:</strong> Registering as an Administrator grants full CRUD permissions on university events, study notes moderation, and submissions grading.
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/20 border border-indigo-400/20 transition-all flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:underline font-medium">
              Sign In
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  );
};

export default Register;
