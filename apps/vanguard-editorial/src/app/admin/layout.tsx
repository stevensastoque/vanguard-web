import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ReactNode } from "react";

// Zero-Trust Vault: Autorizaciones Master
const AUTHORIZED_DIRECTORS = [
  "tu_correo_admin@vanguardcompany.com", // [REEMPLAZA AQUÍ]
  "director"
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  // Escudo 1: Validar autenticación base
  if (error || !user) {
    if (process.env.NODE_ENV !== "development") {
      redirect("/");
    }
  }

  // Escudo 2 (Poka-yoke): Verificar Identidad del Director
  const isDevelopment = process.env.NODE_ENV === "development";
  const isDirector = isDevelopment || AUTHORIZED_DIRECTORS.some(email => user?.email?.includes(email));
  
  if (!isDirector) {
      console.warn(`[Vanguard_Admin_Guardian] Intrusión bloqueada de usuario: ${user?.email}`);
      redirect("/mi-boveda"); // Se expulsa pacíficamente al frontend inmersivo
  }

  return (
    <div className="min-h-screen bg-[#030303] text-white selection:bg-[#039BE5] selection:text-white pb-32">
      {/* Resplandor Directivo */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#039BE5]/10 blur-[200px] rounded-full pointer-events-none z-0"></div>
      
      <main className="relative z-10 w-full h-full">
        {children}
      </main>
    </div>
  );
}
