import { generateChatResponse } from '../lib/chatEngine.js';

export const maxDuration = 30;

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body || '{}');
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body' });
    }
  }

  const { messages, message } = body || {};

  res.setHeader('Cache-Control', 'no-store');

  try {
    const result = await generateChatResponse({
      messages,
      message,
      apiKey: process.env.GEMINI_API_KEY,
      configuredModel: process.env.GEMINI_TEXT_MODEL,
    });

    return res.status(200).json({
      reply: result.reply,
      ...(result.navLinks ? { navLinks: result.navLinks } : {}),
    });
  } catch (error) {
    console.error('API Chat Unexpected Error:', error);
    const fallback = await generateChatResponse({ messages, message, apiKey: '' });
    return res.status(200).json({
      reply: fallback.reply,
      ...(fallback.navLinks ? { navLinks: fallback.navLinks } : {}),
    });
  }
}
