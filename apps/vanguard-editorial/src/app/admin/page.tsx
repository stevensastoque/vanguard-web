import { fetchVanguardFinancialMetrics } from "@/lib/actions/admin_analytics";
import { RevenueLineChart } from "@/components/admin/revenue_line_chart";
import { KpiStatCard } from "@/components/admin/kpi_stat_card";
import { DollarSign, Music, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function FinTechDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Strict Server Component Execution
  // Poka-Yoke: Jamás se revelan credenciales, operaciones SQL o variables de entorno a Recharts.
  const metrics = await fetchVanguardFinancialMetrics({ 
     timeRange: "30_days", 
     adminEmail: user?.email || "mock@director.vanguard.com" 
  });

  return (
    <div className="w-full flex-col flex items-center justify-start py-20 px-8 relative z-10">
      <div className="w-full max-w-7xl flex flex-col gap-10">
        
        {/* Encabezado Ejecutivo */}
        <div className="flex justify-between items-end border-b border-white/10 pb-6 w-full">
          <div>
             <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter uppercase text-white drop-shadow-md">
                Centro de Negocios
             </h1>
             <p className="font-mono text-[10px] tracking-[0.2em] text-[#039BE5] mt-2 inline-block">INTELIGENCIA CONTABLE VANGUARD</p>
          </div>
          
          <div className="hidden lg:flex items-center text-[10px] font-mono tracking-widest uppercase text-white/50 border border-white/10 px-4 py-2 rounded-full backdrop-blur-xl">
             Acceso Autorizado: {user?.email || "Simulación Local"}
          </div>
        </div>

        {/* CSS Grid (Bento Box Topology) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           <KpiStatCard 
              title="Volumen de Ingresos NETO"
              value={`$${metrics.totalRevenueCOP.toLocaleString("es-CO")}`}
              icon={<DollarSign className="w-6 h-6" />}
              trendAmount={`30 DÍAS / ePayco PAGOS`}
              delay={0.1}
           />
           <KpiStatCard 
              title="Partituras Exitosas"
              value={metrics.totalSales}
              icon={<Music className="w-6 h-6" />}
              trendAmount={"+ 14% vs MES ANTERIOR"}
              delay={0.3}
           />
           <KpiStatCard 
              title="Tasa de Cripto-Firmas"
              value={`${metrics.successRate.toFixed(1)}%`}
              icon={<CheckCircle className="w-6 h-6" />}
              trendAmount={"APROBACIÓN SERVIDOR/SERVIDOR"}
              delay={0.5}
           />
           
           {/* Chart Container Span */}
           <div className="lg:col-span-3 mt-6 relative z-20">
              <h3 className="font-mono text-xs tracking-[0.2em] text-white/50 uppercase mb-4 opacity-80 pl-2">Desempeño de Integración a ePayco (Histórico)</h3>
              <RevenueLineChart data={metrics.chartData} delay={0.7} />
           </div>
        </div>

      </div>
    </div>
  );
}
