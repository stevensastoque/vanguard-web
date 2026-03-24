"use client";
import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function ImmersivePaymentOverlay({ isProcessing }: { isProcessing: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isProcessing && containerRef.current) {
      gsap.fromTo(containerRef.current, 
        { opacity: 0 }, 
        { opacity: 1, duration: 0.5, ease: "power2.out" }
      );
      
      if (logoRef.current) {
        gsap.to(logoRef.current, {
          y: -20,
          duration: 1.5,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut"
        });
      }
    }
  }, [isProcessing]);

  if (!isProcessing) return null;

  return (
    <div ref={containerRef} className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 backdrop-blur-xl opacity-0 pointer-events-none">
      <div ref={logoRef} className="relative w-32 h-32 mb-12 flex items-center justify-center bg-[#039BE5]/10 rounded-full border border-[#039BE5]/40 shadow-[0_0_80px_rgba(3,155,229,0.3)]">
         <div className="absolute inset-0 rounded-full border-t-2 border-[#039BE5] animate-[spin_3s_linear_infinite]"></div>
         <div className="absolute inset-2 rounded-full border-r-2 border-white/50 animate-[spin_2s_linear_infinite_reverse]"></div>
         <span className="text-[#039BE5] font-extrabold tracking-tighter text-2xl">V</span>
      </div>
      <h2 className="text-4xl font-extrabold tracking-widest uppercase text-white mb-4 drop-shadow-lg">Procesando Pago</h2>
      <p className="text-white/50 font-mono text-sm tracking-[0.2em] bg-black/40 px-6 py-2 rounded-full border border-white/5">Encriptando Ledger Contable...</p>
    </div>
  );
}
