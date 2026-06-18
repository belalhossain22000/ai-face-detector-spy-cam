import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MotionIndicatorProps {
  detected: boolean;
}

export function MotionIndicator({ detected }: MotionIndicatorProps) {
  return (
    <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-zinc-900/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-zinc-700/50 shadow-lg">
      <div className="relative flex h-3 w-3">
        <AnimatePresence>
          {detected && (
            <motion.span
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"
            />
          )}
        </AnimatePresence>
        <span className={`relative inline-flex rounded-full h-3 w-3 transition-colors duration-300 ${detected ? 'bg-red-500' : 'bg-green-500'}`}></span>
      </div>
      <span className="text-xs font-medium text-white/90">
        {detected ? 'Motion' : 'Clear'}
      </span>
    </div>
  );
}
