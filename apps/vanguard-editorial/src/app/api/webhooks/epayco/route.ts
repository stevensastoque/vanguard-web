import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createServiceRoleClient } from '@/lib/supabase/service_client';
import { z } from 'zod';

// Poka-yoke: Validación estricta del payload entrante para evadir envenenamiento
export const EpaycoWebhookSchema = z.object({
  x_ref_payco: z.string().describe("Ref Única Transaccional ePayco"),
  x_transaction_id: z.string().describe("ID Operación"),
  x_amount: z.union([z.string(), z.number()]).transform(v => String(v)),
  x_currency_code: z.string(),
  x_signature: z.string(),
  x_cod_response: z.union([z.number(), z.string()]).transform(v => String(v)),
  x_extra1: z.string().uuid().describe("Product ID inyectado manual"),
  x_extra2: z.string().email().optional().describe("Customer Email tracking"),
  // Permitir llaves sobrantes que ePayco pueda enviar sin romper el parseo
}).passthrough();

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let rawData: Record<string, any> = {};

    // 1. Parser Polimorfico (Soporta JSON y Form-URL-Encoded)
    if (contentType.includes('application/json')) {
      const body = await req.json();
      rawData = body.x_data ? body.x_data : body;
    } else {
      const formData = await req.formData();
      formData.forEach((value, key) => {
        rawData[key] = value;
      });
    }
    
    // 2. Filtrado Zod Inquebrantable
    let parsed;
    try {
       parsed = EpaycoWebhookSchema.parse(rawData);
    } catch(validationError) {
       console.error("[Vanguard_Webhook_Guardian] Intromisión: Payload no cumple con contrato Zod ePayco.");
       return NextResponse.json({ error: "Estructura Webhook Rechazada." }, { status: 400 });
    }

    // 3. Secretos de Seguridad (Strict Server Env)
    const p_cust_id_cliente = process.env.EPAYCO_P_CUST_ID_CLIENTE || "";
    const p_key = process.env.EPAYCO_P_KEY || "";
    
    // 4. Mecánica Zero-Trust: Firma criptográfica cruzada ePayco
    // Hash obligatorio = sha256(P_CUST_ID_CLIENTE ^ P_KEY ^ X_REF_PAYCO ^ X_TRANSACTION_ID ^ X_AMOUNT ^ X_CURRENCY_CODE)
    const signatureRaw = `${p_cust_id_cliente}^${p_key}^${parsed.x_ref_payco}^${parsed.x_transaction_id}^${parsed.x_amount}^${parsed.x_currency_code}`;
    const calculatedSignature = crypto.createHash('sha256').update(signatureRaw).digest('hex');     

    if (calculatedSignature !== parsed.x_signature) {
       console.error(`[Vanguard_Webhook_Guardian] ALERTA FRAUDE: Discrepancia criptográfica en x_signature transaccional.`);
       return NextResponse.json({ error: "Firma Criptográfica Comprometida" }, { status: 401 });
    }

    // 5. Motor de Estados
    let nextStatus = 'failed';
    if (parsed.x_cod_response === '1') {
      nextStatus = 'succeeded';
    } else if (parsed.x_cod_response === '3') {
      nextStatus = 'pending';
    } else if (['2', '4'].includes(parsed.x_cod_response)) {
      nextStatus = 'failed';
    }

    console.log(`[Vanguard_Ledger_Listener] Verificación ePayco OK. Nuevo estado contable: '${nextStatus}' para Referencia: ${parsed.x_ref_payco}`);
    
    // 6. Impacto Seguro en Base de Datos (Bypass RLS on Service Key)
    const supabaseAdmin = createServiceRoleClient();

    const { error } = await supabaseAdmin
      .from('vanguard_sales_ledger')
      .update({ 
         status: nextStatus, 
         // Opcionalmente guardar el x_ref_payco devuelto para futura auditoría
         gateway_reference: parsed.x_ref_payco, 
         updated_at: new Date().toISOString() 
      })
      .eq('product_id', parsed.x_extra1)
      .eq('customer_email', parsed.x_extra2)
      .in('status', ['pending_authorization', 'pending']); 
      // Solo transicionar ventas que el usuario inició desde Checkout (Pre-registradas)

    if (error) {
       console.error("[Vanguard_Webhook_Guardian] Falla de escritura persistente en Ledger:", error);
       throw error;
    }

    return NextResponse.json({ received: true, acknowledged_status: nextStatus }, { status: 200 });

  } catch (globalError: any) {
    console.error("[Vanguard_Webhook_Guardian] Error Inesperado Fatal: ", globalError);
    return NextResponse.json({ error: "Internal Ledger Failure" }, { status: 500 });
  }
}
