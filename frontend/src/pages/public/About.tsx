import React from 'react';
import { motion } from 'framer-motion';
import GlassCard from '../../components/ui/GlassCard';
import { Shield, Database, Cpu, FileCheck, Layers, Award } from 'lucide-react';

const About: React.FC = () => {
  const details = [
    {
      icon: <Shield className="w-6 h-6 text-indigo-400" />,
      title: 'JWT Authentication & Role-Based Rules',
      desc: 'Secured via standard JSON Web Token exchanges. Role middlewares intercept request scopes at the backend to enforce specific student or administrator dashboard logic.',
    },
    {
      icon: <Layers className="w-6 h-6 text-purple-400" />,
      title: 'Zod Input Schema Verification',
      desc: 'Enforces complete type safety. Requests are validated at the frontend using React Hook Form & Zod, and re-verified at the backend through dedicated validation middleware.',
    },
    {
      icon: <Database className="w-6 h-6 text-pink-400" />,
      title: 'Dual-Upload Storage Service',
      desc: 'Multer uploads process memory buffers. If Cloudinary credentials are not present, files write dynamically to static folders locally for out-of-the-box operation.',
    },
    {
      icon: <Cpu className="w-6 h-6 text-emerald-400" />,
      title: 'Standardized Rest APIs',
      desc: 'The backend communicates exclusively via structured JSON response and error contracts, enabling seamless updates and full decoupled compatibility.',
    },
  ];

  return (
    <div className="relative min-h-screen pt-32 pb-20 px-6 flex flex-col items-center">
      {/* Glow elements */}
      <div className="glow-indigo top-40 right-20"></div>
      <div className="glow-purple bottom-20 left-10"></div>

      <div className="max-w-4xl w-full z-10">
        {/* Title */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-indigo-300 mb-4 uppercase tracking-wider w-fit mx-auto"
          >
            <Award className="w-3.5 h-3.5 text-indigo-400" />
            <span>MSc Defense Reference Guide</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent mb-4"
          >
            About Campus Connect
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-slate-400 text-sm max-w-xl mx-auto"
          >
            Learn about the software engineering patterns, tech stacks, and workflows powering this project.
          </motion.p>
        </div>

        {/* System Overview */}
        <GlassCard className="mb-12" hoverEffect={false}>
          <h2 className="text-xl font-bold text-slate-100 mb-4 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-indigo-400" />
            Project Objectives
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed mb-4">
            Campus Connect is designed as a modular, responsive university portal that addresses crucial digital coordination workflows. The platform handles user identity management, event registration lifecycles, study note distributions, assignment vault management, and student opinion loops.
          </p>
          <p className="text-slate-300 text-sm leading-relaxed">
            By separating the client layer (Vite-React) and server engine (Express-Node), the architecture demonstrates clean separation of concerns. This ensures that frontend and backend developers can scale services independently.
          </p>
        </GlassCard>

        {/* Grid specifications */}
        <h2 className="text-xl font-bold text-slate-200 mb-6 pl-2">MSc Architecture & Implementation Detail</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {details.map((item, idx) => (
            <GlassCard key={idx} delay={0.05 * idx}>
              <div className="flex items-start space-x-4">
                <div className="p-2.5 bg-white/5 rounded-xl border border-white/10">
                  {item.icon}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100 mb-1.5">{item.title}</h3>
                  <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
