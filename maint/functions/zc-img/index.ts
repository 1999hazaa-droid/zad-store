// صور «مسابقاتي»: المخزن خاص، ولا يُقرأ ولا يُكتب إلا من هنا. ما تظهر صورة للمشاركين قبل موافقة المدير.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL") ?? "";
function envKey(jsonName: string, legacy: string): string {
  try {
    const all = JSON.parse(Deno.env.get(jsonName) || "{}");
    const v = all?.default ?? Object.values(all || {}).find((x) => typeof x === "string" && x);
    if (typeof v === "string" && v) return v;
  } catch { /* legacy */ }
  return Deno.env.get(legacy) || "";
}
const SECRET = envKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
const PUBLIC = envKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
const db = createClient(URL_, SECRET, { auth: { persistSession: false } });
const BUCKET = "zc-uploads", MAX = 300 * 1024, SIDE = 1600;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const sha = async (s: string) => "\\x" + Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, "0")).join("");
const isId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);
const isKey = (v: unknown): v is string => typeof v === "string" && /^[0-9A-HJKMNP-TV-Z]{16}$/.test(v);

/* يتأكد من محتوى JPEG نفسه، ويحذف كل البيانات الوصفية (الموقع، الجهاز، التعليقات) وأي شيء بعد نهاية الصورة */
export function cleanJpeg(b: Uint8Array): Uint8Array | null {
  if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const out: Uint8Array[] = [b.subarray(0, 2)];
  let i = 2, sized = false;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; }
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2 || i + 2 + len > b.length) return null;
    if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
      const h = (b[i + 5] << 8) | b[i + 6], w = (b[i + 7] << 8) | b[i + 8];
      if (!w || !h || w > SIDE || h > SIDE) return null;
      sized = true;
    }
    if (m === 0xda) {
      let j = i + 2 + len;
      while (j + 1 < b.length && !(b[j] === 0xff && b[j + 1] === 0xd9)) j++;
      if (!sized || j + 1 >= b.length) return null;
      out.push(b.subarray(i, j + 2));
      const all = new Uint8Array(out.reduce((n, p) => n + p.length, 0));
      let at = 0;
      for (const p of out) { all.set(p, at); at += p.length; }
      return all;
    }
    if (!(m >= 0xe1 && m <= 0xef) && m !== 0xfe) out.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  return null;
}

async function file(id: string) {
  const r = await db.storage.from(BUCKET).download(id + ".jpg");
  return r.data ? new Uint8Array(await r.data.arrayBuffer()) : null;
}
const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

async function isAdmin(req: Request) {
  const auth = req.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S{20,}$/.test(auth)) return false;
  const u = createClient(URL_, PUBLIC, { auth: { persistSession: false }, global: { headers: { Authorization: auth } } });
  const r = await u.rpc("is_admin");
  return r.data === true;
}
const since = (ms: number) => new Date(Date.now() - ms).toISOString();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (req.method === "GET") {
      const id = new URL(req.url).searchParams.get("id");
      if (!isId(id)) return json({ error: "gone" }, 404);
      const row = await db.from("zc_images").select("status").eq("id", id).maybeSingle();
      if (row.data?.status !== "approved") return json({ error: "gone" }, 404);
      const bytes = await file(id);
      if (!bytes) return json({ error: "gone" }, 404);
      return new Response(bytes, { headers: { ...cors, "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=300" } });
    }
    if (req.method !== "POST") return json({ error: "method" }, 405);
    if (Number(req.headers.get("content-length") || 0) > MAX * 2) return json({ error: "too_big" }, 413);
    const body = await req.json().catch(() => ({}));
    const ip = await sha((req.headers.get("x-forwarded-for") || "").split(",")[0].trim());

    if (body.action === "upload") {
      if (!isKey(body.key) || typeof body.data !== "string") return json({ error: "bad_data" }, 400);
      if (body.data.length > MAX * 1.4) return json({ error: "too_big" }, 413);
      let raw: Uint8Array;
      try { raw = Uint8Array.from(atob(body.data), (c) => c.charCodeAt(0)); } catch { return json({ error: "bad_image" }, 400); }
      const clean = cleanJpeg(raw);
      if (!clean || clean.length > MAX) return json({ error: "bad_image" }, 400);
      const count = async (f: (q: any) => any) => (await f(db.from("zc_images").select("id", { count: "exact", head: true }))).count ?? 1e9;
      if (await count((q) => q.eq("ip", ip).gt("created_at", since(3600e3))) >= 30 ||
          await count((q) => q.gt("created_at", since(3600e3))) >= 200 ||
          await count((q) => q.neq("status", "rejected")) >= 3000) return json({ error: "slow_down" }, 429);
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
      const up = await db.storage.from(BUCKET).upload(id + ".jpg", clean, { contentType: "image/jpeg" });
      if (up.error) return json({ error: "server" }, 500);
      const ins = await db.from("zc_images").insert({ id, key_hash: await sha(body.key), bytes: clean.length, ip });
      if (ins.error) { await db.storage.from(BUCKET).remove([id + ".jpg"]); return json({ error: "server" }, 500); }
      return json({ code: "my_" + id, status: "pending" });
    }

    if (body.action === "mine") {
      if (!isKey(body.key) || !isId(body.id)) return json({ error: "gone" }, 404);
      const row = await db.from("zc_images").select("status").eq("id", body.id).eq("key_hash", await sha(body.key)).maybeSingle();
      if (!row.data) return json({ error: "gone" }, 404);
      const bytes = row.data.status === "rejected" ? null : await file(body.id);
      return json({ status: row.data.status, data: bytes ? b64(bytes) : null });
    }

    if (body.action === "clean") {
      if (!isKey(body.key)) return json({ error: "bad_data" }, 400);
      const r = await db.rpc("zc_img_orphans", { p_key: body.key });
      const ids = ((r.data || []) as unknown[]).map(String).filter(isId).slice(0, 50);
      if (ids.length) {
        await db.storage.from(BUCKET).remove(ids.map((i) => i + ".jpg"));
        await db.from("zc_images").delete().in("id", ids);
      }
      return json({ removed: ids.length });
    }

    /* الإبلاغ يخفي الصورة فوراً إلى أن يراجعها المدير */
    if (body.action === "report") {
      if (!isId(body.id)) return json({ error: "gone" }, 404);
      const row = await db.from("zc_images").select("reports,status").eq("id", body.id).maybeSingle();
      if (row.data?.status === "approved") await db.from("zc_images").update({ status: "pending", reports: row.data.reports + 1 }).eq("id", body.id);
      return json({ ok: true });
    }

    if (body.action === "pending" || body.action === "review") {
      if (!(await isAdmin(req))) return json({ error: "not_admin" }, 403);
      if (body.action === "review") {
        if (!isId(body.id) || typeof body.ok !== "boolean") return json({ error: "bad_data" }, 400);
        if (!body.ok) await db.storage.from(BUCKET).remove([body.id + ".jpg"]);
        const r = await db.from("zc_images").update({ status: body.ok ? "approved" : "rejected", reviewed_at: new Date().toISOString() }).eq("id", body.id).neq("status", "rejected");
        return r.error ? json({ error: "server" }, 500) : json({ ok: true });
      }
      const rows = await db.from("zc_images").select("id,reports,created_at").eq("status", "pending").order("reports", { ascending: false }).order("created_at").limit(20);
      const total = (await db.from("zc_images").select("id", { count: "exact", head: true }).eq("status", "pending")).count ?? 0;
      const items = [];
      for (const x of rows.data || []) { const bytes = await file(x.id); items.push({ ...x, data: bytes ? b64(bytes) : null }); }
      return json({ items, total });
    }
    return json({ error: "bad_data" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "server" }, 500);
  }
});
