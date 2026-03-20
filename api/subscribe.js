// api/subscribe.js
// Vercel Serverless Function to handle newsletter signups via Loops.so

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { email, firstName, username_validation } = req.body;

  // Basic validation
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  // Honeypot check (simple anti-bot)
  if (username_validation && username_validation.trim() !== '') {
    return res.status(200).json({ success: true, message: 'Bot detected' });
  }

  const apiKey = process.env.LOOPS_API_KEY;

  if (!apiKey) {
    console.error('LOOPS_API_KEY is not defined');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  try {
    // According to Loops.so API v1:
    // POST /contacts/create is the recommended way to add a contact.
    // Double Opt-in is typically a global account setting in Loops or triggered by specific source/form.
    const response = await fetch('https://app.loops.so/api/v1/contacts/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        firstName: firstName || '',
        source: 'Vanguard Website',
        subscribed: false, // Forces Double Opt-in / Confirmation email if configured in Loops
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
