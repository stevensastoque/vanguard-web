// api/subscribe.js
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { email, username_validation } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Honeypot check
  if (username_validation && username_validation.trim() !== '') {
    return res.status(200).json({ success: true, message: 'Bot detected' });
  }

  // Initialize Supabase (Service Role for bypass RLS if needed)
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase configuration');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // STEP 1: Supabase Auth SignUp
    // This triggers the native "Confirm Email" flow from Supabase
    const { error: authError } = await supabase.auth.signUp({
      email,
      password: Math.random().toString(36).slice(-10) + 'V1!', // Random secure password
      options: {
        emailRedirectTo: 'https://vanguardcompany.com.co/gracias.html',
      }
    });

    if (authError) {
      console.error('Supabase Auth Error:', authError);
      return res.status(500).json({ error: 'Error al iniciar el registro de seguridad.' });
    }

    // STEP 2: Public Record Backup (Optional but recommended for the subscriber list)
    const { error: sbError } = await supabase
      .from('newsletter_subscribers')
      .upsert([{ 
        email, 
        username_validation: username_validation || null,
        confirmed: false 
      }], { onConflict: 'email' });

    if (sbError) {
      console.error('Supabase DB Error:', sbError);
      // We don't block because the Auth user was already created
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error('Fatal API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
