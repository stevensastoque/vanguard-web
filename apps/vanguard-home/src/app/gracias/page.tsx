"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function GraciasPage() {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline();
    
    tl.fromTo(".logo-anim", 
      { y: -20, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
    );
    
    tl.fromTo(".success-card",
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1, ease: "power4.out" },
      "-=0.6"
    );

    tl.fromTo(".success-item",
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: "power3.out" },
      "-=0.4"
    );
  }, { scope: containerRef });

  return (
    <main ref={containerRef} className="min-h-screen flex flex-col items-center justify-center bg-[#CC1F1A] px-6 relative overflow-hidden">
      {/* Subtle Grain/Noise Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      
      {/* Floating Logo */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 logo-anim">
        <Link href="/">
          <img 
            src="/assets/vanguard-logo-white.png" 
            alt="Vanguard Logo" 
            className="h-10 md:h-12 w-auto opacity-90 transition-opacity hover:opacity-100" 
          />
        </Link>
      </div>

      <div className="success-card w-full max-w-xl p-8 md:p-16 rounded-[40px] bg-white/5 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.2)] text-center relative z-10">
        <div className="success-item mx-auto mb-10 flex h-24 w-24 items-center justify-center rounded-full bg-white/10 border border-white/20">
          <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="success-item font-heading text-4xl md:text-5xl font-extrabold tracking-tight mb-6 text-white leading-tight uppercase">
          BIENVENIDO A <br/> LA VANGUARDIA
        </h1>
        
        <p className="success-item text-lg text-white/70 font-light mb-12 max-w-sm mx-auto leading-relaxed">
          Tu suscripción ha sido confirmada. Ya formas parte de nuestra red exclusiva diseñada para potenciar el arte en Latinoamérica.
        </p>

        <div className="success-item">
          <Link 
            href="/"
            className="group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-full bg-white px-10 py-4 text-sm font-bold tracking-widest text-[#CC1F1A] transition-all hover:scale-105 active:scale-95"
          >
            <span className="relative z-10">VOLVER AL INICIO</span>
            <div className="absolute inset-0 z-0 bg-neutral-100 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </Link>
        </div>
      </div>

      {/* Background Decorative Elements */}
      <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-white/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-black/5 blur-[120px] pointer-events-none"></div>
    </main>
  );
}
