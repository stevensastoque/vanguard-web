"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

type RevenueData = { date: string; revenue: number };

export function VanguardRevenueChart({ data }: { data: RevenueData[] }) {
  return (
    <div className="w-full h-[350px] mt-4 relative">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#039BE5" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#039BE5" stopOpacity={0} />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
          <XAxis 
             dataKey="date" 
             axisLine={false} 
             tickLine={false} 
             tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} 
             dy={10} 
          />
          <YAxis 
             axisLine={false} 
             tickLine={false} 
             tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} 
             tickFormatter={(val) => `$${val}`}
          />
          <Tooltip 
             contentStyle={{ backgroundColor: '#0c0c0e', borderColor: 'rgba(3,155,229,0.3)', borderRadius: '12px', color: '#fff', boxShadow: '0 0 20px rgba(3,155,229,0.2)' }}
             itemStyle={{ color: '#039BE5', fontWeight: 'bold' }}
             cursor={{ stroke: 'rgba(3,155,229,0.2)', strokeWidth: 2 }}
          />
          <Area 
             type="monotone" 
             dataKey="revenue" 
             stroke="#039BE5" 
             strokeWidth={3} 
             fillOpacity={1} 
             fill="url(#colorRevenue)" 
             filter="url(#glow)"
             animationDuration={1500}
             animationEasing="ease-in-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
