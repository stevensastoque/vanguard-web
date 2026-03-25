import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { email, username_validation, turnstileToken } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // 1. Honeypot check
    if (username_validation && username_validation.trim() !== '') {
      console.log('Bot detectado - Ignorando registro (Honeypot)');
      return NextResponse.json({ success: true, message: 'Bot filtered' });
    }

    const supabaseUrl = process.env.SUPABASE_URL || 'https://zfvmhaopnivokrnnqfnb.supabase.co';
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

    // Use regular key if service key is missing as a temporary fallback
    const supabaseKeyToUse = supabaseServiceKey || 'sb_publishable_-d98i2N5RsDTNSakaeI61A_7JuU4vDS';

    if (!supabaseUrl || !supabaseKeyToUse) {
      console.error('Missing Supabase Environment Variables');
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    // 2. Cloudflare Turnstile Verification
    if (turnstileSecret) {
      if (!turnstileToken) {
        return NextResponse.json({ error: 'Security token missing' }, { status: 400 });
      }
      
      try {
        const formData = new URLSearchParams();
        formData.append('secret', turnstileSecret);
        formData.append('response', turnstileToken);

        const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          body: formData,
        });

        const verifyData = await verifyRes.json();
        if (!verifyData.success) {
          console.error('Turnstile verification failed:', verifyData['error-codes']);
          return NextResponse.json({ error: 'Security check failed. Please try again.' }, { status: 403 });
        }
        console.log('Turnstile verification success');
      } catch (err) {
        console.error('Error verifying Turnstile:', err);
        return NextResponse.json({ error: 'Security verification error' }, { status: 500 });
      }
    }

    const supabase = createClient(supabaseUrl, supabaseKeyToUse);

    // 3. Trigger Supabase Auth SignUp
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-12) + 'V1!',
      options: {
        emailRedirectTo: 'https://vanguardcompany.com.co/gracias',
      }
    });

    if (authError) {
      console.error('Supabase Auth Error:', authError);
      // Status code might be in error object or default to 400
      const status = (authError as any).status || 400;
      return NextResponse.json({ error: authError.message }, { status });
    }

    // Supabase Auth returns a user but might still be an "already registered" case depending on config
    // We check if the user is confirmed or not, but usually signUp handles it.

    // 4. Crear registro inicial en la tabla
    const { error: sbError } = await supabase
      .from('newsletter_subscribers')
      .upsert([{ 
        email, 
        confirmed: false,
        username_validation: username_validation || null
      }], { onConflict: 'email' });

    const resendApiKey = process.env.RESEND_API_KEY;

    // 5. Send Welcome/Confirmation Email via Resend
    if (resendApiKey) {
      try {
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Vanguard <no-reply@vanguardcompany.com.co>',
            to: [email],
            subject: 'BIENVENIDO A LA VANGUARDIA',
            html: `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; background-color: #000; color: #fff; border-radius: 20px;">
                <h1 style="font-size: 32px; font-weight: 800; letter-spacing: -0.04em; margin-bottom: 24px; text-transform: uppercase;">BIENVENIDO A LA VANGUARDIA</h1>
                <p style="font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.7); margin-bottom: 32px;">
                  Tu suscripción ha sido confirmada con éxito. Ya eres parte de nuestra red exclusiva para potenciar el arte en Latinoamérica.
                </p>
                <a href="https://vanguardcompany.com.co" style="display: inline-block; background-color: #CC1F1A; color: #fff; padding: 16px 32px; border-radius: 50px; text-decoration: none; font-weight: 800; font-size: 14px; letter-spacing: 0.1em;">VOLVER AL PORTAL</a>
                <p style="margin-top: 40px; font-size: 12px; color: rgba(255,255,255,0.4);">
                  Vanguard Company SAS &copy; 2026. Todos los derechos reservados.
                </p>
              </div>
            `,
          }),
        });

        if (!resendRes.ok) {
          const resendError = await resendRes.json();
          console.error('Resend Error:', resendError);
        } else {
          console.log('Resend Email sent successfully');
        }
      } catch (err) {
        console.error('Failed to call Resend API:', err);
      }
    }

    console.log('Registration successful for:', email);
    return NextResponse.json({ success: true, message: '¡Casi listo! Revisa tu bandeja de entrada.' });

  } catch (error) {
    console.error('Fatal API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
