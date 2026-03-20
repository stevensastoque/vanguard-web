import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // Logs para debug en Vercel
  console.log('--- Newsletter Reset Flow Start ---');
  const { email, username_validation } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Honeypot check
  if (username_validation && username_validation.trim() !== '') {
    console.log('Bot detectado - Ignorando registro');
    return res.status(200).json({ success: true, message: 'Bot filtered' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase Environment Variables');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // 1. Trigger Supabase Auth SignUp (Esto envía el correo de confirmación)
    const { error: authError } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-12) + 'V1!', // Password aleatorio seguro
      options: {
        emailRedirectTo: 'https://vanguardcompany.com.co/gracias.html',
      }
    });

    if (authError) {
      console.error('Supabase Auth Error:', authError);
      return res.status(authError.status || 400).json({ error: authError.message });
    }

    // 2. Crear registro inicial en la tabla pública (confirmed: false)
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
