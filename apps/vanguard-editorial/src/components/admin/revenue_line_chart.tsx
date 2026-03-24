"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

export function RevenueLineChart({ data, delay = 0 }: { data: any[], delay?: number }) {
  // Poka-Yoke Visual: Fallback en caso de que ePayco no devuelva data hoy
  const safeData = data.length > 0 ? data : [{ date: "Hoy", revenue: 0 }];

  return (
    <motion.div 
       initial={{ opacity: 0, scale: 0.98 }}
       animate={{ opacity: 1, scale: 1 }}
       transition={{ duration: 1, ease: "easeOut", delay }}
       className="w-full h-[400px] mt-2 relative p-4 bg-black/40 rounded-3xl border border-white/5"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={safeData} margin={{ top: 20, right: 0, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorePayco" x1="0" y1="0" x2="0" y2="1">
              {/* Interpolación inmersiva del azul corporativo */}
              <stop offset="5%" stopColor="#039BE5" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#039BE5" stopOpacity={0} />
            </linearGradient>
            
            {/* CSS Filter para vector SVG: Crea luz que no se pixelea */}
            <filter id="glowRecharts" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
          
          <XAxis 
             dataKey="date" 
             axisLine={false} 
             tickLine={false} 
             tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontFamily: 'monospace' }} 
             dy={15} 
          />
          <YAxis 
             axisLine={false} 
             tickLine={false} 
             tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontFamily: 'monospace' }} 
             tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} // Compresión visual K
          />
          <Tooltip 
             contentStyle={{ backgroundColor: '#060608', borderColor: 'rgba(3,155,229,0.3)', borderRadius: '16px', color: '#fff', boxShadow: '0 0 40px rgba(3,155,229,0.2)' }}
             itemStyle={{ color: '#039BE5', fontWeight: '900', fontSize: '18px' }}
             cursor={{ stroke: 'rgba(3,155,229,0.15)', strokeWidth: 2 }}
             formatter={(value: any) => [`$${Number(value).toLocaleString('es-CO')} COP`, 'Ledger Liquidado']}
          />
          
          {/* El trazado usa el drop shadow (#glow) como propiedad en Recharts */}
          <Area 
             type="monotone" 
             dataKey="revenue" 
             stroke="#039BE5" 
             strokeWidth={4} 
             fillOpacity={1} 
             fill="url(#colorePayco)" 
             filter="url(#glowRecharts)"
             animationDuration={1500}
             animationEasing="ease-in-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
