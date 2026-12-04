import { createClient } from "npm:@supabase/supabase-js@2";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const R = (b: string, s = 200) => new Response(b, { status: s, headers: CORS });

async function sha(t: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("glog-ip|" + t));
  return [...new Uint8Array(b)].slice(0, 10).map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return R("method", 405);
  let raw = "";
  try { raw = await req.text(); } catch { return R("bad", 400); }
  if (raw.length > 600) return R("big", 413);
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return R("bad", 400); }
  if (!b || typeof b !== "object" || Array.isArray(b)) return R("bad", 400);
  if (typeof b.sid !== "string" || typeof b.ev !== "string") return R("bad", 400);
  if (b.game != null && typeof b.game !== "string") return R("bad", 400);
  const game = b.game ? (b.game as string) : null;
  const stars = Number.isInteger(b.stars) ? (b.stars as number) : null; // غير صالح/غائب -> null كما كان
  const xff = (req.headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ip = await sha(req.headers.get("cf-connecting-ip") || xff[xff.length - 1] || "x");
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data, error } = await sb.rpc("game_log_write", { p_ip: ip, p_sid: b.sid, p_ev: b.ev, p_game: game, p_stars: stars !== null && stars >= 0 && stars <= 3 ? stars : null });
  if (error) return R("err", 503);
  if (data === "ok" || data === "dup") return R("ok");
  if (data === "bad") return R("bad", 400);
  return R("rate", 429); // rate | cap
});
