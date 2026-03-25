import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(req: Request) {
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
    const resendApiKey = process.env.RESEND_API_KEY;
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase Service Role configuration');
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    if (!resendApiKey) {
      console.error('Missing RESEND_API_KEY');
      return NextResponse.json({ error: 'Email service not configured' }, { status: 500 });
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
      } catch (err) {
        console.error('Error verifying Turnstile:', err);
        return NextResponse.json({ error: 'Security verification error' }, { status: 500 });
      }
    }

    // 3. Initialize Admin Supabase Client
    // We use the service role key to have permission to generate links
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // 4. Generate Confirmation Link using Admin API
    // This allows us to send our own email via Resend without triggering Supabase's default email
    const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
      type: 'signup',
      email,
      password: Math.random().toString(36).slice(-12) + 'V1!',
      options: { redirectTo: 'https://vanguardcompany.com.co/gracias' }
    });

    if (linkError) {
      console.error('Supabase Admin Link Error:', linkError);
      return NextResponse.json({ error: linkError.message }, { status: 400 });
    }

    const confirmationUrl = linkData.properties.action_link;

    // 5. Send Email via Resend
    const resend = new Resend(resendApiKey);

    const emailHtml = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <style>
    body { margin: 0; padding: 0; background-color: #ffffff; color: #000000; -webkit-font-smoothing: antialiased; }
    .container { max-width: 600px; margin: 0 auto; padding: 80px 40px; text-align: center; background-color: #ffffff; }
    h1 { font-family: sans-serif; font-size: 32px; font-weight: 800; letter-spacing: -0.04em; margin-bottom: 24px; text-transform: uppercase; color: #000000; }
    p { font-family: sans-serif; font-size: 16px; line-height: 1.6; color: #666666; margin-bottom: 40px; }
    .button { display: inline-block; padding: 18px 44px; background-color: #000000; color: #ffffff !important; text-decoration: none; font-size: 13px; font-weight: bold; letter-spacing: 0.15em; text-transform: uppercase; border-radius: 4px; }
    
    @media (prefers-color-scheme: dark) {
      body, .container { background-color: #000000 !important; color: #ffffff !important; }
      h1 { color: #ffffff !important; }
      p { color: #999999 !important; }
      .button { background-color: #ffffff !important; color: #000000 !important; }
      .logo-light { display: none !important; }
      .logo-dark { display: block !important; margin: 0 auto !important; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div style="margin-bottom: 60px;">
      <img src="https://vanguardcompany.com.co/assets/logo-negro.png" alt="Vanguard Company" width="180" border="0" style="display: block; margin: 0 auto;" class="logo-light">
      <!--[if !mso]><!-->
      <img src="https://vanguardcompany.com.co/assets/logo-blanco.png" alt="Vanguard Company" width="180" border="0" style="display: none; margin: 0 auto;" class="logo-dark">
      <!--<![endif]-->
    </div>

    <h1>CONFIRMA TU ACCESO A LA VANGUARDIA</h1>
    <p>Para activar tu suscripción y unirte a la red exclusiva, confirma tu correo haciendo clic abajo.</p>

    <a href="${confirmationUrl}" class="button">CONFIRMAR SUSCRIPCIÓN</a>

    <div style="margin-top: 80px; font-size: 11px; color: #aaaaaa;">VANGUARD COMPANY | EST. 2021 | COL</div>
  </div>
</body>
</html>
    `;

    const { error: resendError } = await resend.emails.send({
      from: 'Vanguard Company <no-reply@vanguardcompany.com.co>',
      to: email,
      subject: 'CONFIRMA TU ACCESO A LA VANGUARDIA',
      html: emailHtml,
    });

    if (resendError) {
      console.error('Resend Error:', resendError);
      return NextResponse.json({ error: 'Failed to send confirmation email' }, { status: 500 });
    }

    // 6. Crear registro inicial en la tabla newsletter_subscribers
    const { error: sbError } = await supabase
      .from('newsletter_subscribers')
      .upsert([{
        email,
        confirmed: false,
        username_validation: username_validation || null
      }], { onConflict: 'email' });

    if (sbError) {
      console.error('Supabase DB Insert Error:', sbError);
      // Even if this fails, the Auth user and email were sent
    }

    console.log('Registro exitoso y correo enviado para:', email);
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Fatal API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
