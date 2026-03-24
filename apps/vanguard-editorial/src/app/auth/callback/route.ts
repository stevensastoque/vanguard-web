import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  
  // Por defecto, Magic Link apunta a la Bóveda en Vanguard Editorial
  const next = searchParams.get('next') ?? '/boveda'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Poka-yoke: Manejo de contextos de red variables en local y provisión Vercel
      const forwardedHost = request.headers.get('x-forwarded-host') 
      const isLocalhost = process.env.NODE_ENV === 'development'

      if (isLocalhost && forwardedHost) {
        return NextResponse.redirect(`http://${forwardedHost}${next}`)
      }
      return NextResponse.redirect(`${origin}${next}`)
    }
    
    console.error("[Vanguard Auth Guardian] Session Exchange Failed:", error.message)
  }

  // Seguridad: Expirado o token adulterado rechaza a la página de inicio
  return NextResponse.redirect(`${origin}/?error=MagicLinkFailedOrExpired`)
}
