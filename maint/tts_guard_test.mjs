// اختبار محاكاة لحماية wiam-tts: لا يتصل بـ Supabase ولا ElevenLabs ولا يستهلك رصيدًا.
// التشغيل: node --experimental-strip-types maint/tts_guard_test.mjs
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const USERS = {
  "tok-admin": { id: "admin-1", app_metadata: {} },
  "tok-family": { id: "fam-1", app_metadata: {}, user_metadata: {} },
  "tok-fake-flag": { id: "fam-2", app_metadata: {}, user_metadata: { tts_allowed: true } },
  "tok-approved": { id: "ok-1", app_metadata: { tts_allowed: true } },
};
let paid = 0, reserved = 0, stored = new Set(), adminDown = false;
globalThis.createClient = () => ({
  auth: { getUser: async (t) => USERS[t] ? { data: { user: USERS[t] }, error: null } : { data: { user: null }, error: { message: "invalid JWT" } } },
  from: () => ({ select: () => ({ eq: (_c, id) => ({ maybeSingle: async () => adminDown ? { data: null, error: {} } : { data: id === "admin-1" ? { id } : null, error: null } }) }) }),
  rpc: (n) => { if (n === "wiam_tts_reserve") reserved++; return Promise.resolve({ data: "ok", error: null }); },
  storage: { from: () => ({ upload: async (p) => { stored.add(p); return { error: null }; } }) },
});
globalThis.fetch = async (u, o = {}) => {
  if (o.method === "HEAD") return new Response(null, { status: stored.has(String(u).split("/").pop()) ? 200 : 404 });
  if (String(u).startsWith("https://api.elevenlabs.io/")) { paid++; return new Response(new Uint8Array(8)); }
  throw new Error("unexpected " + u);
};
async function load(file) {
  let handler;
  globalThis.Deno = { serve: (h) => (handler = h), env: { get: (k) => ({ SUPABASE_URL: "https://mock.local", SUPABASE_SERVICE_ROLE_KEY: "s", ELEVENLABS_API_KEY: "mock" })[k] } };
  const src = readFileSync(file, "utf8").replace(/^import .*$/m, "const createClient = globalThis.createClient;");
  const out = join(mkdtempSync(join(tmpdir(), "tts-")), "f.ts");
  writeFileSync(out, src);
  await import(pathToFileURL(out).href);
  return handler;
}
let n = 0, fail = 0;
async function call(h, token, text) {
  const before = paid;
  const headers = { "content-type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const r = await h(new Request("https://mock.local/f", { method: "POST", headers, body: JSON.stringify({ text }) }));
  return { status: r.status, paid: paid - before, body: await r.json() };
}
const CASES = [
  ["زائر بلا رمز", "", 401, 0],
  ["زائر بمفتاح الموقع العام", "anon-public-key", 401, 0],
  ["رمز مزوّر", "forged.token.value", 401, 0],
  ["حساب أسرة غير مصرّح", "tok-family", 403, 0],
  ["حساب يضيف الصلاحية لنفسه", "tok-fake-flag", 403, 0],
  ["حساب منحه المالك الصلاحية", "tok-approved", 200, 1],
  ["المدير", "tok-admin", 200, 1],
];
for (const [label, file] of [["قبل (v8)", "maint/sql/wiam-tts.v8.ts"], ["بعد (v9)", "maint/sql/wiam-tts.v9.ts"]]) {
  const h = await load(file); stored = new Set();
  console.log("\n== " + label);
  for (const [name, tok, status, cost] of CASES) {
    const r = await call(h, tok, "جملة " + ++n);
    const after = label.startsWith("بعد");
    const ok = !after || (r.status === status && r.paid === cost);
    if (!ok) fail++;
    console.log(`${after ? (ok ? "PASS" : "FAIL") : "    "} ${name}: ${r.status} · طلبات مدفوعة ${r.paid}`);
  }
  if (label.startsWith("بعد")) {
    const made = await call(h, "tok-admin", "مقطع مخزن"); const got = await call(h, "", "مقطع مخزن");
    const c1 = made.paid === 1 && got.status === 200 && got.paid === 0 && got.body.cached === true;
    adminDown = true; const d = await call(h, "tok-family", "عطل"); adminDown = false;
    const c2 = d.status === 503 && d.paid === 0;
    const r0 = reserved; await call(h, "", "بلا حجز"); const c3 = reserved === r0;
    for (const [name, ok] of [["الزائر يسمع المقطع المخزن مجانًا", c1], ["تعطل فحص الصلاحية يمنع التوليد", c2], ["الرفض لا يستهلك حدود الاستخدام", c3]]) { if (!ok) fail++; console.log((ok ? "PASS " : "FAIL ") + name); }
  }
}
// ——— الموقع: من يستدعي الدالة من المتصفح؟ ———
{
  const src = readFileSync("games/games.js", "utf8");
  const zurlSrc = src.split("\n").find((l) => l.startsWith("function zurl("));
  console.log("\n== الموقع (games.js)");
  for (const [name, token, expected] of [["زائر: لا يستدعي خدمة التوليد", null, 0], ["حساب مسجّل: يرسل رمزه للخادم", "tok-admin", 1]]) {
    const calls = [];
    const zurl = new Function("ZVC", "ZSB", "zhx", "zsbf", "ztok", "fetch", "navigator", "window", "URL", zurlSrc + ";return zurl")(
      new Map(), "https://mock.local", async () => "h", async (p, o) => { calls.push(o.tok); return {}; }, async () => token,
      async () => ({ ok: false }), { onLine: true }, {}, URL);
    const out = await zurl("جملة");
    const ok = calls.length === expected && out === null && (!expected || calls[0] === token);
    if (!ok) fail++; console.log((ok ? "PASS " : "FAIL ") + name);
  }
}
console.log(fail ? `\n${fail} FAIL` : "\nكل الاختبارات نجحت");
process.exit(fail ? 1 : 0);
