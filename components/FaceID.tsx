import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface FaceIDProps {
  isOpen: boolean;
  onSuccess: () => void;
  onCancel: () => void;
  title?: string;
  description?: string;
}

export const FaceID: React.FC<FaceIDProps> = ({ 
  isOpen, 
  onSuccess, 
  onCancel,
  title = "Authentication Required",
  description = "Please authenticate to continue"
}) => {
  const [status, setStatus] = useState<'scanning' | 'success' | 'failed'>('scanning');

  useEffect(() => {
    if (isOpen) {
      setStatus('scanning');
      // Simulate scanning process
      const scanTimer = setTimeout(() => {
        setStatus('success');
        
        // After success, notify parent after a brief delay
        const successTimer = setTimeout(() => {
          onSuccess();
        }, 1000);
        
        return () => clearTimeout(successTimer);
      }, 2000);

      return () => clearTimeout(scanTimer);
    }
  }, [isOpen, onSuccess]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 text-center relative overflow-hidden"
        >
          {/* Decorative background elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none rounded-[2.5rem]">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-500/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="mb-6 relative">
              <div className={`w-24 h-24 rounded-3xl flex items-center justify-center transition-colors duration-500 ${
                status === 'success' ? 'bg-green-100 dark:bg-green-900/30 text-green-500' : 
                status === 'failed' ? 'bg-red-100 dark:bg-red-900/30 text-red-500' : 
                'bg-slate-100 dark:bg-slate-800 text-brand-500'
              }`}>
                {status === 'success' ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-in zoom-in duration-300">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                ) : status === 'failed' ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-in zoom-in duration-300">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                ) : (
                  <div className="relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 3v4M3 5h4M6 17v4M3 19h4M18 17v4M17 19h4M18 3v4M17 5h4"/>
                      <path d="M12 8v8M9 10l3-2 3 2M9 14l3 2 3-2"/>
                    </svg>
                    {/* Scanning animation */}
                    <div className="absolute inset-0 border-t-2 border-brand-500 rounded-sm animate-[scan_2s_ease-in-out_infinite]"></div>
                  </div>
                )}
              </div>
            </div>

            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
              {status === 'success' ? 'Authenticated' : title}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 font-medium">
              {status === 'success' ? 'Identity verified successfully' : description}
            </p>

            <button 
              onClick={onCancel}
              disabled={status === 'success'}
              className="w-full py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-bold transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Add to your global CSS:
// @keyframes scan {
//   0%, 100% { transform: translateY(-10%); opacity: 0; }
//   50% { transform: translateY(110%); opacity: 1; }
// }
