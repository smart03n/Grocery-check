import React from 'react';
import { motion } from 'motion/react';

export const Logo = ({ className }: { className?: string }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Background Glow */}
      <div className="absolute -inset-4 bg-blue-500/20 rounded-full blur-2xl animate-pulse" />
      
      {/* Outer Frame */}
      <div className="relative w-32 h-20 bg-gradient-to-b from-gray-100 to-gray-300 rounded-2xl p-1 shadow-xl">
        {/* Inner Body */}
        <div className="w-full h-full bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-900 rounded-xl relative overflow-hidden flex items-center justify-center border border-white/10">
          {/* Scanner Beam */}
          <motion.div 
            initial={{ opacity: 0.5 }}
            animate={{ 
              opacity: [0.5, 1, 0.5],
              scaleY: [1, 1.2, 1]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-[80%] h-1 bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.8)] rounded-full z-10"
          />
          
          {/* Subtle reflection */}
          <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent" />
        </div>
      </div>
      
      {/* Vertical elements of the "plus" shape if we want to be more accurate to the image */}
      <div className="absolute w-16 h-24 bg-gradient-to-b from-blue-500 to-purple-800 rounded-xl -z-10 shadow-lg" />
    </div>
  );
};
