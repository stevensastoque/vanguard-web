import { z } from "zod";
import { createClient } from '@supabase/supabase-js';

// Poka-yoke: Validación estricta para evitar inyecciones basura en Supabase
export const VanguardDatabaseSchema = z.object({
  table: z.enum(["users", "academy_courses", "production_quotes"]).describe("Tablas permitidas en Supabase."),
  operation: z.enum(["select", "insert"]).describe("Operación a realizar."),
  payload: z.record(z.unknown()).optional().describe("Datos estructurados y sanitizados para inserción."),
});

/**
 * Skill: vanguard_supabase_connector
 * Maneja la persistencia de datos global de la plataforma con validación Zod.
 */
export async function executeVanguardQuery(params: z.infer<typeof VanguardDatabaseSchema>) {
  const parsed = VanguardDatabaseSchema.parse(params);
  
  // Inicialización determinista del cliente Supabase
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
  );

  try {
    console.log(`[Vanguard ACI] Operación ${parsed.operation} en la tabla ${parsed.table}`);
    
    let result;
    if (parsed.operation === "insert" && parsed.payload) {
      const { data, error } = await supabase.from(parsed.table).insert(parsed.payload).select();
      if (error) throw error;
      result = data;
      
      // Tracking automático en Umami (Skill combinada)
      // fetch('https://cloud.umami.is/api/send', { method: 'POST', body: JSON.stringify({ type: 'event', payload: { event: 'db_insert' } }) });
    } else {
      const { data, error } = await supabase.from(parsed.table).select('*').limit(10);
      if (error) throw error;
      result = data;
    }

    return {
      status: "success",
      message: "Operación en Supabase completada con éxito.",
      data: result
    };
  } catch (error: any) {
    return {
      status: "error",
      message: "Fallo en la persistencia de datos. Abortando operación.",
      error_trace: error.message
    };
  }
}
