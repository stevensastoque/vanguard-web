import { fetchInventory } from "@/lib/actions/fetch_inventory";
import { FacetedFilters } from "@/components/catalog/faceted_filters";
import { ImmersiveProductGrid } from "@/components/catalog/immersive_product_grid";

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = await searchParams;

  // Poka-Yoke: Extraer params seguros
  const params = {
    instrument: typeof resolvedParams?.instrument === "string" ? resolvedParams.instrument : "All",
    difficulty: typeof resolvedParams?.difficulty === "string" ? resolvedParams.difficulty : "All"
  };

  // SSR Fetch (< 100ms budget)
  const { products } = await fetchInventory(params);

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#039BE5] selection:text-white">
      {/* Header Minimalista */}
      <header className="w-full pt-32 pb-12 px-8 lg:px-16 border-b border-white/5 relative z-10 bg-black">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50 drop-shadow-lg mb-2">
          Catálogo Vanguard
        </h1>
        <p className="font-mono text-sm tracking-widest text-[#039BE5]">COLECCIÓN EDITORIAL Y LICENCIAS</p>
      </header>

      {/* Grid Asimétrico */}
      <main className="w-full px-8 lg:px-16 py-12 flex flex-col md:flex-row gap-12 relative overflow-visible relative items-start">
        {/* Glow de fondo central */}
        <div className="absolute top-0 right-1/4 w-[40vw] h-[40vh] bg-[#039BE5]/10 rounded-full blur-[150px] pointer-events-none z-0"></div>

        {/* Sticky Sidebar (25% en Desktop) */}
        <div className="w-full md:w-1/4 lg:w-1/5 relative z-10 shrink-0">
          <FacetedFilters />
        </div>

        {/* Masonry Grid (75% en Desktop) */}
        <div className="w-full md:w-3/4 lg:w-4/5 relative z-10">
           <div className="w-full flex justify-between items-center mb-8 border-b border-white/10 pb-4">
             <p className="font-mono text-xs tracking-widest text-white/50">MOSTRANDO {products.length} RESULTADOS</p>
             <p className="font-mono text-[10px] tracking-[0.2em] text-[#039BE5] bg-[#039BE5]/10 px-3 py-1 rounded border border-[#039BE5]/20 animate-pulse">SINC SSR ACTIVO</p>
           </div>
           
           <ImmersiveProductGrid products={products} />
        </div>
      </main>
    </div>
  );
}
