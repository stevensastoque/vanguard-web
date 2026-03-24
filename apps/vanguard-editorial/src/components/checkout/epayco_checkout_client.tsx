"use client";

import { useState, useRef, useEffect } from "react";
import { generateEpaycoCheckoutData } from "@/lib/actions/epayco_checkout";
import gsap from "gsap";
import { Loader2 } from "lucide-react";

export function EpaycoCheckoutClient({ 
  priceInCop, 
  productId,
  productTitle,
  onComplete
}: { 
  priceInCop: number; 
  productId: string;
  productTitle: string;
  onComplete?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [initiating, setInitiating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Inyección asincrónica Poka-Yoke: Evitamos bloqueos del Main Thread interrumpiendo las Físicas de WebGL/GSAP
    const script = document.createElement("script");
    script.src = "https://checkout.epayco.co/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    if (containerRef.current) {
      gsap.fromTo(containerRef.current, { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" });
    }
    
    return () => {
       if (document.body.contains(script)) {
           document.body.removeChild(script);
       }
    };
  }, []);

  const handleInitiate = async () => {
    if (!email || !email.includes("@")) return alert("Por favor ingresa un correo electrónico corporativo o personal válido.");
    
    setInitiating(true);
    try {
      const res = await generateEpaycoCheckoutData({
        productId,
        customerEmail: email,
        title: productTitle,
        amountInCop: priceInCop,
      });
      
      if (res.epayco_payload) {
        // Enforce types for ePayco Global JS scope
        const ePayco = (window as any).ePayco;
        if (!ePayco) throw new Error("Security script failed. Please disable ad-blockers for Vanguard Checkout.");

        const handler = ePayco.checkout.configure({
          key: res.epayco_payload.key,
          test: res.epayco_payload.test,
        });
        
        // Data inyectada para Modal On-Page
        const data = {
          name: res.epayco_payload.name,
          description: res.epayco_payload.description,
          invoice: res.epayco_payload.invoice,
          currency: res.epayco_payload.currency,
          amount: res.epayco_payload.amount,
          tax_base: res.epayco_payload.tax_base,
          tax: res.epayco_payload.tax,
          country: res.epayco_payload.country,
          lang: res.epayco_payload.lang,
          external: res.epayco_payload.external, 
          confirmation: res.epayco_payload.confirmation,
          response: res.epayco_payload.response,
          extra1: productId,
          extra2: email,
          email_billing: email,
          name_billing: email.split("@")[0],
          address_billing: "ND",
          type_doc_billing: "cc",
          mobilephone_billing: "0000000"
        };
        
        // Estética Inmersiva: ePayco abre sobre nuestro backdrop-blur de WebGL
        handler.open(data);
      }
    } catch (e: any) {
      alert("Error estableciendo puente nativo con ePayco: " + e.message);
    } finally {
      setInitiating(false);
    }
  };

  return (
     <div ref={containerRef} className="bg-black/80 backdrop-blur-3xl rounded-3xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/5 relative overflow-hidden flex flex-col items-center pointer-events-auto">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[#039BE5]/5 blur-[80px] rounded-full pointer-events-none z-0"></div>

        <h2 className="text-2xl font-extrabold tracking-tight mb-2 uppercase text-center text-white relative z-10">Acceso de Por Vida</h2>
        <p className="text-sm text-white/50 text-center mb-8 relative z-10">Liquidación Zero-Trust con ePayco On-Page.</p>
        
        <div className="flex flex-col w-full gap-4 relative z-10">
          <input 
            type="email" 
            placeholder="Escribe tu Correo Principal..." 
            className="w-full px-5 py-4 rounded-xl border border-white/10 bg-black/50 outline-none focus:ring-2 focus:ring-[#039BE5]/80 transition-all font-medium placeholder:text-white/30 text-white"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button 
            disabled={initiating}
            onClick={handleInitiate}
            className="w-full bg-[#039BE5] text-white px-6 py-4 rounded-xl font-bold uppercase hover:bg-[#0288D1] transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(3,155,229,0.3)] tracking-widest border border-[#039BE5]/50"
          >
            {initiating ? <Loader2 className="animate-spin h-5 w-5" /> : `PAGAR $${priceInCop.toLocaleString('es-CO')} COP`}
          </button>
        </div>
     </div>
  );
}
