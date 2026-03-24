"use client";

import { motion, AnimatePresence } from "framer-motion";

// Poka-Yoke Inyección: Tarjeta Placeholder 3D si no existe SheetMusic3DCard en libs
function SheetMusic3DCard({ product }: { product: any }) {
  return (
    <div className="group relative w-full h-[400px] rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-[0_0_40px_rgba(3,155,229,0.3)] transition-all duration-500 bg-black border border-white/5">
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10 transition-opacity group-hover:opacity-80"></div>
      <img src={product.coverImageUrl} alt={product.title} className="w-full h-full object-cover opacity-80 group-hover:scale-110 group-hover:opacity-100 transition-all duration-700" />
      <div className="absolute bottom-6 left-6 right-6 z-20 flex flex-col gap-1 transition-transform duration-500 group-hover:-translate-y-2">
        <span className="text-[10px] font-bold tracking-widest uppercase text-[#039BE5] bg-[#039BE5]/10 w-fit px-2 py-1 rounded border border-[#039BE5]/30 mb-2 shadow-[0_0_10px_rgba(3,155,229,0.2)]">
          {product.instrument} • {product.difficulty}
        </span>
        <h3 className="text-2xl font-extrabold text-white leading-tight drop-shadow-md">{product.title}</h3>
        <div className="flex justify-between items-center mt-3">
          <p className="text-xs font-mono tracking-widest text-white/50 uppercase">{product.composer}</p>
          <span className="text-sm font-bold text-white">${product.price}</span>
        </div>
      </div>
    </div>
  );
}

export function ImmersiveProductGrid({ products }: { products: any[] }) {
  if (products.length === 0) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center text-white/50 font-mono tracking-widest bg-white/5 rounded-3xl border border-white/10 shrink-0">
        <span className="text-4xl mb-4 opacity-20">🕳️</span>
        <p>0 Resultados encontrados para esta frecuencia.</p>
      </div>
    );
  }

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <AnimatePresence mode="popLayout">
        {products.map((product, i) => (
          <motion.div
            layout
            key={product.id}
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
            transition={{ 
               type: "spring", 
               stiffness: 250, 
               damping: 25, 
               delay: i * 0.05 // Stagger inmersivo sutil
            }}
          >
            <SheetMusic3DCard product={product} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
