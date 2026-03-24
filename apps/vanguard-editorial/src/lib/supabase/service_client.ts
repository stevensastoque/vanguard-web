import { createClient } from "@supabase/supabase-js";

/**
 * Patron Singleton - Service Role Client de Supabase
 * @description ÚSESE EXCLUSIVAMENTE EN RUTAS BACKEND API / SERVER ACTIONS PARA BYPASS RLS. 
 * NUNCA importar en Client Components.
 */
export function createServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!; 

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error("[Vanguard_Webhook_Guardian] Falla de Inicialización: Se requiere SUPABASE_SERVICE_ROLE_KEY para evadir RLS de forma segura.");
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false, // Desactivado por ser un proceso efimero de servidor a servidor
      persistSession: false,
    }
  });
}
