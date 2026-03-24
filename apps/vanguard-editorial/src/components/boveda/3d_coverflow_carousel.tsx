"use client";
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MinimalDownloadBtn } from './minimal_download_btn';

export interface CoverFlowItem {
  id: string;
  title: string;
  author: string;
  coverImage: string;
  securePdfUrl: string;
}

export function CoverflowCarousel({ items }: { items: CoverFlowItem[] }) {
  const [activeIndex, setActiveIndex] = useState(Math.floor(items.length / 2));

  if (!items || items.length === 0) return null;

  return (
    <div className="relative w-full h-[65vh] flex items-center justify-center perspective-[1200px] overflow-visible py-24 select-none z-10">
      <AnimatePresence mode="popLayout">
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          const offset = index - activeIndex;
          const isLeft = offset < 0;
          
          // Físicas 3D Antigravity
          const rotateY = isActive ? 0 : isLeft ? 45 : -45;
          const scale = isActive ? 1 : 0.75;
          const zIndex = isActive ? 20 : 10 - Math.abs(offset);
          const translateX = offset * 180; // Separación
          const blurLevel = isActive ? "blur(0px)" : Math.abs(offset) > 1 ? "blur(6px)" : "blur(3px)";

          return (
            <motion.div
              layout
              key={item.id}
              onClick={() => setActiveIndex(index)}
              animate={{ 
                 rotateY, 
                 scale, 
                 zIndex, 
                 x: translateX,
                 filter: blurLevel,
                 opacity: Math.abs(offset) >= 3 ? 0 : isActive ? 1 : 0.6
              }}
              transition={{ type: "spring", stiffness: 260, damping: 25 }}
              className={`absolute w-[280px] sm:w-[320px] h-[400px] sm:h-[450px] rounded-2xl cursor-pointer transition-colors duration-300 ${
                 isActive ? 'shadow-[0_0_60px_rgba(3,155,229,0.4)] ring-2 ring-[#039BE5]/80' : 'hover:opacity-80 border border-white/5'
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="w-full h-full relative rounded-2xl overflow-hidden bg-black/40">
                <img 
                   src={item.coverImage} 
                   alt={item.title} 
                   className="object-cover w-full h-full transition-transform duration-700 hover:scale-105" 
                   draggable={false}
                />
              </div>
              
              {isActive && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  className="absolute -bottom-32 left-0 right-0 flex flex-col items-center text-center px-4 w-full"
                >
                  <h3 className="text-2xl font-extrabold tracking-tight text-white mb-1 drop-shadow-md">{item.title}</h3>
                  <p className="text-xs text-white/50 mb-6 font-mono tracking-widest uppercase">{item.author}</p>
                  <MinimalDownloadBtn securePdfUrl={item.securePdfUrl} />
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
