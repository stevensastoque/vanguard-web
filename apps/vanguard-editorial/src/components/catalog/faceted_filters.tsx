"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { SlidersHorizontal } from "lucide-react";

const INSTRUMENTS = ["All", "Piano", "Guitarra", "Coro", "Orquesta", "Vocal"];
const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced"];

export function FacetedFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentInstrument = searchParams.get("instrument") || "All";
  const currentDifficulty = searchParams.get("difficulty") || "All";

  // Actualización Poka-Yoke sin refrescar página completa
  const updateFilter = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "All") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    // Empuja la mutación de URL (Interceptado por React SSR en Next.js App Router suave)
    router.push(`?${params.toString()}`, { scroll: false });
  }, [searchParams, router]);

  return (
    <aside className="sticky top-24 w-full h-fit flex flex-col gap-8 pr-4 lg:pr-8 border-r border-[#039BE5]/10 pb-20">
      <div className="flex items-center gap-3 text-[#039BE5] mb-2">
        <SlidersHorizontal className="w-5 h-5" />
        <h2 className="font-extrabold tracking-widest uppercase text-sm drop-shadow-[0_0_10px_rgba(3,155,229,0.5)]">Filtros Inmersivos</h2>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-xs font-mono tracking-widest text-foreground/50 uppercase">Instrumento</h3>
        <div className="flex flex-col gap-2">
          {INSTRUMENTS.map((inst) => (
             <button
                key={inst}
                onClick={() => updateFilter('instrument', inst)}
                className={`text-left px-4 py-3 rounded-xl text-sm font-medium transition-all filter-btn ${
                  currentInstrument === inst 
                  ? 'bg-[#039BE5] text-white shadow-[0_0_20px_rgba(3,155,229,0.3)] translate-x-2 border border-[#039BE5]' 
                  : 'text-foreground/70 hover:bg-[#039BE5]/10 hover:text-[#039BE5] hover:translate-x-1 border border-transparent'
                }`}
             >
                {inst}
             </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4 mt-6">
        <h3 className="text-xs font-mono tracking-widest text-foreground/50 uppercase">Dificultad</h3>
        <div className="flex flex-wrap gap-2">
          {DIFFICULTIES.map((diff) => (
             <button
                key={diff}
                onClick={() => updateFilter('difficulty', diff)}
                className={`px-4 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase transition-all border ${
                  currentDifficulty === diff 
                  ? 'bg-[#039BE5]/20 border-[#039BE5] text-[#039BE5] shadow-[0_0_10px_rgba(3,155,229,0.2)]' 
                  : 'border-white/10 text-foreground/50 hover:border-[#039BE5]/50'
                }`}
             >
                {diff}
             </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
