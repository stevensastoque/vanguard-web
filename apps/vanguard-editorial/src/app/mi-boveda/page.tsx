import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CoverflowCarousel } from "@/components/boveda/3d_coverflow_carousel"

export default async function MiBovedaPage() {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (!user || error) {
    if (process.env.NODE_ENV !== "development") {
      redirect("/")
    }
  }

  // Cumplimiento Estricto Zod (CoverFlowCarouselSchema)
  const mockLibrary = [
    {
      id: "uuid-1",
      title: "Nocturne Op. 9 (Antigravity)",
      author: "F. Chopin",
      coverImage: "https://vanguardcompany.com.co/assets/academy.webp",
      securePdfUrl: "mock" 
    },
    {
      id: "uuid-2",
      title: "Clair de Lune (Synth)",
      author: "C. Debussy",
      coverImage: "https://vanguardcompany.com.co/assets/editorial.webp",
      securePdfUrl: "mock" 
    },
    {
      id: "uuid-3",
      title: "Requiem in D Minor",
      author: "W.A. Mozart",
      coverImage: "https://vanguardcompany.com.co/assets/digital.webp",
      securePdfUrl: "mock" 
    },
    {
      id: "uuid-4",
      title: "Ave Maria",
      author: "F. Schubert",
      coverImage: "https://vanguardcompany.com.co/assets/artist.webp",
      securePdfUrl: "mock" 
    },
    {
      id: "uuid-5",
      title: "Asturias (Leyenda)",
      author: "I. Albéniz",
      coverImage: "https://vanguardcompany.com.co/assets/favicon.webp",
      securePdfUrl: "mock" 
    }
  ];

  return (
    <div className="flex flex-col min-h-screen items-center justify-start bg-black text-white px-4 py-24 overflow-hidden relative">
      
      {/* Immersive glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#039BE5]/10 blur-[150px] rounded-full pointer-events-none z-0"></div>

      <div className="w-full max-w-7xl flex flex-col sm:flex-row items-center justify-between z-10 mb-8 px-8">
        <div className="text-left">
           <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50 tracking-tighter drop-shadow-sm mb-2">
             MI BÓVEDA
           </h1>
           <p className="text-white/40 font-mono tracking-widest text-xs uppercase">
             Guardián: {user?.email || "vanguard.dev@local"}
           </p>
        </div>
        <div className="hidden sm:flex text-[#039BE5] border border-[#039BE5]/30 bg-[#039BE5]/10 px-6 py-2 rounded-full font-mono text-sm tracking-widest uppercase items-center gap-2 shadow-[0_0_20px_rgba(3,155,229,0.2)]">
           <span className="w-2 h-2 rounded-full bg-[#039BE5] animate-pulse"></span>
           Sincronizado
        </div>
      </div>
      
      <div className="w-full flex-grow flex items-center justify-center relative z-10">
        <CoverflowCarousel items={mockLibrary} />
      </div>

    </div>
  )
}
