"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function GraciasPage() {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline();
    
    // Scale up the main circle and checkmark
    tl.fromTo(".success-icon-container",
      { scale: 0.5, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.5, ease: "expo.out" }
    );

    // Draw the checkmark (simulated with a simple scale/opacity for now)
    tl.fromTo(".checkmark-path",
      { strokeDashoffset: 100, opacity: 0 },
      { strokeDashoffset: 0, opacity: 1, duration: 1, ease: "power2.out" },
      "-=0.8"
    );

    // Slide up the text
    tl.fromTo(".text-content",
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power3.out" },
      "-=0.5"
    );

    // Subtle float animation for the icon
    gsap.to(".success-icon-container", {
      y: -10,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
  }, { scope: containerRef });

  return (
    <main ref={containerRef} className="min-h-screen flex flex-col items-center justify-center bg-[#CC1F1A] px-6 relative overflow-hidden text-white font-sans">
      {/* Subtle Grain Overlay for Premium Texture */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      
      {/* Centered Success Icon (Circle + Checkmark) */}
      <div className="success-icon-container relative flex items-center justify-center w-[60vh] h-[60vh] max-w-[85vw] max-h-[85vw] rounded-full border-[1.5px] border-white/40 mb-12">
        <svg 
          viewBox="0 0 24 24" 
          fill="none" 
          className="w-2/3 h-2/3 text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]"
        >
          <path 
            className="checkmark-path"
            d="M5 13l4 4L19 7" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
        </svg>
      </div>

      {/* Bottom Text Content */}
      <div className="text-content text-center max-w-2xl z-10 space-y-4">
        <h1 className="text-3xl md:text-4xl font-black tracking-[0.1em] uppercase leading-tight">
          BIENVENIDO A <br/> LA VANGUARDIA
        </h1>
        
        <p className="text-base md:text-lg font-medium opacity-90 max-w-lg mx-auto leading-relaxed">
          Tu suscripción ha sido confirmada. Ya formas parte de nuestra red exclusiva diseñada para potenciar el arte en Latinoamérica.
        </p>

        <div className="pt-8">
          <Link 
            href="/"
            className="inline-block border-b border-white/30 pb-1 text-xs font-bold tracking-[0.2em] uppercase transition-all hover:border-white hover:opacity-80"
          >
            VOLVER AL INICIO
          </Link>
        </div>
      </div>

      {/* Background Ambience */}
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-black/10 blur-[150px] rounded-full"></div>
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-white/5 blur-[150px] rounded-full"></div>
    </main>
  );
}
