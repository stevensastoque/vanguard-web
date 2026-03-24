"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

export function KpiStatCard({ 
  title, 
  value, 
  icon, 
  delay = 0,
  trendAmount 
}: { 
  title: string; 
  value: string | number; 
  icon: ReactNode;
  delay?: number;
  trendAmount?: ReactNode;
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut", delay }}
      className="bg-white/5 border border-white/5 backdrop-blur-2xl rounded-3xl p-6 relative overflow-hidden group hover:border-[#039BE5]/30 transition-colors"
    >
      {/* Esfera Poka-yoke: Ambientación Reactiva Neón */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#039BE5]/10 rounded-full blur-[40px] group-hover:bg-[#039BE5]/30 transition-all pointer-events-none"></div>
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-xs font-mono tracking-widest text-white/50 uppercase">{title}</h3>
        <div className="text-[#039BE5] group-hover:scale-110 transition-transform">{icon}</div>
      </div>
      
      <p className="text-3xl lg:text-4xl font-extrabold tracking-tighter relative z-10 drop-shadow-md text-white mb-2">
        {value}
      </p>
      
      {trendAmount && (
         <div className="text-[9px] font-mono tracking-[0.2em] text-[#039BE5] bg-[rgba(3,155,229,0.1)] w-fit px-3 py-1 rounded inline-block border border-[rgba(3,155,229,0.2)]">
            {trendAmount}
         </div>
      )}
    </motion.div>
  );
}
