export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing OPENROUTER_API_KEY in Vercel environment variables' });
  }

  const { messages, message, action, prompt } = req.body || {};

  if (action === 'generate-image') {
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) {
      return res.status(400).json({ error: 'No image prompt provided' });
    }
    const encoded = encodeURIComponent(cleanPrompt);
    return res.status(200).json({
      imageUrl: `https://image.pollinations.ai/prompt/${encoded}?nologo=true`,
      backupUrl: `https://flux.pollinations.ai/prompt/${encoded}?nologo=true`,
      prompt: cleanPrompt
    });
  }

  if (action === 'generate-video') {
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) {
      return res.status(400).json({ error: 'No video prompt provided' });
    }
    return res.status(200).json({
      videoUrl: null,
      prompt: cleanPrompt
    });
  }

  const chatMessages = Array.isArray(messages) && messages.length > 0
    ? messages
    : message
      ? [{ role: 'user', content: message }]
      : null;

  if (!chatMessages) {
    return res.status(400).json({ error: 'No messages provided' });
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: chatMessages,
      }),
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to connect to OpenRouter' });
  }
}
