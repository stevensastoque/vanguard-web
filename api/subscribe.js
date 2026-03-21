import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Logs para debug en Vercel
  console.log('--- Newsletter Reset Flow Start ---');
  const { email, username_validation, turnstileToken } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // 1. Honeypot check
  if (username_validation && username_validation.trim() !== '') {
    console.log('Bot detectado - Ignorando registro (Honeypot)');
    return res.status(200).json({ success: true, message: 'Bot filtered' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase Environment Variables');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  // 2. Cloudflare Turnstile Verification
  if (turnstileSecret) {
    try {
      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          secret: turnstileSecret,
          response: turnstileToken,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyData.success) {
        console.error('Turnstile verification failed:', verifyData['error-codes']);
        return res.status(403).json({ error: 'Security check failed. Please try again.' });
      }
      console.log('Turnstile verification success');
    } catch (err) {
      console.error('Error verifying Turnstile:', err);
      // We fail closed if verification is configured but errors out
      return res.status(500).json({ error: 'Security verification error' });
    }
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // 3. Trigger Supabase Auth SignUp
    const { error: authError } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-12) + 'V1!',
      options: {
        emailRedirectTo: 'https://vanguardcompany.com.co/gracias.html',
      }
    });

    if (authError) {
      console.error('Supabase Auth Error:', authError);
      return res.status(authError.status || 400).json({ error: authError.message });
    }

    // 4. Crear registro inicial
    const { error: sbError } = await supabase
      .from('newsletter_subscribers')
      .upsert([{ 
        email, 
        confirmed: false,
        username_validation: username_validation || null
      }], { onConflict: 'email' });

    if (sbError) {
      console.error('Supabase DB Insert Error:', sbError);
    }

    console.log('Registro exitoso para:', email);
    return res.status(200).json({ success: true });

  } catch (error) {
    console.error('Fatal API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
