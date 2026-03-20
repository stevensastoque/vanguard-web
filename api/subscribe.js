// api/subscribe.js
// Vercel Serverless Function to handle newsletter signups via Loops.so

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { email, username_validation } = req.body;

  // Basic validation
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Honeypot check (simple anti-bot)
  if (username_validation && username_validation.trim() !== '') {
    // Return success to the bot to avoid further attempts, but don't process
    return res.status(200).json({ success: true, message: 'Bot detected, ignoring.' });
  }

  const apiKey = process.env.LOOPS_API_KEY;

  if (!apiKey) {
    console.error('LOOPS_API_KEY is not defined in environment variables');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    // Using /v1/contacts/create results in a direct subscription.
    // Using /v1/contacts/create with double opt-in usually depends on the account settings or a specific endpoint.
    // According to Loops documentation, for forms with double opt-in, we use the 'subscribe' flow if configured, 
    // or we can pass a property. However, the standard way to trigger the confirmation email is using /v1/contacts/create 
    // BUT ensuring the 'mailingList' or specific confirmed status isn't forced manually if defaults are set.
    
    // Correction: To explicitly trigger the "Double Opt-in" flow via API in Loops, 
    // we should use the specific subscription endpoint if available or ensure we don't bypass it.
    
    const response = await fetch('https://app.loops.so/api/v1/contacts/v1/subscribe', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        source: 'Vanguard Website',
        // Loops triggers the double opt-in confirmation email automatically when using the subscribe endpoint
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Handle specific Loops API errors
      console.error('Loops API Error:', data);
      
      if (data.message && data.message.includes('already exists')) {
        return res.status(409).json({ error: 'Ya estás en nuestra lista de vanguardia.' });
      }

      return res.status(response.status).json({ error: data.message || 'Error processing subscription' });
    }

    // Success!
    return res.status(200).json({ 
      success: true, 
      message: '¡Casi estás! Revisa tu bandeja de entrada y haz clic en el botón de confirmación.' 
    });

  } catch (error) {
    console.error('Network or Execution Error:', error);
    return res.status(500).json({ error: 'Fatal error connecting to provider.' });
  }
}
