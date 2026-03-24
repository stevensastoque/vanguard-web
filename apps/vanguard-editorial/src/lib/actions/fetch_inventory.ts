"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

// Poka-Yoke de esquema devuelto por DB
export const CatalogGridSchema = z.object({
  products: z.array(
    z.object({
      id: z.string(), // o uuid
      title: z.string(),
      composer: z.string(),
      instrument: z.string(),
      difficulty: z.string(),
      price: z.number(),
      coverImageUrl: z.string(),
    })
  ),
  activeFilters: z.object({
    instrument: z.string().optional(),
    difficulty: z.string().optional()
  })
});

export async function fetchInventory(searchParams: { instrument?: string, difficulty?: string }) {
  const supabase = await createClient();
  
  console.log(`[Vanguard_Inventory_Core] Fetching Catalog. Filters:`, searchParams);

  let query = supabase.from('vanguard_sheetmusic').select('*');

  if (searchParams.instrument && searchParams.instrument !== "All") {
    query = query.eq('instrument', searchParams.instrument);
  }
  
  if (searchParams.difficulty && searchParams.difficulty !== "All") {
    query = query.eq('difficulty', searchParams.difficulty);
  }

  const { data: rawProducts, error } = await query;

  if (error) {
    console.error("[Vanguard_Inventory_Core] Error fetching from Supabase. Returning mock data as fallback.", error.message);
    
    // Fallback in case table doesn't exist yet
    const fallbackProducts = [
      { id: "1ca45", title: "Nocturne Op. 9 (Antigravity)", composer: "F. Chopin", instrument: "Piano", difficulty: "Advanced", price: 29.99, coverImageUrl: "https://vanguardcompany.com.co/assets/academy.webp" },
      { id: "2de46", title: "Sonata in Moonlight", composer: "L. Beethoven", instrument: "Piano", difficulty: "Intermediate", price: 19.99, coverImageUrl: "https://vanguardcompany.com.co/assets/editorial.webp" }
    ];
    return { products: fallbackProducts, activeFilters: searchParams };
  }

  return { products: rawProducts || [], activeFilters: searchParams };
}
