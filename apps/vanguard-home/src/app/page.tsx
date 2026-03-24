"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { createClient } from "@supabase/supabase-js";
import WhatsApp from "@/components/WhatsApp";

// Supabase configuration
const supabaseUrl = 'https://zfvmhaopnivokrnnqfnb.supabase.co';
const supabaseKey = 'sb_publishable_-d98i2N5RsDTNSakaeI61A_7JuU4vDS';
const supabase = createClient(supabaseUrl, supabaseKey);

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterMsg, setNewsletterMsg] = useState({ text: "", type: "" });
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [turnstileVisible, setTurnstileVisible] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileContainerRef = useRef<HTMLDivElement>(null);

  // 0. Cloudflare Turnstile Setup
  useEffect(() => {
    let isMounted = true;
    
    const renderTurnstile = () => {
      if (!isMounted || !turnstileVisible || !(window as any).turnstile) return;
      
      const containerIds = ['turnstile-widget-container', 'turnstile-widget-container-menu'];
      
      containerIds.forEach(id => {
        const container = document.getElementById(id);
        if (container && container.children.length === 0) {
          try {
            const id_widget = (window as any).turnstile.render(container, {
              sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA',
              callback: (token: string) => setTurnstileToken(token),
              theme: 'dark'
            });
            console.log(`Turnstile rendered in ${id} with ID ${id_widget}`);
          } catch (e) {
            console.error(`Turnstile error in ${id}:`, e);
          }
        }
      });
    };

    // Callback for when script is loaded
    (window as any).onloadTurnstileCallback = () => {
      console.log("Turnstile: Script loaded, attempting render...");
      renderTurnstile();
    };

    // Define the global callback for Turnstile success
    (window as any).onTurnstileSuccess = (token: string) => {
      if (isMounted) {
        console.log("Turnstile: Token received");
        setTurnstileToken(token);
      }
    };

    const tryImplicitRender = () => {
      if (turnstileVisible && (window as any).turnstile && isMounted) {
        try {
          (window as any).turnstile.implicitRender();
          console.log("Turnstile: Implicit render triggered");
        } catch (e) {
          console.error("Turnstile render error:", e);
        }
      }
    };

    if (turnstileVisible) {
      if ((window as any).turnstile) {
        tryImplicitRender();
      } else {
        const interval = setInterval(() => {
          if ((window as any).turnstile) {
            clearInterval(interval);
            tryImplicitRender();
          }
        }, 500);
        setTimeout(() => clearInterval(interval), 5000);
      }
    }

    return () => {
      isMounted = false;
      // Note: We don't necessarily need to remove explicit widgets if using implicit,
      // but cleaning up is good. window.turnstile.reset() is another option.
      if ((window as any).turnstile) {
        try { (window as any).turnstile.reset(); } catch (e) {}
      }
    };
  }, [turnstileVisible]);

  // 1. Preloader Particles & Main Logic
  useGSAP(() => {
    const preloader = document.getElementById('preloader');
    const loaderLogo = document.querySelector('.loader-logo');
    const enterBtn = document.getElementById('enter-btn');
    const loaderCanvas = document.getElementById('loader-particles') as HTMLCanvasElement;

    if (!preloader || !enterBtn || !loaderCanvas) return;

    let isExploding = false;
    let speedMultiplier = 1;
    let particles: any[] = [];
    const ctx = loaderCanvas.getContext('2d');
    if (!ctx) return;

    const particleCount = 200;

    class Particle {
      x: number = 0; y: number = 0; isStar: boolean = false; originalSize: number = 0; size: number = 0;
      speedX: number = 0; speedY: number = 0; baseOpacity: number = 0; opacity: number = 0; life: number = 0;
      pulseTime: number = 0; currentSize: number = 0; curSpeed: number = 0; stretchRatio: number = 0;

      constructor() { this.init(true); }
      init(isFirst = false) {
        const side = Math.floor(Math.random() * 4);
        const depth = 200;
        const w = window.innerWidth;
        const h = window.innerHeight;

        if (side === 0) { this.x = Math.random() * w; this.y = -Math.random() * depth; }
        else if (side === 1) { this.x = w + Math.random() * depth; this.y = Math.random() * h; }
        else if (side === 2) { this.x = Math.random() * w; this.y = h + Math.random() * depth; }
        else { this.x = -Math.random() * depth; this.y = Math.random() * h; }

        this.isStar = Math.random() > 0.96;
        this.originalSize = this.isStar ? (Math.random() * 2.5 + 1.8) : (Math.random() * 1.8 + 0.5);

        this.size = this.originalSize;
        this.speedX = 0;
        this.speedY = 0;
        this.baseOpacity = this.isStar ? 1.0 : (Math.random() * 0.7 + 0.4);

        this.opacity = isFirst ? -Math.random() * 10 : 0;
        this.life = Math.random() * 600 + 400;
        this.pulseTime = Math.random() * 100;
      }
      update() {
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        const maxDist = Math.max(centerX, centerY);
        const dx = centerX - this.x;
        const dy = centerY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (this.opacity < this.baseOpacity && !isExploding) this.opacity += 0.02;

        if (this.opacity > 0) {
          const pullFactor = Math.max(0, 1 - (dist / maxDist));
          const gravityPull = (0.00003 + pullFactor * 0.0002) * speedMultiplier;
          this.speedX += dx * gravityPull;
          this.speedY += dy * gravityPull;

          const maxSpeed = (1.6 + pullFactor * 3) * speedMultiplier;
          const curSpeed = Math.sqrt(this.speedX ** 2 + this.speedY ** 2);
          if (curSpeed > maxSpeed) {
            this.speedX *= (maxSpeed / curSpeed);
            this.speedY *= (maxSpeed / curSpeed);
          }

          this.x += this.speedX;
          this.y += this.speedY;

          const eventHorizon = 500;
          const stretchRatio = Math.max(0, 1 - (dist / eventHorizon));

          this.curSpeed = curSpeed;
          this.stretchRatio = stretchRatio;
          this.currentSize = this.size * Math.max(0.1, 1 - stretchRatio);

          if (dist < 120) this.opacity *= 0.6;
          if (isExploding) this.opacity *= 0.95;
        }

        if (!isExploding && (this.life <= 0 || dist < 40 || (dist < 150 && this.opacity <= 0.02))) {
          this.init();
        }
      }
      draw() {
        if (this.opacity <= 0.01) return;
        let drawOpacity = this.opacity;
        if (this.isStar && !isExploding) {
          drawOpacity *= (Math.sin(Date.now() * 0.005 + this.pulseTime) * 0.2 + 0.8);
        }

        const thickness = this.currentSize || this.size;
        const maxTailLength = 120;
        const tailLength = Math.min(maxTailLength, (this.curSpeed || 0) * 8 * Math.pow((this.stretchRatio || 0), 1.5));

        if (tailLength > 2 && this.curSpeed > 0) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${drawOpacity})`;
          ctx.lineWidth = thickness;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(this.x, this.y);
          const dirX = this.speedX / this.curSpeed;
          const dirY = this.speedY / this.curSpeed;
          ctx.lineTo(this.x - (dirX * tailLength), this.y - (dirY * tailLength));
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${drawOpacity})`;
          ctx.beginPath();
          ctx.arc(this.x, this.y, thickness, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      loaderCanvas.width = window.innerWidth * dpr;
      loaderCanvas.height = window.innerHeight * dpr;
      loaderCanvas.style.width = window.innerWidth + 'px';
      loaderCanvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      particles = [];
      for (let i = 0; i < particleCount; i++) particles.push(new Particle());
    };

    window.addEventListener('resize', resize);
    resize();

    const animatePreloader = () => {
      if (preloader.classList.contains('hidden')) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles.forEach(p => { p.update(); p.draw(); });
      requestAnimationFrame(animatePreloader);
    };
    animatePreloader();

    const tl = gsap.timeline({ delay: 0.3 });
    tl.fromTo(".loader-corner-info",
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power2.out" }
    )
      .fromTo(loaderLogo,
        { opacity: 0, scale: 0.8, y: 15 },
        { opacity: 1, scale: 1, y: 0, duration: 1, ease: "power2.out" },
        "-=0.5"
      )
      .fromTo(enterBtn,
        { opacity: 0, y: 15 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          onComplete: () => { (enterBtn as HTMLElement).style.pointerEvents = 'auto'; }
        },
        "-=0.3"
      );

    enterBtn.addEventListener('click', () => {
      if (isExploding) return;
      isExploding = true;
      console.log("Vanguard: Starting exit sequence...");

      // Unblock interaction immediately
      preloader.style.pointerEvents = 'none';

      gsap.to(loaderCanvas, { opacity: 0, duration: 0.3 });
      gsap.to('.loader-bg-noise', { opacity: 0, duration: 0.1 });

      gsap.timeline()
        .to(loaderLogo, { skewX: 10, scale: 0.9, duration: 0.1, ease: "power2.out" })
        .to(loaderLogo, { skewX: -15, scale: 1.1, duration: 0.1 })
        .to(loaderLogo, { opacity: 0, scale: 0, skewX: 0, duration: 0.3, ease: "expo.in" });

      gsap.to(enterBtn, { opacity: 0, scale: 0.8, y: 50, duration: 0.5, ease: "expo.in", pointerEvents: "none" });
      gsap.to(".loader-corner-info.tl", { x: -100, y: -100, opacity: 0, duration: 0.6, ease: "expo.in" });
      gsap.to(".loader-corner-info.tr", { x: 100, y: -100, opacity: 0, duration: 0.6, ease: "expo.in" });
      gsap.to(".loader-corner-info.bl", { x: -100, y: 100, opacity: 0, duration: 0.6, ease: "expo.in" });
      gsap.to(".loader-corner-info.br", { x: 100, y: 100, opacity: 0, duration: 0.6, ease: "expo.in" });

      const panels = document.querySelectorAll('.preloader-panel');
      const exitTl = gsap.timeline({
        onComplete: () => {
          console.log("Vanguard: Exit sequence complete.");
          preloader.classList.add('hidden');
          document.body.classList.remove('preloading');
          document.body.classList.add('loaded');
          setIsLoaded(true);
        }
      });

      exitTl.to(panels, {
        yPercent: (i) => i % 2 === 0 ? -100 : 100,
        duration: 0.8,
        ease: "expo.inOut",
        stagger: 0.05
      }, 0.1);
    });

    return () => {
      window.removeEventListener('resize', resize);
    };
  }, { scope: containerRef });

  // 2. Smooth Scroll & Custom Cursor
  useGSAP(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on('scroll', ScrollTrigger.update);

    // Cursor Inertia
    const cursor = document.getElementById('custom-cursor');
    if (cursor) {
      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let cursorX = mouseX;
      let cursorY = mouseY;

      window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
      });

      const animateCursor = () => {
        const easing = 0.45;
        cursorX += (mouseX - cursorX) * easing;
        cursorY += (mouseY - cursorY) * easing;
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        requestAnimationFrame(animateCursor);
      };
      animateCursor();

      const interactiveElements = document.querySelectorAll('.dependency-scene, a, .logo, .hamburger-menu, .play-btn');
      interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('active'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
      });
    }

    return () => {
      lenis.destroy();
    };
  }, { scope: containerRef });

  // 3. Immersive Scroll (GSAP + ScrollTrigger)
  useGSAP(() => {
    const wrap = document.querySelector('#dependency-immersive-wrap');
    const scenes = gsap.utils.toArray('.dependency-scene') as HTMLElement[];
    const ui = document.querySelector('.dependency-ui');
    const dots = document.querySelectorAll('.dot');
    const sceneNum = document.getElementById('current-scene');

    if (!wrap || scenes.length === 0 || !ui) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: wrap,
        start: "top top",
        end: () => "+=" + (window.innerHeight * 6.0),
        pin: true,
        scrub: 1.2,
        snap: {
          snapTo: 1 / (scenes.length - 1),
          duration: { min: 0.1, max: 0.3 },
          delay: 0,
          ease: "power2.inOut"
        },
        onEnter: () => ui.classList.add('visible'),
        onLeaveBack: () => ui.classList.remove('visible'),
        onUpdate: (self) => {
          const index = Math.round(self.progress * (scenes.length - 1));
          if (sceneNum) sceneNum.innerText = (index + 1).toString();
          dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
          });
        }
      }
    });

    // Set initial state for scenes
    scenes.forEach((scene, i) => {
      const elements = scene.querySelectorAll('h2, p, .scene-tag');
      if (i !== 0) {
        gsap.set(scene, { opacity: 0 });
        gsap.set(elements, { opacity: 0, y: 30 });
      } else {
        scene.classList.add('active');
        gsap.set(elements, { opacity: 1, y: 0 });
      }
    });

    scenes.forEach((scene, i) => {
      const elements = scene.querySelectorAll('h2, p, .scene-tag');
      if (i === 0) {
        tl.to(elements, { opacity: 0, y: -20, duration: 0.3, ease: "power2.in" }, 0.7);
        tl.to(scene, { opacity: 0, duration: 0.3 }, 0.85);
        return;
      }

      const pos = i;
      tl.to(scene, {
        opacity: 1,
        duration: 0.4,
        onStart: () => scene.classList.add('active'),
        onReverseComplete: () => scene.classList.remove('active')
      }, pos - 0.2);

      tl.to(elements, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: "power2.out"
      }, pos);

      if (i < scenes.length - 1) {
        tl.to(elements, { opacity: 0, y: -20, duration: 0.3, stagger: 0.05, ease: "power2.in" }, pos + 0.7);
        tl.to(scene, { opacity: 0, duration: 0.3, onComplete: () => scene.classList.remove('active'), onReverseComplete: () => scene.classList.add('active') }, pos + 0.85);
      }
    });

    // Footer Glass Header Effect
    ScrollTrigger.create({
      trigger: "#main-footer",
      start: "top bottom",
      onEnter: () => document.body.classList.add('footer-active'),
      onLeaveBack: () => document.body.classList.remove('footer-active'),
    });
  }, { scope: containerRef });

  // 4. Hero Waves & Headline Rotation
  useGSAP(() => {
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

        const drawWaves = () => {
          ctx.clearRect(0, 0, width, height);
          ctx.lineWidth = 1;
          const lines = 16;
          for (let i = 0; i < lines; i++) {
            ctx.beginPath();
            const alpha = Math.max(0.05, 0.7 - (i * 0.03));
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
            for (let x = 0; x <= width; x += 15) {
              const freq1 = 0.0015 + (i * 0.00002);
              const freq2 = 0.0025 - (i * 0.00001);
              const amp1 = 80 + (i * 12);
              const amp2 = 60 + (i * 8);
              const y1 = Math.sin(x * freq1 + time + i * 0.1) * amp1;
              const y2 = Math.sin(x * freq2 - time * 0.7 + i * 0.05) * amp2;
              const baseY = (height / 2) + (i - lines / 2) * 25;
              const finalY = baseY + y1 + y2;
              if (x === 0) ctx.moveTo(x, finalY);
              else ctx.lineTo(x, finalY);
            }
            ctx.stroke();
          }
          time += 0.004;
          requestAnimationFrame(drawWaves);
        };
        drawWaves();
      }
    }

    // Headline Rotation
    const dynamicWords = gsap.utils.toArray('.dynamic-word.slide') as HTMLElement[];
    if (dynamicWords.length > 0 && isLoaded) {
      let currentWordIndex = 0;
      gsap.set(dynamicWords[0], { y: 0, opacity: 1 });

      const rotateWords = () => {
        const currentWord = dynamicWords[currentWordIndex];
        currentWordIndex = (currentWordIndex + 1) % dynamicWords.length;
        const nextWord = dynamicWords[currentWordIndex];

        gsap.to(currentWord, { y: -30, opacity: 0, duration: 0.8, ease: "power2.inOut" });
        gsap.fromTo(nextWord, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power2.inOut" });
      };

      const interval = setInterval(rotateWords, 3000);
      return () => clearInterval(interval);
    }
  }, { scope: containerRef, dependencies: [isLoaded] });

  // 5. Header Logic (Minimalist Scroll)
  useGSAP(() => {
    const header = document.getElementById('main-header');
    const headerCenter = header?.querySelector('.header-center') as HTMLElement;
    const headerRight = header?.querySelector('.header-right') as HTMLElement;

    if (!header) return;

    const onScroll = () => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const totalHeight = document.documentElement.scrollHeight;
      const hideThreshold = 80;
      const fullyHiddenAt = 180;
      const footerRevealHeight = 350;
      const footerRevealStart = totalHeight - vh - footerRevealHeight;

      header.classList.toggle('scrolled', scrollY > 50);

      if (scrollY > footerRevealStart) {
        const revealProgress = Math.max(0, Math.min(1, (scrollY - footerRevealStart) / (footerRevealHeight - 100)));
        if (headerCenter) {
          headerCenter.style.opacity = revealProgress.toString();
          headerCenter.style.transform = `translateX(-50%) translateY(${(1 - revealProgress) * 20}px)`;
          headerCenter.style.pointerEvents = revealProgress > 0.5 ? 'auto' : 'none';
        }
        if (headerRight) {
          headerRight.style.opacity = revealProgress.toString();
          headerRight.style.transform = `translateY(${(1 - revealProgress) * 20}px)`;
          headerRight.style.pointerEvents = revealProgress > 0.5 ? 'auto' : 'none';
        }
        if (!menuOpen) {
          header.style.background = `rgba(10, 10, 10, ${revealProgress * 0.25})`;
          header.style.backdropFilter = `blur(${revealProgress * 12}px) saturate(${100 + revealProgress * 120}%) brightness(${1 + revealProgress * 0.1})`;
        }
      } else if (scrollY > hideThreshold) {
        const slideProgress = Math.min(1, (scrollY - hideThreshold) / (fullyHiddenAt - hideThreshold));
        if (headerCenter) {
          headerCenter.style.opacity = (1 - slideProgress).toString();
          headerCenter.style.transform = `translateX(-50%) translateY(-${slideProgress * 40}px)`;
          headerCenter.style.pointerEvents = slideProgress >= 1 ? 'none' : 'auto';
        }
        if (headerRight) {
          headerRight.style.opacity = (1 - slideProgress).toString();
          headerRight.style.transform = `translateY(-${slideProgress * 40}px)`;
          headerRight.style.pointerEvents = slideProgress >= 1 ? 'none' : 'auto';
        }
        header.style.background = 'transparent';
        header.style.backdropFilter = 'none';
      } else {
        if (headerCenter) {
          headerCenter.style.opacity = '1';
          headerCenter.style.transform = 'translateX(-50%) translateY(0)';
          headerCenter.style.pointerEvents = 'auto';
        }
        if (headerRight) {
          headerRight.style.opacity = '1';
          headerRight.style.transform = 'translateY(0)';
          headerRight.style.pointerEvents = 'auto';
        }
        header.style.background = 'transparent';
        header.style.backdropFilter = 'none';
      }
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, { scope: containerRef, dependencies: [menuOpen] });

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterLoading(true);
    setNewsletterMsg({ text: "", type: "" });

    try {
      // Security Check: Ensure Turnstile token is present if visible
      if (turnstileVisible && !turnstileToken) {
        setNewsletterMsg({ text: "Verificación de seguridad requerida.", type: "error" });
        setNewsletterLoading(false);
        return;
      }

      const form = e.currentTarget as HTMLFormElement;
      const honeypot = form.elements.namedItem("username_validation") as HTMLInputElement;

      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: newsletterEmail.toLowerCase().trim(),
          username_validation: honeypot?.value || "",
          turnstileToken: turnstileToken
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // If the API provided a specific error, use it
        setNewsletterMsg({ 
          text: data.error || "Algo salió mal. Inténtalo de nuevo.", 
          type: "error" 
        });
      } else {
        setNewsletterEmail("");
        setNewsletterMsg({ text: "¡Casi estás! Revisa tu bandeja de entrada para confirmar.", type: "success" });
      }
    } catch (err: any) {
      console.error("Newsletter Error:", err);
      setNewsletterMsg({ text: "Error de conexión. Inténtalo de nuevo.", type: "error" });
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="bg-black text-white min-h-screen">
      {/* Preloader */}
      <div id="preloader" className="fixed inset-0 z-[999999] flex justify-center align-center overflow-hidden">
        <canvas id="loader-particles" className="absolute inset-0 pointer-events-none z-[1]"></canvas>
        <div className="preloader-panels absolute inset-0 flex z-0">
          <div className="preloader-panel flex-1 h-full bg-[#080808] will-change-transform"></div>
          <div className="preloader-panel flex-1 h-full bg-[#080808] will-change-transform"></div>
          <div className="preloader-panel flex-1 h-full bg-[#080808] will-change-transform"></div>
          <div className="preloader-panel flex-1 h-full bg-[#080808] will-change-transform"></div>
          <div className="preloader-panel flex-1 h-full bg-[#080808] will-change-transform"></div>
        </div>
        <div className="loader-bg-noise absolute inset-0 pointer-events-none z-[1] bg-[radial-gradient(circle_at_center,rgba(20,20,20,0)_0%,#000_100%)]"></div>

        <div className="loader-corner-info tl absolute font-mono text-[0.55rem] tracking-[0.3em] text-white/45 uppercase z-10 opacity-0 transform translate-y-[10px] top-[40px] left-[80px]">VANGUARD COMPANY</div>
        <div className="loader-corner-info tr absolute font-mono text-[0.55rem] tracking-[0.3em] text-white/45 uppercase z-10 opacity-0 transform translate-y-[10px] top-[40px] right-[80px]">EST. 2021 / COL</div>
        <div className="loader-corner-info bl absolute font-mono text-[0.55rem] tracking-[0.3em] text-white/45 uppercase z-10 opacity-0 transform translate-y-[10px] bottom-[40px] left-[80px]">POTENCIANDO EL ARTE</div>
        <div className="loader-corner-info br absolute font-mono text-[0.55rem] tracking-[0.3em] text-white/45 uppercase z-10 opacity-0 transform translate-y-[10px] bottom-[40px] right-[80px]">V-1.2</div>

        <div className="loader-inner relative z-[5] flex flex-col items-center w-full max-w-[500px] px-[40px] text-center">
          <div className="loader-branding mb-[50px]">
            <img src="/assets/loader-logo.webp" alt="Vanguard Logo" className="loader-logo w-[160px] h-auto opacity-0" />
          </div>
          <button id="enter-btn" className="opacity-0 pointer-events-none transform translate-y-[20px] bg-transparent border border-white/15 text-white font-mono text-[0.7rem] tracking-[0.45em] px-[45px] py-[18px] uppercase whitespace-nowrap transition-all duration-600 cursor-none hover:bg-white hover:text-black hover:border-white hover:translate-y-[-8px]">ENTRAR A VANGUARD</button>
        </div>
      </div>

      {/* Custom Cursor */}
      <div id="custom-cursor" className="fixed w-[12px] h-[12px] bg-white rounded-full pointer-events-none z-[1000000] transition-transform duration-300 transform translate-x-[-50%] translate-y-[-50%]"></div>

      {/* Header */}
      <header id="main-header" className={`fixed top-0 w-full px-[80px] py-[30px] flex justify-between items-center z-[1000] transition-all duration-600 ${menuOpen ? 'menu-open' : ''}`}>
        <div className="header-left flex items-center">
          <div className={`hamburger-menu relative w-[28px] h-[12px] flex flex-col justify-between z-[1001] cursor-none ${menuOpen ? 'active' : ''}`} id="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)}>
            <span className="bar w-full h-[2px] bg-white transition-all duration-400 origin-center"></span>
            <span className="bar w-full h-[2px] bg-white transition-all duration-400 origin-center"></span>
          </div>
        </div>

        <div className="header-center absolute left-1/2 -translate-x-1/2 flex items-center transition-all duration-400">
          <a href="/" className="logo">
            <img src="/assets/logo.webp" alt="Vanguard Logo" id="header-logo" className="h-[52px] w-auto transition-all duration-400" />
          </a>
        </div>

        <div className="header-right flex items-center justify-end min-w-[60px] transition-all duration-400">
          {/* Space for balance */}
        </div>
      </header>

      <nav
        id="fullscreen-menu"
        className={`fullscreen-menu fixed inset-0 bg-[#CC1F1A] z-[999] flex justify-center items-center transition-all duration-600 ${menuOpen ? 'active opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      >
        <div className="fullscreen-menu-content flex justify-between w-[90%] max-w-[1400px] items-center px-[4vw]">
          <div className="fullscreen-menu-left flex-[1.2]">
            <ul className="fullscreen-menu-links list-none p-0 text-left">
              <li className={`my-[20px] transition-all duration-800 ${menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-[40px] opacity-0'}`} style={{ transitionDelay: '0.1s' }}><a href="#academy" className="menu-link font-heading text-white no-underline text-[3.5rem] md:text-[4.5rem] font-[800] uppercase tracking-[-0.02em] hover:text-black hover:translate-x-[20px]" onClick={() => setMenuOpen(false)}>Academy</a></li>
              <li className={`my-[20px] transition-all duration-800 ${menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-[40px] opacity-0'}`} style={{ transitionDelay: '0.2s' }}><a href="#editorial" className="menu-link font-heading text-white no-underline text-[3.5rem] md:text-[4.5rem] font-[800] uppercase tracking-[-0.02em] hover:text-black hover:translate-x-[20px]" onClick={() => setMenuOpen(false)}>Editorial</a></li>
              <li className={`my-[20px] transition-all duration-800 ${menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-[40px] opacity-0'}`} style={{ transitionDelay: '0.3s' }}><a href="#production" className="menu-link font-heading text-white no-underline text-[3.5rem] md:text-[4.5rem] font-[800] uppercase tracking-[-0.02em] hover:text-black hover:translate-x-[20px]" onClick={() => setMenuOpen(false)}>Production</a></li>
              <li className={`my-[20px] transition-all duration-800 ${menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-[40px] opacity-0'}`} style={{ transitionDelay: '0.4s' }}><a href="#digital" className="menu-link font-heading text-white no-underline text-[3.5rem] md:text-[4.5rem] font-[800] uppercase tracking-[-0.02em] hover:text-black hover:translate-x-[20px]" onClick={() => setMenuOpen(false)}>Digital</a></li>
              <li className={`my-[20px] transition-all duration-800 ${menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-[40px] opacity-0'}`} style={{ transitionDelay: '0.5s' }}><a href="#artist" className="menu-link font-heading text-white no-underline text-[3.5rem] md:text-[4.5rem] font-[800] uppercase tracking-[-0.02em] hover:text-black hover:translate-x-[20px]" onClick={() => setMenuOpen(false)}>Artist</a></li>
              <li className={`my-[20px] transition-all duration-800 ${menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-[40px] opacity-0'}`} style={{ transitionDelay: '0.6s' }}><a href="#nosotros" className="menu-link font-heading text-white no-underline text-[3.5rem] md:text-[4.5rem] font-[800] uppercase tracking-[-0.02em] hover:text-black hover:translate-x-[20px]" onClick={() => setMenuOpen(false)}>Nosotros</a></li>
            </ul>
          </div>

          <div className={`fullscreen-menu-right flex-[0.8] flex flex-col items-end gap-[60px] transition-all duration-1000 ${menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-[40px] opacity-0'}`} style={{ transitionDelay: '0.4s' }}>
            <div className="menu-right-col text-right">
              <h4 className="font-mono text-[0.7rem] tracking-[0.25em] mb-[25px] text-white uppercase opacity-70">SOCIAL DIRECTORY</h4>
              <ul className="list-none p-0">
                <li className="mb-[15px]"><a href="#" className="no-underline text-white text-[1rem] font-[400] hover:opacity-50 transition-opacity uppercase">Instagram</a></li>
                <li className="mb-[15px]"><a href="#" className="no-underline text-white text-[1rem] font-[400] hover:opacity-50 transition-opacity uppercase">LinkedIn</a></li>
                <li className="mb-[15px]"><a href="#" className="no-underline text-white text-[1rem] font-[400] hover:opacity-50 transition-opacity uppercase">YouTube</a></li>
              </ul>
            </div>

            <div className="menu-right-col menu-subscribe max-w-[380px] w-full text-right">
              <label className="block font-mono text-[0.7rem] tracking-[0.25em] font-[400] mb-[25px] text-white uppercase opacity-70">VANGUARD PASSWAY</label>
              <form className="subscribe-box flex items-center gap-[12px] border-b border-white/30 pb-[10px]" onSubmit={handleNewsletterSubmit}>
                <input type="text" name="username_validation" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
                <span className="bracket font-heading text-[1.5rem] text-white/40">[</span>
                <input
                  type="email"
                  placeholder="EMAIL ADDRESS"
                  required
                  className="bg-transparent border-none text-white font-body text-[0.9rem] w-full outline-none placeholder:text-white/30"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  onFocus={() => setTurnstileVisible(true)}
                />
                <button type="submit" className="bg-transparent border-none text-white text-[1.1rem] font-[800] cursor-none transition-all hover:scale-110" disabled={newsletterLoading}>
                  {newsletterLoading ? '...' : '→'}
                </button>
                <span className="bracket font-heading text-[1.5rem] text-white/40">]</span>
              </form>
              <div className={`mt-[15px] flex justify-end ${!turnstileVisible ? 'invisible h-0 opacity-0' : 'visible h-auto opacity-100'}`}>
                <div 
                  className="cf-turnstile" 
                  data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'} 
                  data-callback="onTurnstileSuccess" 
                  data-theme="dark"
                ></div>
              </div>
              {newsletterMsg.text && (
                <p className={`mt-[20px] text-[0.65rem] font-mono tracking-[0.1em] uppercase ${newsletterMsg.type === 'success' ? 'text-white' : 'text-[#FFDADA]'} text-right`}>
                  {newsletterMsg.text}
                </p>
              )}
            </div>

            <div className="menu-right-col text-right">
              <div className="font-mono text-[0.6rem] tracking-[0.3em] text-white/40 uppercase">
                VANGUARD COMPANY SAS<br />
                EST. 2021 / COLOMBIA
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section id="home" className="red-hero bg-[#CC1F1A] h-screen w-screen relative px-[10%] flex items-center overflow-hidden z-[5]">
          <canvas id="hero-waves" className="absolute inset-0 z-[1] pointer-events-none opacity-40"></canvas>
          <div className="hero-content relative z-[2] max-w-[800px] text-left">
            <span className="hero-tag block text-[0.75rem] tracking-[0.1em] font-[600] mb-[30px] text-white/80">ESPACIO PARA ARTISTAS</span>
            <h1 id="hero-title" className="font-heading text-[5rem] font-[800] leading-[1.1] tracking-[-0.02em] mb-[40px] text-white">
              Desarrolla tu<br />
              carrera en el<br />
              mundo de<br />
              <span className="dynamic-word-wrap relative inline-block align-top">
                <span className="dynamic-word dummy invisible pointer-events-none select-none inline-block text-white font-[800] whitespace-nowrap">el entretenimiento</span>
                <span className="dynamic-word slide absolute top-0 left-0 w-full opacity-0 inline-block text-white font-[800] whitespace-nowrap" data-text="el arte">el arte</span>
                <span className="dynamic-word slide absolute top-0 left-0 w-full opacity-0 inline-block text-white font-[800] whitespace-nowrap" data-text="la cultura">la cultura</span>
                <span className="dynamic-word slide absolute top-0 left-0 w-full opacity-0 inline-block text-white font-[800] whitespace-nowrap" data-text="el entretenimiento">el entretenimiento</span>
              </span>
            </h1>
            <a href="#about" className="hero-link text-white no-underline font-[600] text-[1rem] flex items-center gap-[10px] hover:opacity-70 transition-opacity">Más sobre nosotros <span className="arrow">→</span></a>
          </div>

          <div className="hero-play absolute right-1/4 top-1/2 -translate-y-1/2 z-[2]">
            <div className="play-btn w-[70px] h-[70px] bg-[#111] rounded-full flex items-center justify-center text-[1.2rem] text-white cursor-none shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:scale-110 transition-transform" id="play-video-btn" onClick={() => setModalOpen(true)}>▶</div>
          </div>

          <div className="social-sidebar absolute right-[55px] top-1/2 -translate-y-[56%] flex flex-col items-center gap-[20px] z-[2]">
            <a href="#" className="text-white no-underline text-[0.85rem] font-[600] opacity-100 hover:opacity-50 transition-opacity">YT</a>
            <a href="#" className="text-white no-underline text-[0.85rem] font-[600] opacity-100 hover:opacity-50 transition-opacity">IG</a>
            <a href="#" className="text-white no-underline text-[0.85rem] font-[600] opacity-100 hover:opacity-50 transition-opacity">FB</a>
            <span className="social-divider w-[1px] h-[40px] bg-white/30"></span>
            <span className="social-text vertical-lr font-mono text-[0.65rem] font-[400] uppercase tracking-[0.25em] text-white/50">Síguenos</span>
          </div>
        </section>

        {/* Immersive Sections */}
        <div id="dependency-immersive-wrap" className="relative h-screen bg-black overflow-hidden">
          <div className="dependency-ui absolute inset-0 pointer-events-none z-10 flex justify-between items-end px-[80px] py-[60px] opacity-0 invisible transition-all duration-500">
            <div className="scene-number font-mono text-[1.2rem] font-[700] text-white tracking-[-0.02em]">0<span id="current-scene">1</span></div>
            <div className="scroll-indicator flex flex-col items-center gap-[15px]">
              <div className="line w-[1px] h-[60px] bg-white/20"></div>
              <div className="dots flex flex-col gap-[10px]">
                <span className="dot active w-[4px] h-[4px] bg-white/20 rounded-full transition-all duration-300"></span>
                <span className="dot w-[4px] h-[4px] bg-white/20 rounded-full transition-all duration-300"></span>
                <span className="dot w-[4px] h-[4px] bg-white/20 rounded-full transition-all duration-300"></span>
                <span className="dot w-[4px] h-[4px] bg-white/20 rounded-full transition-all duration-300"></span>
                <span className="dot w-[4px] h-[4px] bg-white/20 rounded-full transition-all duration-300"></span>
              </div>
            </div>
          </div>

          {/* Scenes */}
          {[
            { id: 'academy', tag: 'VANGUARD ACADEMY', title: 'ENSEÑANZA\nARTÍSTICA', p: 'PrimeMentor, MasterClass, Marching Band.', color: '#8E24AA', img: '/assets/academy.webp' },
            { id: 'editorial', tag: 'VANGUARD EDITORIAL', title: 'EDITORIAL\nAVALON', p: 'Partituras y Libros Especializados.', color: '#039BE5', img: '/assets/editorial.webp' },
            { id: 'production', tag: 'VANGUARD PRODUCTION', title: 'PRODUCCIÓN\nMUSICAL', p: 'Audiovisual, Eventos y Grabación Elite.', color: '#FFB300', img: '/assets/production.webp' },
            { id: 'digital', tag: 'VANGUARD DIGITAL', title: 'MKT &\nWEB DESIGN', p: 'Marketing, Ads y Estrategia Digital.', color: '#43A047', img: '/assets/digital.webp' },
            { id: 'artist', tag: 'VANGUARD ARTIST', title: 'BOOKING &\nMANAGEMENT', p: 'PR, Relaciones Públicas y Giras.', color: '#E53935', img: '/assets/artist.webp' },
          ].map((scene, i) => (
            <section key={scene.id} className="dependency-scene absolute inset-0 h-screen w-full flex items-center justify-center overflow-hidden bg-black" id={`scene-${scene.id}`} data-color={scene.color}>
              <div className="scene-bg absolute inset-0 z-[1]">
                <img src={scene.img} alt={scene.tag} className="w-full h-full object-cover opacity-30 grayscale transition-all duration-800" />
                <div className="ambient-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vh] filter blur-[150px] opacity-15 rounded-full z-[2] pointer-events-none" style={{ backgroundColor: scene.color }}></div>
              </div>
              <div className="scene-content relative z-10 text-center max-w-[900px] px-[40px]">
                <span className="scene-tag inline-block font-mono text-[0.7rem] font-[400] tracking-[0.35em] mb-[25px] border-b border-white/10 pb-[5px]" style={{ color: scene.color }}>{scene.tag}</span>
                <h2 className="font-heading text-[clamp(3rem,10vw,7.5rem)] font-[800] leading-[0.9] tracking-[-0.04em] mb-[30px] text-white">
                  {scene.title.split('\n').map((line, idx) => (
                    <span key={idx}>{line}<br /></span>
                  ))}
                </h2>
                <p className="text-[1.2rem] font-[400] text-white/50 max-w-[600px] mx-auto">{scene.p}</p>
              </div>
            </section>
          ))}
        </div>
      </main>

      <footer id="main-footer" className="relative z-[100] px-[8%] py-[120px] bg-black min-h-screen flex flex-col justify-between">
        <div className="footer-bottom flex flex-col gap-[40px]">
          <div className="footer-grid grid grid-cols-3 gap-[80px] max-w-[1400px] mx-auto w-full">
            <div className="footer-col">
              <h4 className="text-[0.7rem] tracking-[0.2em] mb-[25px] text-white/50 uppercase">NAVEGACIÓN</h4>
              <ul className="list-none">
                <li className="mb-[12px]"><a href="#academy" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">Academy</a></li>
                <li className="mb-[12px]"><a href="#editorial" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">Editorial</a></li>
                <li className="mb-[12px]"><a href="#production" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">Production</a></li>
                <li className="mb-[12px]"><a href="#digital" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">Digital</a></li>
                <li className="mb-[12px]"><a href="#artist" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">Artist</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4 className="text-[0.7rem] tracking-[0.2em] mb-[25px] text-white/50 uppercase">SOCIAL</h4>
              <ul className="list-none">
                <li className="mb-[12px]"><a href="#" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">Instagram</a></li>
                <li className="mb-[12px]"><a href="#" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">LinkedIn</a></li>
                <li className="mb-[12px]"><a href="#" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">YouTube</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4 className="text-[0.7rem] tracking-[0.2em] mb-[25px] text-white/50 uppercase">CONTACTO</h4>
              <ul className="list-none">
                <li className="mb-[12px]"><a href="mailto:contacto@vanguardcompany.com.co" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">contacto@vanguardcompany.com.co</a></li>
                <li className="mb-[12px]"><a href="#" className="no-underline text-white text-[0.9rem] font-[400] hover:opacity-50 transition-opacity">Colombia / Latinoamérica</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-copyright flex justify-between items-center pt-[40px] border-t border-white/5 mb-[20px]">
            <p className="text-[0.65rem] tracking-[0.1em] text-white/50 uppercase">© 2021 - 2026 VANGUARD COMPANY SAS. TODOS LOS DERECHOS RESERVADOS.</p>
            <div className="footer-subscribe max-w-[350px] w-full">
              <label className="block font-mono text-[0.6rem] tracking-[0.2em] font-[400] mb-[10px] text-white text-right uppercase">VANGUARD NEWSLETTER</label>
              <form className="subscribe-box flex items-center gap-[12px] border-b border-white/10 pb-[8px]" onSubmit={handleNewsletterSubmit}>
                {/* Honeypot for simple bot protection */}
                <input type="text" name="username_validation" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
                <span className="bracket font-heading text-[1.5rem] text-white/30">[</span>
                <input
                  type="email"
                  placeholder="EMAIL ADDRESS"
                  required
                  className="bg-transparent border-none text-white font-body text-[0.85rem] w-full outline-none"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  onFocus={() => setTurnstileVisible(true)}
                />
                <button type="submit" className="bg-transparent border-none text-white text-[0.7rem] font-[800] tracking-[0.1em] cursor-none transition-opacity hover:opacity-60 uppercase" disabled={newsletterLoading}>
                  {newsletterLoading ? 'Cargando...' : 'UNIRSE'}
                </button>
                <span className="bracket font-heading text-[1.5rem] text-white/30">]</span>
              </form>
              <div className={`mt-[20px] flex justify-end ${!turnstileVisible ? 'invisible h-0 opacity-0' : 'visible h-auto opacity-100'}`}>
                <div 
                  className="cf-turnstile" 
                  data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'} 
                  data-callback="onTurnstileSuccess" 
                  data-theme="dark"
                ></div>
              </div>
              {newsletterMsg.text && (
                <p className={`mt-[15px] text-[0.65rem] font-mono tracking-[0.1em] uppercase ${newsletterMsg.type === 'success' ? 'text-[#00FF00]' : 'text-[#FF0000]'} text-right`}>
                  {newsletterMsg.text}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="footer-logo-wrap text-center mx-auto my-[40px] pt-[30px] max-w-[1400px] w-full">
          <h2 className="footer-logo-text font-heading text-[clamp(2rem,8vw,9.5rem)] leading-[0.9] font-[800] text-white tracking-[-0.02em] my-[20px] uppercase block w-full">VANGUARD COMPANY</h2>
          <p className="footer-tagline font-mono text-[0.6rem] tracking-[0.45em] font-[400] text-white/50 uppercase opacity-80">POTENCIANDO EL ARTE EN LATINOAMÉRICA</p>
        </div>
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onloadTurnstileCallback"
          strategy="afterInteractive"
        />
      </footer>

      {/* Video Modal */}
      <div id="video-modal" className={`modal fixed inset-0 z-[10000] bg-black/95 backdrop-blur-[10px] opacity-0 transition-opacity duration-500 pointer-events-none ${modalOpen ? 'show opacity-100 pointer-events-auto' : ''}`}>
        <div className={`modal-content relative w-[80%] max-w-[1100px] transform scale-80 transition-transform duration-500 flex justify-center items-center ${modalOpen ? 'scale-100' : ''}`}>
          <span className="close-modal absolute top-[-40px] right-[-40px] text-white text-[40px] font-[300] cursor-none hover:text-red-600 transition-colors" onClick={() => setModalOpen(false)}>&times;</span>
          <div className="video-wrapper relative pb-[56.25%] h-0 w-full overflow-hidden rounded-[12px] shadow-[0_20px_60px_rgba(0,0,0,0.8)] bg-black">
            {modalOpen && (
              <iframe
                id="youtube-player"
                src="https://www.youtube.com/embed/9M9LwYI5Do8?autoplay=1"
                frameBorder="0"
                allow="autoplay; fullscreen"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-none"
              ></iframe>
            )}
          </div>
        </div>
      </div>
      <WhatsApp isLoaded={isLoaded} menuOpen={menuOpen} />
    </div>
  );
}
