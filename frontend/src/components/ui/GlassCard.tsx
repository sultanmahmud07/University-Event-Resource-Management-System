import React from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hoverEffect?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  delay = 0,
  hoverEffect = true,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.23, 1, 0.32, 1] }}
      whileHover={hoverEffect ? { y: -4, borderColor: 'rgba(255, 255, 255, 0.18)', boxShadow: '0 12px 40px 0 rgba(0, 0, 0, 0.45)' } : undefined}
      className={`glass-panel rounded-2xl p-6 transition-all duration-300 relative overflow-hidden ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
