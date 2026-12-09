/* ============================================================
   Juan to Thai — Cloudflare Worker API Proxy
   Deploy: npx wrangler deploy (or paste into the Cloudflare
   dashboard editor). Required secrets (dashboard → Settings →
   Variables and Secrets → Add):
     GEMINI_API_KEY        (required — gemini + tutor + scan)
     ELEVENLABS_API_KEY    (optional — /tts AI voice)
     ELEVENLABS_VOICE_ID   (optional — default "Mali" voice)
     AZURE_TRANSLATOR_KEY  (optional — enables the /azure fast tier)
     AZURE_TRANSLATOR_REGION  (optional, e.g. "southeastasia")
   Optional variable:
     GEMINI_MODEL          (defaults to gemini-3.5-flash-lite)
   ============================================================ */

const GEMINI_DEFAULT_MODEL = "gemini-3.5-flash-lite";
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", ...CORS },
});

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    const url = new URL(request.url);
    const route = url.pathname.replace(/\/+$/, "");

    try {
      if (request.method === "GET" && (route === "" || route === "/")) {
        return json({ status: "ok", app: "Juan-to-Thai API Proxy" });
      }
      if (request.method === "POST" && route === "/gemini") return await gemini(request, env);
      if (request.method === "POST" && route === "/gtx") return await gtx(request);
      if (request.method === "POST" && route === "/azure") return await azure(request, env);
      if (request.method === "POST" && route === "/tts") return await tts(request, env);

      return json({ error: "Not Found" }, 404);
    } catch (err) {
      return json({ error: { message: String(err && err.message || err) } }, 500);
    }
  },
};

/* ---------------- Gemini (translate + tutor + vision scan) ----------------
   The app sends a full generateContent payload. We only inject the API key
   and model name, then forward Google's response untouched. */
async function gemini(request, env) {
  if (!env.GEMINI_API_KEY) {
    return json({ error: { message: "GEMINI_API_KEY is not set on the worker (Cloudflare dashboard → Settings → Variables and Secrets)" } }, 500);
  }
  const model = (env.GEMINI_MODEL && String(env.GEMINI_MODEL).trim()) || GEMINI_DEFAULT_MODEL;
  let body;
  try { body = await request.text(); } catch (_) { return json({ error: { message: "invalid request body" } }, 400); }
  if (!body) return json({ error: { message: "empty request body" } }, 400);

  const upstream = await fetch(GEMINI_BASE + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    signal: AbortSignal.timeout(30000),
  });
  return new Response(upstream.body, {
    status: upstream.status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...CORS },
  });
}

/* ---------------- /gtx — fast neural MT (short phrases) ----------------
   Body: { text, from: "tl"|"en"|"th", to }  →  { translation } */
async function gtx(request) {
  let req;
  try { req = await request.json(); } catch (_) { return json({ error: "invalid JSON" }, 400); }
  const text = String(req && req.text || "").slice(0, 2000);
  const from = String(req && req.from || "auto");
  const to = String(req && req.to || "");
  if (!text || !to) return json({ error: "text and to are required" }, 400);

  const q = encodeURIComponent(text);
  const upstream = await fetch(
    "https://translate.googleapis.com/translate_a/single?client=gtx&dt=t" +
    "&sl=" + encodeURIComponent(from) + "&tl=" + encodeURIComponent(to) + "&q=" + q,
    { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }, signal: AbortSignal.timeout(8000) }
  );
  if (!upstream.ok) return json({ error: "gtx upstream " + upstream.status }, upstream.status === 429 ? 429 : 502);
  let data;
  try { data = await upstream.json(); } catch (_) { return json({ error: "gtx bad json" }, 502); }
  const translation = ((data && data[0]) || []).map((seg) => (seg && seg[0]) || "").join("").trim();
  if (!translation) return json({ error: "empty translation" }, 502);
  return json({ translation });
}

/* ---------------- /azure — Azure Translator fast tier ----------------
   Body: { text, from: "fil"|"en"|"th", to }  →  { translation }
   Returns 404 when not configured, so the app falls back quietly. */
async function azure(request, env) {
  if (!env.AZURE_TRANSLATOR_KEY) {
    return json({ error: "Azure tier not configured (set AZURE_TRANSLATOR_KEY)" }, 404);
  }
  let req;
  try { req = await request.json(); } catch (_) { return json({ error: "invalid JSON" }, 400); }
  const text = String(req && req.text || "").slice(0, 1000);
  const from = String(req && req.from || "");
  const to = String(req && req.to || "");
  if (!text || !to) return json({ error: "text and to are required" }, 400);

  const region = (env.AZURE_TRANSLATOR_REGION && String(env.AZURE_TRANSLATOR_REGION).trim()) || "global";
  const endpoint = (env.AZURE_TRANSLATOR_ENDPOINT && String(env.AZURE_TRANSLATOR_ENDPOINT).replace(/\/+$/, ""))
    || "https://api.cognitive.microsofttranslator.com";
  const upstream = await fetch(endpoint + "/translate?api-version=3.0" + (from && from !== "auto" ? "&from=" + encodeURIComponent(from) : "") + "&to=" + encodeURIComponent(to), {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": env.AZURE_TRANSLATOR_KEY,
      "Ocp-Apim-Subscription-Region": region,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([{ text }]),
    signal: AbortSignal.timeout(8000),
  });
  if (!upstream.ok) return json({ error: "azure upstream " + upstream.status }, 502);
  let data;
  try { data = await upstream.json(); } catch (_) { return json({ error: "azure bad json" }, 502); }
  const translation = data && data[0] && data[0].translations && data[0].translations[0] && data[0].translations[0].text;
  if (!translation) return json({ error: "empty translation" }, 502);
  return json({ translation });
}

/* ---------------- /tts — ElevenLabs AI voice + FREE Google fallback ----------------
   Body: { text, voice_id? }  ->  audio/mpeg stream
   Order: ElevenLabs (if key + voice configured) -> Google Translate TTS (free, no key, no quota).
   The X-TTS-Source response header tells the client which engine produced the audio,
   so the offline audio pack can finish even when the ElevenLabs free quota runs out. */
const GOOGLE_TTS_MAX = 190; /* translate_tts hard limit is 200 chars */

async function googleTts(text) {
  const chunks = [];
  let rest = text;
  while (rest.length) {
    if (rest.length <= GOOGLE_TTS_MAX) { chunks.push(rest); break; }
    let cut = rest.lastIndexOf(" ", GOOGLE_TTS_MAX);
    if (cut < 50) cut = GOOGLE_TTS_MAX;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  const buffers = [];
  for (const c of chunks) {
    const u = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=th&q=" + encodeURIComponent(c);
    const r = await fetch(u, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "Referer": "https://translate.google.com/",
      },
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw new Error("google tts " + r.status);
    buffers.push(await r.arrayBuffer());
    if (chunks.length > 1) await new Promise((res) => setTimeout(res, 150));
  }
  const total = buffers.reduce((a, b) => a + b.byteLength, 0);
  const merged = new Uint8Array(total);
  let off = 0;
  for (const b of buffers) { merged.set(new Uint8Array(b), off); off += b.byteLength; }
  return merged;
}

async function tts(request, env) {
  let req;
  try { req = await request.json(); } catch (_) { return json({ error: "invalid JSON" }, 400); }
  const text = String(req && req.text || "").slice(0, 2000);
  if (!text) return json({ error: "text is required" }, 400);
  const voiceId = String((req && req.voice_id) || env.ELEVENLABS_VOICE_ID || "").trim();

  /* 1) ElevenLabs AI voice (only when key + voice are configured) */
  if (env.ELEVENLABS_API_KEY && voiceId) {
    try {
      const upstream = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + encodeURIComponent(voiceId), {
        method: "POST",
        headers: {
          "xi-api-key": env.ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
        signal: AbortSignal.timeout(30000),
      });
      if (upstream.ok) {
        return new Response(upstream.body, {
          status: 200,
          headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400", ...CORS, "X-TTS-Source": "elevenlabs" },
        });
      }
      /* quota_exceeded (401/402), rate limit (429), or any other error -> fall through to Google */
    } catch (_) { /* fall through to Google */ }
  }

  /* 2) Free fallback: Google Translate TTS (no key, no quota) */
  try {
    const mp3 = await googleTts(text);
    return new Response(mp3, {
      status: 200,
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400", ...CORS, "X-TTS-Source": "google" },
    });
  } catch (err) {
    return json({ error: "tts failed: " + (err && err.message || err) }, 502);
  }
}
