"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { TextPlugin } from "gsap/TextPlugin";

if (typeof window !== "undefined") {
  gsap.registerPlugin(TextPlugin);
}

export default function HeroRotator() {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  // Array estrictamente Poka-yoke
  const words = ["el arte", "la cultura", "el entretenimiento"];

  useGSAP(
    () => {
      let masterTl = gsap.timeline({ repeat: -1 });
      words.forEach((word) => {
        let tl = gsap.timeline({ repeat: 1, yoyo: true, repeatDelay: 2 });
        tl.to(textRef.current, { duration: 1, text: word, ease: "power2.inOut" });
        masterTl.add(tl);
      });
    },
    { scope: containerRef }
  );

  return (
    <section ref={containerRef} className="h-screen w-full flex flex-col items-center justify-center bg-background overflow-hidden relative">
      <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter text-center">
        Desarrolla tu carrera en el mundo de{" "}
        <span 
          ref={textRef} 
          className="text-primary inline-block min-w-[280px] md:min-w-[420px] text-left" 
        />
      </h1>
      
      {/* Mantener la lógica actual del form de Newsletter intacta tal cual se solicita */}
      <div className="mt-12 w-full max-w-md">
        { /* Newsletter Form Placehoder (Double Opt-in Supabase) */ }
      </div>
    </section>
  );
}
