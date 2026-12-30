import { createClient } from "npm:@supabase/supabase-js@2";

const VOICE = "2aVe3IK7dgUBaUTdfarw"; // Hala
const MAXLEN = 90;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, authorization, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const BUSY = "النطق غير متاح مؤقتًا، جرّب بعد قليل.";

async function sha(t: string, salt = "hala1|", n = 12) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + t));
  return [...new Uint8Array(b)].slice(0, n).map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return J({ error: "method" }, 405);

  // حجم الجسم وصحة JSON والنوع
  let raw = "";
  try { raw = await req.text(); } catch { return J({ error: "bad" }, 400); }
  if (raw.length > 1000) return J({ error: "big" }, 413);
  let text: unknown;
  try { text = JSON.parse(raw)?.text; } catch { return J({ error: "bad" }, 400); }
  if (typeof text !== "string") return J({ error: "bad" }, 400);
  text = text.replace(/\s+/g, " ").trim();
  const t = text as string;
  if (!t || t.length > MAXLEN) return J({ error: "len" }, 400);
  if (!/^[؀-ۿA-Za-z0-9 ،؟.!?,'\-]+$/.test(t)) return J({ error: "chars" }, 400);

  const url = Deno.env.get("SUPABASE_URL")!;
  const sb = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const path = (await sha(t)) + ".mp3";
  const pub = `${url}/storage/v1/object/public/wiam/${path}`;

  // المخزن مؤقتًا لا يكلّف شيئًا
  const head = await fetch(pub, { method: "HEAD" });
  if (head.ok) return J({ url: pub, cached: true });

  // v9: التوليد المدفوع للمدير أو لحساب منحه المالك الصلاحية (app_metadata.tts_allowed) فقط.
  // المقاطع المخزّنة أعلاه تبقى للجميع. app_metadata لا يستطيع المستخدم تعديلها.
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return J({ error: "auth", msg: BUSY }, 401);
  const { data: who, error: ue } = await sb.auth.getUser(token);
  if (ue || !who?.user) return J({ error: "auth", msg: BUSY }, 401);
  if (who.user.app_metadata?.tts_allowed !== true) {
    const { data: adm, error: ae } = await sb.from("admin_users").select("id").eq("id", who.user.id).maybeSingle();
    if (ae) return J({ error: "gate", msg: BUSY }, 503);
    if (!adm) return J({ error: "not_allowed", msg: BUSY }, 403);
  }

  const key = (Deno.env.get("ELEVENLABS_API_KEY") || "").trim();
  if (!key) return J({ error: "nokey", msg: BUSY }, 503);

  // العميل: ترويسة Cloudflare إن وُجدت، وإلا آخر عنصر في x-forwarded-for (الأول قابل للتزوير). تُخزَّن مجزّأة لا خام.
  const xff = (req.headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ipRaw = req.headers.get("cf-connecting-ip") || xff[xff.length - 1] || "x";
  const ip = await sha(ipRaw, "wiam-ip|", 10);

  // حجز ذري في قاعدة البيانات: حدود لكل عميل (4/دقيقة، 20/ساعة) وسقوف عالمية (300 توليد و12000 حرف/يوم، 80000 حرف/30 يومًا)
  const { data: gate, error: ge } = await sb.rpc("wiam_tts_reserve", { p_ip: ip, p_chars: t.length });
  if (ge) return J({ error: "gate", msg: BUSY }, 503); // عند تعذّر التحقق: نرفض (آمن افتراضيًا)
  if (gate !== "ok") return J({ error: gate, msg: BUSY }, 429);
  if (Math.random() < 0.02) sb.rpc("wiam_log_purge").then(() => {}, () => {});

  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({ text: t, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.75, similarity_boost: 0.7, style: 0.1, use_speaker_boost: false, speed: 0.9 } }),
  });
  if (!r.ok) return J({ error: "tts", status: r.status, msg: BUSY }, 502);
  const buf = new Uint8Array(await r.arrayBuffer());
  const up = await sb.storage.from("wiam").upload(path, buf, { contentType: "audio/mpeg", upsert: true });
  if (up.error) return J({ error: "store", msg: BUSY }, 500);
  return J({ url: pub, cached: false });
});
