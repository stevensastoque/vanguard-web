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

    if (sbError) {
      console.error('Supabase DB Insert Error:', sbError);
      // Return the error to the client for debugging
      return NextResponse.json({ 
        success: false, 
        error: `Database Error: ${sbError.message}. Check RLS policies or Service Key.` 
      }, { status: 500 });
    }

    console.log('Registro exitoso para:', email);
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Fatal API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
