"use client";

import { useRef, ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface StickySectionProps {
  title: string;
  children: ReactNode;
}

export default function StickySection({ title, children }: StickySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        pin: titleRef.current,
        start: "top 10%",
        end: "bottom 20%",
        pinSpacing: false
      });

      return () => {
        st.kill(); // Poka-yoke: Prevención de fugas de memoria
      };
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="relative min-h-[150vh] flex flex-col md:flex-row py-24 px-8 md:px-16 gap-12 bg-background border-t border-border">
      <div className="md:w-1/3">
        {/* Título que quedará Sticky */}
        <h4 ref={titleRef} className="text-3xl md:text-5xl font-bold text-foreground uppercase tracking-wider m-0">
          {title}
        </h4>
      </div>
      <div className="md:w-2/3 flex flex-col gap-16 pb-32">
        {/* Contenido scrolleable de la sección */}
        {children}
      </div>
    </section>
  );
}
