"use client";

import { useEffect, useRef } from "react";
// import gsap from "gsap"; // Will be injected by Visual Agent

export default function Template({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Aquí el Vanguard Visual Agent inyectará las transiciones de página (GSAP 60fps)
    /* gsap.fromTo(containerRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5 }); */
  }, []);

  return (
    <div ref={containerRef} className="page-transition-wrapper">
      {children}
    </div>
  );
}
