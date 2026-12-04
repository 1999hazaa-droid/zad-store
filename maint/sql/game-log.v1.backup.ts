// نسخة احتياطية من game-log v1 قبل الصيانة الأمنية 2 (للتراجع: انشرها بـ verify_jwt=false)
import { createClient } from "npm:@supabase/supabase-js@2";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const EV = new Set(["open", "start", "finish", "cta"]);
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  try {
    const b = await req.json();
    const sid = String(b.sid ?? "").slice(0, 24), ev = String(b.ev ?? ""), game = String(b.game ?? "").slice(0, 24);
    const stars = Number.isInteger(b.stars) && b.stars >= 0 && b.stars <= 3 ? b.stars : null;
    if (!sid || !EV.has(ev)) return new Response("bad", { status: 400, headers: CORS });
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await sb.from("game_events").insert({ sid, ev, game: game || null, stars });
    return new Response("ok", { headers: CORS });
  } catch { return new Response("err", { status: 400, headers: CORS }); }
});
