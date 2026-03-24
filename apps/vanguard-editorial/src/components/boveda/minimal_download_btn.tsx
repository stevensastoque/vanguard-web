"use client";
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Loader2, Check } from 'lucide-react';

export function MinimalDownloadBtn({ securePdfUrl }: { securePdfUrl: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (status !== 'idle') return;
    setStatus('loading');
    
    // Simula comprobación segura del enlace firmado
    setTimeout(() => {
      setStatus('success');
      // Abrir el PDF en nueva pestaña (Simulación Antigravity)
      if (securePdfUrl !== "mock") window.open(securePdfUrl, '_blank');
      setTimeout(() => setStatus('idle'), 2500);
    }, 1500);
  };

  return (
    <button 
      onClick={handleDownload}
      className={`relative flex items-center justify-center w-12 h-12 rounded-full border transition-colors duration-300 overflow-hidden shadow-lg ${
        status === 'idle' ? 'bg-black/50 border-[#039BE5]/50 hover:bg-[#039BE5]/20 text-[#039BE5]' :
        status === 'loading' ? 'bg-black/50 border-[#039BE5] text-[#039BE5]' :
        'bg-[#039BE5] border-[#039BE5] text-white shadow-[0_0_20px_rgba(3,155,229,0.5)]'
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {status === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.5, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Download className="w-5 h-5" />
          </motion.div>
        )}
        
        {status === 'loading' && (
           <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
          >
            <Loader2 className="w-5 h-5 animate-spin" />
          </motion.div>
        )}

        {status === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.5, rotate: -45 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.5, rotate: 45 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Check className="w-5 h-5" />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}
