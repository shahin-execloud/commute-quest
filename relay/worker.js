// Commute Quest relay: lets the app ask Claude without putting your API key on anyone's phone.
// Runs as a free Cloudflare Worker. Setup steps are in relay/README.md.
// Settings (Cloudflare → your Worker → Settings → Variables and Secrets):
//   ANTHROPIC_API_KEY  (secret)   your Anthropic API key
//   PASSCODE           (secret)   a family passcode people type in the app (recommended)
//   ALLOWED_ORIGIN     (text)     e.g. https://shahin-execloud.github.io  (comma-separate several)
//   MODEL              (text)     optional, default claude-haiku-5-5 (fast and cheap)
// Version 2.0 of the app asks for daily quests three questions at a time, each with a longer explanation.
const MAX_PROMPT = 16000, MAX_TOKENS = 2000;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Vary': 'Origin'
    };
    const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'content-type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: okOrigin ? 204 : 403, headers: cors });
    if (request.method !== 'POST') return reply({ error: 'Use POST' }, 405);
    if (!okOrigin) return reply({ error: 'This site is not allowed to use the relay' }, 403);
    if (!env.ANTHROPIC_API_KEY) return reply({ error: 'The relay has no API key set' }, 500);

    let body;
    try { body = await request.json(); } catch { return reply({ error: 'Bad request' }, 400); }
    if (env.PASSCODE && !same(String(body.passcode || ''), env.PASSCODE)) return reply({ error: 'Wrong passcode' }, 401);
    const prompt = String(body.prompt || '').slice(0, MAX_PROMPT);
    if (!prompt) return reply({ error: 'Empty prompt' }, 400);
    const max_tokens = Math.min(MAX_TOKENS, Math.max(64, Number(body.max_tokens) || 800));

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.MODEL || 'claude-haiku-5-5', max_tokens, messages: [{ role: 'user', content: prompt }] })
    });
    if (r.status === 429) return reply({ error: 'Rate limit: try again shortly' }, 429);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return reply({ error: (j.error && j.error.message) || 'Claude error' }, 502);
    const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
    return reply({ text });
  }
};

// Compare passcodes without leaking how many characters matched.
function same(a, b) { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }
