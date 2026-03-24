"use server";

export async function fetchLedgerMetrics() {
  // En producción real, la conexión SSR blindada iría hacia Supabase.
  // Ej: const { data } = await supabase.from('vanguard_sales_ledger') ...
  
  // Por el momento, usamos mock data hiperrealista para renderizar el Dashboard
  return {
    kpis: {
      totalRevenue: 24500.50,
      activeLicenses: 1243,
      conversionRate: 18.4,
    },
    historicalRevenue: [
      { date: "Día 1", revenue: 450 },
      { date: "Día 2", revenue: 800 },
      { date: "Día 3", revenue: 600 },
      { date: "Día 4", revenue: 1200 },
      { date: "Día 5", revenue: 1900 },
      { date: "Día 6", revenue: 3100 },
      { date: "Día 7", revenue: 4200 },
    ],
    topScores: [
      { title: "Nocturne Op. 9 (Antigravity)", sales: 430 },
      { title: "Clair de Lune (Synth)", sales: 310 },
      { title: "Symphony No. 5 (Cyber)", sales: 189 }
    ]
  };
}
