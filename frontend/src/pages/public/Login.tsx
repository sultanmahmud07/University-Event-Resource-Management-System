import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import GlassCard from '../../components/ui/GlassCard';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFields = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Retrieve redirects path if coming from a protected route
  const from = (location.state as any)?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFields) => {
    setSubmitting(true);
    setApiError(null);
    try {
      const user = await login(data);
      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/dashboard/admin');
      } else {
        navigate(from === '/' ? '/dashboard/student' : from);
      }
    } catch (err: any) {
      setApiError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 pt-20">
      <div className="glow-indigo top-10 left-10"></div>
      <div className="glow-purple bottom-10 right-10"></div>

      <div className="max-w-md w-full z-10">
        <GlassCard className="border border-white/10" hoverEffect={false}>
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Welcome Back</h2>
            <p className="text-slate-400 text-xs mt-1.5">Sign in to access events and academic materials.</p>
          </div>

          {apiError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-start space-x-2 text-xs">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              <div className="flex items-center justify-between mb-1.5 pl-1">
                <label className="block text-xs font-semibold text-slate-400">Password</label>
              </div>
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/20 border border-indigo-400/20 transition-all flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:underline font-medium">
              Create one
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  );
};

export default Login;
