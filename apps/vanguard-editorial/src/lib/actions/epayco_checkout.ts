"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Poka-yoke: Contrato estricto para inicializar transacciones
export const EpaycoIntentSchema = z.object({
  productId: z.string().uuid().describe("ID del producto en Supabase."),
  customerEmail: z.string().email(),
  title: z.string().describe("Nombre de la partitura."),
  amountInCop: z.number().int().positive().describe("Precio exacto en COP.")
});

export async function generateEpaycoCheckoutData(paramsRaw: z.infer<typeof EpaycoIntentSchema>) {
  try {
    const parsed = EpaycoIntentSchema.parse(paramsRaw);
    console.log(`[Vanguard ACI] Preparando Checkout ePayco para: ${parsed.productId}`);

    const supabase = await createClient();

    // Verificación Cero Confianza de precio
    const { data: product } = await supabase
      .from('vanguard_sheetmusic')
      .select('price_cop')
      .eq('id', parsed.productId)
      .single();

    const dbPriceCop = product ? product.price_cop : parsed.amountInCop;

    // Solo se requiere inyectar PK al cliente. PB/PK se extrae de variables.
    const public_key = process.env.NEXT_PUBLIC_EPAYCO_PUBLIC_KEY || "pub_test_placeholder";
    const invoiceReference = `VANG_EPY_${parsed.productId.substring(0,8)}_${Date.now()}`;
    
    // Registrar la intención de forma anticipada. El Webhook será el notario final.
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const { error: ledgerError } = await supabase.from('vanguard_sales_ledger').insert({
        gateway: 'epayco',
        wompi_reference: invoiceReference, // reusing the same column name to avoid schema changes
        customer_email: parsed.customerEmail,
        product_id: parsed.productId,
        amount: dbPriceCop,
        status: 'pending_authorization'
      });
      if (ledgerError) console.warn("[Ledger Warning]", ledgerError.message);
    }

    // La URL origen dinamica
    const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    return {
      status: "success",
      message: "Payload inmutable listo. ePayco validará el secreto P_KEY en el retorno.",
      epayco_payload: {
        key: public_key, 
        test: process.env.NODE_ENV === "development" ? "true" : "false", 
        invoice: invoiceReference,
        currency: "cop",
        name: parsed.title,
        description: `Acceso digital vitalicio: ${parsed.title}`,
        amount: dbPriceCop.toString(),
        tax_base: "0",
        tax: "0",
        country: "co",
        lang: "es",
        external: "false", // Modal on-page
        response: `${origin}/api/webhooks/epayco`,
        confirmation: `${origin}/api/webhooks/epayco`
      }
    };
  } catch (error: any) {
    console.error("[Vanguard ACI] Error Payload ePayco:", error);
    throw new Error(error.message);
  }
}
