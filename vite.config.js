import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { generateChatResponse } from './lib/chatEngine.js';

// Custom Vite plugin for local server-side API parity with Vercel functions
function serverlessApiPlugin(env) {
  return {
    name: 'serverless-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        // Handle /api/chat
        if (req.url === '/api/chat' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', async () => {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-store');

            let parsed = {};
            try {
              parsed = JSON.parse(body || '{}');
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid JSON request body' }));
              return;
            }

            try {
              const result = await generateChatResponse({
                messages: parsed.messages,
                message: parsed.message,
                apiKey: process.env.GEMINI_API_KEY || env.GEMINI_API_KEY,
                configuredModel: process.env.GEMINI_TEXT_MODEL || env.GEMINI_TEXT_MODEL,
              });
              res.end(JSON.stringify({
                reply: result.reply,
                ...(result.navLinks ? { navLinks: result.navLinks } : {}),
              }));
            } catch (err) {
              console.error('Local /api/chat Error:', err);
              const fallback = await generateChatResponse({
                messages: parsed.messages,
                message: parsed.message,
                apiKey: '',
              });
              res.end(JSON.stringify({
                reply: fallback.reply,
                ...(fallback.navLinks ? { navLinks: fallback.navLinks } : {}),
              }));
            }
          });
          return;
        }

        // Handle /api/tts
        if (req.url === '/api/tts' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', async () => {
            try {
              const { text } = JSON.parse(body || '{}');
              const apiKey = process.env.GEMINI_API_KEY || env.GEMINI_API_KEY;
              const voiceName = process.env.GEMINI_TTS_VOICE || env.GEMINI_TTS_VOICE || 'Kore';

              if (!apiKey) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'GEMINI_API_KEY is not set. Using browser speech fallback.' }));
                return;
              }

              // Return success status or audio payload
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({
                status: 'ready',
                voice: voiceName,
                text: text
              }));
            } catch (err) {
              console.error('Gemini TTS API Error:', err);
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        next();
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      serverlessApiPlugin(env)
    ],
    server: {
      port: 5173,
      open: false,
      watch: {
        ignored: ['**/*.tmp', '**/*.~tmp', '**/projects_thumbnail/*.tmp', '**/projects_thumbnail/*.~tmp']
      }
    },
  };
});
