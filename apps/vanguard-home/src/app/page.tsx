"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";

// Import components if they were ready, but for now we migrate the raw HTML
// to ensure 1:1 parity with the current site.

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // 1. Initialize Lenis (Smooth Scroll)
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    function raf(time: number) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 2. Global GSAP Plugins
    gsap.registerPlugin(ScrollTrigger);

    // 3. Migrate Main.js Logic...
    // (Due to complexity, I'll implement the core Antigravity logic here)
    
    // Header Logic
    if (typeof document !== 'undefined') {
      const header = document.getElementById('main-header');
      if (header) {
        ScrollTrigger.create({
          start: "top top",
          onUpdate: (self) => {
            header.classList.toggle('scrolled', self.scroll() > 50);
          }
        });
      }
    }

    // Hero Waves
    if (typeof document !== 'undefined') {
      const canvas = document.getElementById('hero-waves') as HTMLCanvasElement;
        if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
            let width: number, height: number;
            let time = 0;
            const resize = () => {
                width = canvas.width = window.innerWidth;
                height = canvas.height = window.innerHeight;
            };
            window.addEventListener('resize', resize);
            resize();
            const draw = () => {
                ctx.clearRect(0, 0, width, height);
                ctx.lineWidth = 1;
                for (let i = 0; i < 16; i++) {
                    ctx.beginPath();
                    const alpha = Math.max(0.05, 0.7 - (i * 0.03));
                    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                    for (let x = 0; x <= width; x += 15) {
                        const freq1 = 0.0015 + (i * 0.00002);
                        const amp1 = 80 + (i * 12);
                        const y1 = Math.sin(x * freq1 + time + i * 0.1) * amp1;
                        const baseY = (height / 2) + (i - 16 / 2) * 25;
                        if (x === 0) ctx.moveTo(x, baseY + y1);
                        else ctx.lineTo(x, baseY + y1);
                    }
                    ctx.stroke();
                }
                time += 0.004;
                requestAnimationFrame(draw);
            };
            draw();
        }
    }
  }

    // Word Rotator Logic
    if (typeof document !== 'undefined') {
      const dynamicWords = document.querySelectorAll('.dynamic-word.slide');
      if (dynamicWords.length > 0) {
        let currentWordIndex = 0;
        gsap.set(dynamicWords[0], { y: 0, opacity: 1 });
        const rotate = () => {
            const current = dynamicWords[currentWordIndex];
            currentWordIndex = (currentWordIndex + 1) % dynamicWords.length;
            const next = dynamicWords[currentWordIndex];
            gsap.to(current, { y: -30, opacity: 0, duration: 0.8, ease: "power2.inOut" });
            gsap.fromTo(next, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power2.inOut" });
        };
        setInterval(rotate, 3000);
      }
    }
    
    // Immersive Scroll Logic
    if (typeof document !== 'undefined') {
      const wrap = document.querySelector('#dependency-immersive-wrap');
      if (wrap) {
          // (Simplified for migration phase)
      }
    }

  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="antigravity-layout">
      {/* 
        EL CONTENIDO HTML SE MIGRARÁ AQUÍ 1:1 DESDE EL INDEX.HTML 
        PARA MANTENER EL SEO Y LA CERCANÍA VISUAL.
      */}
      
      {/* HEADER */}
      <header id="main-header">
        <div className="header-left">
            <div className="hamburger-menu" id="hamburger-btn">
                <span className="bar"></span>
                <span className="bar"></span>
            </div>
        </div>
        <div className="header-center">
            <a href="#" className="logo">
                <img src="/assets/logo.png" alt="Vanguard Logo" id="header-logo" width="120" />
            </a>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section id="home" className="red-hero min-h-screen relative flex items-center justify-center overflow-hidden">
            <canvas id="hero-waves" className="absolute inset-0 pointer-events-none"></canvas>
            <div className="hero-content text-center z-10">
                <span className="hero-tag uppercase tracking-widest text-xs opacity-60">ESPACIO PARA ARTISTAS</span>
                <h1 id="hero-title" className="text-5xl md:text-8xl font-bold tracking-tighter mt-4">
                    Desarrolla tu<br />
                    carrera en el<br />
                    mundo de<br />
                    <span className="dynamic-word-wrap relative inline-block h-[1.2em] overflow-hidden align-bottom">
                        <span className="dynamic-word slide absolute left-0" data-text="el arte">el arte</span>
                        <span className="dynamic-word slide absolute left-0 opacity-0" data-text="la cultura">la cultura</span>
                        <span className="dynamic-word slide absolute left-0 opacity-0" data-text="el entretenimiento">el entretenimiento</span>
                    </span>
                </h1>
                <div className="mt-12">
                   <a href="#about" className="hero-link border-b border-white pb-1 group">Más sobre nosotros <span className="inline-block transition-transform group-hover:translate-x-1">&rarr;</span></a>
                </div>
            </div>
        </section>

        {/* RESTO DE SECCIONES (A migrar en bloques para mayor claridad) */}
        <div id="dependency-immersive-wrap">
            {/* Implementación simplificada para el primer despliegue Next.js */}
             <section className="h-screen flex items-center justify-center bg-black">
                <h2 className="text-4xl">VANGUARD ACADEMY</h2>
             </section>
        </div>
      </main>

      <footer id="main-footer" className="py-24 bg-black border-t border-white/10">
         <div className="container mx-auto px-8">
            <h2 className="text-6xl font-bold tracking-tighter mb-12">VANGUARD COMPANY</h2>
            <p className="opacity-50">POTENCIANDO EL ARTE EN LATINOAMÉRICA</p>
         </div>
      </footer>
    </div>
  );
}
