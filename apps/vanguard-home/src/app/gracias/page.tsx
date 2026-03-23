"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function GraciasPage() {
  const containerRef = useRef<HTMLElement>(null);

  // Efecto Antigravity de entrada para la confirmación
  useGSAP(() => {
    gsap.fromTo(
      ".success-item",
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, stagger: 0.15, ease: "power3.out" }
    );
  }, { scope: containerRef });

  return (
    <main ref={containerRef} className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="max-w-2xl text-center">
        {/* Poka-yoke: SVG nativo o Icono Lucide en lugar de imágenes pesadas para carga instantánea */}
        <div className="success-item mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-border/50 bg-muted/20">
          <svg className="h-8 w-8 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="success-item text-4xl md:text-6xl font-bold tracking-tighter mb-4 text-foreground">
          BIENVENIDO A LA VANGUARDIA
        </h1>
        
        <p className="success-item text-lg text-muted-foreground mb-10">
          Tu suscripción ha sido confirmada con éxito. Ya eres parte de nuestra red exclusiva para potenciar el arte en Latinoamérica.
        </p>

        <div className="success-item">
          <Link 
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            VOLVER AL INICIO
          </Link>
        </div>
      </div>
    </main>
  );
}
