"use client";

import { useState } from "react";
import { ThemeToggle } from "@/components/theme_toggle";
import { AudioReactiveViewer, ScoreData } from "@/components/immersive/audio_reactive_viewer";

export default function Home() {
  const [viewerOpen, setViewerOpen] = useState(false);

  // Datos mockeados para la prueba del Subdominio Editorial
  const mockScore: ScoreData = {
    scoreTitle: "Nocturne Op. 9 No. 2 (Antigravity Ver.)",
    // Audio de ejemplo libre de derechos
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    previewPages: [
      "https://vanguardcompany.com.co/assets/editorial.webp",
      "https://vanguardcompany.com.co/assets/digital.webp"
    ],
    price: 49.99,
    themeAccent: "#039BE5"
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-background text-foreground transition-all duration-300">
      
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-border bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
          VANGUARD EDITORIAL &nbsp;
          <code className="font-mono font-bold text-primary">v2.0 (WebGL)</code>
        </p>
        <div className="fixed bottom-0 left-0 flex h-48 w-full items-end justify-center bg-gradient-to-t from-background via-background dark:from-background dark:via-background lg:static lg:h-auto lg:w-auto lg:bg-none">
          <ThemeToggle />
        </div>
      </div>

      <div className="relative flex flex-col place-items-center z-0 mt-32 mb-16">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-primary to-white drop-shadow-sm text-center mb-8">
          Inmersive Scores
        </h1>
        
        <button 
          onClick={() => setViewerOpen(true)}
          className="px-8 py-4 bg-primary text-primary-foreground font-bold uppercase tracking-widest text-sm rounded-full shadow-[0_0_30px_rgba(3,155,229,0.3)] transition-all hover:scale-105 active:scale-95"
        >
          {"> Inicializar WebGL Viewer <"} 
        </button>
      </div>

      {/* GSAP / Three.js Interactive Component */}
      <AudioReactiveViewer 
        isOpen={viewerOpen} 
        onClose={setViewerOpen} 
        scoreData={mockScore} 
      />

    </main>
  );
}
