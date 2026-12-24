/* زاد بلا إنترنت — إدارة تجهيز الألعاب المجانية للعمل دون اتصال
   الفكرة: Service Worker يخدم الملفات من Cache Storage، وهذه الصفحة تنزّل الحزمة وتحذفها وتحدّثها. */
(() => {
  "use strict";
  const PACK = "zad-pack-", LS = "zad_off";
  const SECTIONS = [["a2", "🍼", "سنة إلى سنتين", 6], ["a3", "🧸", "3 سنوات", 7], ["a4", "🎈", "4 سنوات", 7], ["a5", "✏️", "5 سنوات", 8], ["a6", "🎒", "6 سنوات", 9], ["g1", "1️⃣", "الصف الأول", 13], ["g2", "2️⃣", "الصف الثاني", 14], ["g3", "3️⃣", "الصف الثالث", 14], ["g4", "4️⃣", "الصف الرابع", 12]];
  // التصميم المبسّط لصفحة «ألعابي المحمّلة». ‎?zdl=0 يعرض التصميم السابق، و‎?zdl=1 يفتح الصفحة مباشرة.
  const V2 = !/[?&]zdl=0\b/.test(location.search), OPEN = /[?&]zdl=1\b/.test(location.search);
  const $ = (s, r = document) => r.querySelector(s);
  const AD = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const mb = (b) => AD((b / 1048576).toFixed(b < 1048576 ? 2 : 1)).replace(".", "٫") + " ميجابايت";
  const conf = () => { try { return JSON.parse(localStorage.getItem(LS) || "{}"); } catch { return {}; } };
  const save = (o) => { try { localStorage.setItem(LS, JSON.stringify(Object.assign(conf(), o))); } catch {} };
  const supported = "serviceWorker" in navigator && "caches" in window;

  const S = { online: navigator.onLine, ver: null, man: null, state: "none" /* none | partial | ready | busy */, done: 0, total: 0, latest: null, err: "" };
  const base = new URL("./", location.href);
  const abs = (u) => new URL(u, base).href;

  async function packNames() { return (await caches.keys()).filter((n) => n.startsWith(PACK)); }
  async function readStatus() {
    if (!supported) { S.state = "none"; return; }
    const names = await packNames();
    if (!names.length) { S.state = S.state === "busy" ? "busy" : "none"; S.ver = null; return; }
    const name = names.sort().pop(), c = await caches.open(name);
    S.ver = name.slice(PACK.length);
    const done = !!(await c.match("zad-complete"));
    if (S.state !== "busy") S.state = done ? "ready" : "partial";
  }
  async function fetchManifest() {
    try { const r = await fetch("offline.json", { cache: "no-store" }); if (!r.ok) throw 0; S.man = await r.json(); S.latest = S.man.version; save({ man: S.man.version, size: S.man.total }); return S.man; } catch { return null; }
  }
  const updAvail = () => S.state === "ready" && S.latest && S.ver && S.latest !== S.ver;

  const VB = "https://zcnwzpevehudhnsuljdy.supabase.co/storage/v1/object/public/wiam/";
  async function vhash(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("hala1|" + t)); return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join(""); }
  async function voicePack() {
    try {
      const r = await fetch("_phrases.json", { cache: "no-cache" }); if (!r.ok) return;
      const list = await r.json(), vc = await caches.open("zad-voice"), q = list.slice();
      const w = async () => { while (q.length) { try { const u = VB + (await vhash(q.shift())) + ".mp3"; if (!(await vc.match(u))) { const x = await fetch(u); if (x.ok) await vc.put(u, x); } } catch {} } };
      await Promise.all(Array.from({ length: 4 }, w));
    } catch {}
  }
  async function download(isUpdate) {
    if (!supported || S.state === "busy") return;
    if (!navigator.onLine) { toast("نحتاج إنترنت لتجهيز الألعاب. جرّب عندما تتصل 🌐"); return; }
    const man = (await fetchManifest()) || S.man; if (!man) { toast("لم نتمكن من التجهيز الآن. حاول بعد قليل 🙏"); return; }
    S.state = "busy"; S.done = 0; S.total = man.files.length; S.err = ""; render();
    const name = PACK + man.version, oldNames = (await packNames()).filter((n) => n !== name);
    try {
      const c = await caches.open(name); await c.delete("zad-complete");
      const queue = man.files.slice(); let failed = 0;
      const worker = async () => {
        while (queue.length) {
          const f = queue.shift(), url = abs(f.u);
          if (await c.match(url)) { S.done++; tick(); continue; }
          let ok = false;
          for (let i = 0; i < 3 && !ok; i++) { try { const r = await fetch(url, { cache: "reload" }); if (r.ok) { await c.put(url, r); ok = true; } } catch {} }
          if (!ok) failed++; S.done++; tick();
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      if (failed) throw new Error("incomplete");
      await c.put("zad-complete", new Response(man.version));
      await Promise.all(oldNames.map((n) => caches.delete(n)));
      S.ver = man.version; S.state = "ready"; save({ ver: man.version, at: Date.now(), deleted: false });
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
      toast(isUpdate ? "تم تحديث الألعاب ✅" : "الألعاب جاهزة للعب بلا إنترنت ✈️");
      voicePack();
    } catch {
      S.state = "partial"; S.err = "لم يكتمل التنزيل. اضغط «أكمل التنزيل» عند توفر الإنترنت.";
      toast("لم يكتمل تجهيز الألعاب، سنكمله عندما يتحسن الاتصال 🙏");
    }
    render();
  }
  async function remove() {
    const names = await packNames(); await Promise.all(names.map((n) => caches.delete(n))); caches.delete("zad-voice");
    S.state = "none"; S.ver = null; save({ deleted: true }); toast("حُذفت ملفات الألعاب من الجهاز. تقدّمك محفوظ ✅"); render();
  }

  /* ---------- واجهة ---------- */
  let toastT = 0;
  function toast(msg) {
    const old = $(".zo-toast"); old && old.remove(); const t = document.createElement("div"); t.setAttribute("role", "status"); t.textContent = msg;
    // داخل لوحة الألعاب المحمّلة: رسالة عائمة فوق اللوحة. خارجها: سطر ثابت تحت الشريط العلوي لا يغطي البطاقات. داخل اللعبة: لا نقاطع الطفل.
    if ($("#zo-panel")) { t.className = "zo-toast"; document.body.appendChild(t); }
    else { const top = slotTop(); if (!top) return; t.className = "zo-toast zo-inl"; top.insertAdjacentElement("afterend", t); }
    clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 4200);
  }
  function summary() {
    if (!supported) return { cls: "", ic: "ℹ️", short: "متصفحك لا يدعم العمل بلا إنترنت", t: "هذا المتصفح لا يدعم الألعاب بلا إنترنت", d: "جرّب متصفحاً حديثاً مثل كروم أو سفاري." };
    if (S.state === "busy") return { cls: "", ic: "⏳", short: `نجهّز الألعاب ${AD(Math.round(S.done / Math.max(1, S.total) * 100))}٪`, t: "نجهّز الألعاب…", d: "لا تغلق الصفحة حتى ننتهي." };
    if (updAvail()) return { cls: "upd", ic: "🔄", short: "توجد تحديثات للألعاب", t: S.online ? "توجد تحديثات متاحة" : "ألعابك جاهزة", d: S.online ? "اضغط «حدّث الألعاب». تقدّمك ونجومك محفوظة." : "ستظهر التحديثات عند عودة الإنترنت." };
    if (S.state === "ready") return S.online ? { cls: "on", ic: "🟢", short: "متصل · الألعاب جاهزة بلا إنترنت", t: "متصل بالإنترنت", d: "ألعابك جاهزة، تستطيع اللعب في أي مكان بلا إنترنت ✈️" } : { cls: "off", ic: "✈️", short: "بلا إنترنت · الألعاب جاهزة", t: "لا يوجد إنترنت، لا بأس!", d: "ألعابك جاهزة وتعمل بلا إنترنت 🎈" };
    if (S.state === "partial") return { cls: "off", ic: "📥", short: "بقي تنزيل بعض الملفات", t: "التنزيل لم يكتمل", d: S.online ? "اضغط «أكمل التنزيل»." : "عندما يعود الإنترنت سنكمل التجهيز." };
    return S.online ? { cls: "", ic: "🟢", short: "متصل · جهّز الألعاب بلا إنترنت", t: "متصل بالإنترنت", d: "نزّل الألعاب مرة واحدة وتعلّم بعدها بلا إنترنت." } : { cls: "off", ic: "📡", short: "بلا إنترنت · نحتاج تجهيز الألعاب", t: "لا يوجد إنترنت الآن", d: "الألعاب تحتاج تجهيزاً لمرة واحدة عند توفر الإنترنت." };
  }
  const IL = (n) => `<img class="zo-il" src="../images/${n}.svg" alt="" width="22" height="22">`;
  const ICN = { "🔄": "gm/refresh", "⏳": "ill/clock", "📥": "gm/download", "🟢": "gm/plane", "✈️": "gm/plane", "📡": "ill/cloud", "ℹ️": "ill/bulb" };
  // مكان ثابت: الشريط العلوي للصفحة (ليس داخل اللعبة)
  function slotTop() { const a = $("#app"); return a && $(".top", a); }
  function stripOn() { return supported && (S.state === "busy" || updAvail() || S.state === "partial" || (S.state !== "ready" && !S.online)); }
  function place() {
    const top = slotTop(), p = $("#zo-pill"), st = $("#zo-strip");
    if (!top) { p && p.remove(); st && st.remove(); return; }
    if (p) { let d = $("#vmute", top); while (d && d.parentNode !== top) d = d.parentNode; if (p.parentNode !== top || (d && p.nextElementSibling !== d)) top.insertBefore(p, d || null); }
    if (st) { if (!stripOn()) st.remove(); else if (top.nextElementSibling !== st) top.insertAdjacentElement("afterend", st); }
  }
  function render() {
    document.body.dataset.zo = S.state === "ready" ? "ready" : "";
    const s = summary(), ic = IL(ICN[s.ic] || "gm/plane");
    let p = $("#zo-pill"); if (!p) { p = document.createElement("button"); p.id = "zo-pill"; p.type = "button"; p.onclick = openPanel; }
    p.className = s.cls; p.setAttribute("aria-label", s.short); p.innerHTML = `${ic}<span class="zo-sr">${s.short}</span>`;
    let st = $("#zo-strip");
    if (stripOn()) { if (!st) { st = document.createElement("button"); st.id = "zo-strip"; st.type = "button"; st.onclick = openPanel; } st.className = s.cls; st.innerHTML = `${ic}<span>${s.short}</span>${updAvail() && S.online ? "<b>حدّث</b>" : ""}`; }
    const top = slotTop(); if (top && st && stripOn() && !st.parentNode) top.insertAdjacentElement("afterend", st);
    if (top && !p.parentNode) top.appendChild(p);
    place();
    const b = $("#zo-banner"); if (b) bannerFill(b);
    if ($("#zo-panel")) panelFill();
  }
  function bannerFill(b) { const s = summary(); b.innerHTML = `<span class="zi">✈️</span><span><b>زاد بلا إنترنت</b><small>مع زاد، التعلّم يرافقك أينما ذهبت · ${s.short}</small></span><span class="zb">ألعابي المحمّلة</span>`; }
  function injectBanner() {
    const app = $("#app"); if (!app) return; const h = $(".hm-head", app);
    if (h && !$("#zo-banner", app)) { const b = document.createElement("button"); b.id = "zo-banner"; b.type = "button"; b.onclick = openPanel; bannerFill(b); h.insertAdjacentElement("afterend", b); }
  }
  function openPanel() {
    if ($("#zo-panel")) return; const d = document.createElement("div"); d.id = "zo-panel"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "ألعابي المحمّلة"); if (V2) d.className = "v2"; document.body.appendChild(d); document.body.style.overflow = "hidden";
    panelFill(); fetchManifest().then(() => { render(); });
  }
  function closePanel() { const d = $("#zo-panel"); d && d.remove(); document.body.style.overflow = ""; sheet = confirmDel = false; }
  let confirmDel = false, sheet = false;
  async function checkUpd() {
    if (!navigator.onLine) { toast("نحتاج إنترنت للبحث عن تحديث 🌐"); return; }
    await fetchManifest(); render();
    if (updAvail()) download(true); else toast("ألعابك محدّثة ✅");
  }
  const COLS = ["#F472B6", "#FB923C", "#14B8A6", "#8B5CF6", "#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#3B82F6"];
  function panelFill() {
    const d = $("#zo-panel"); if (!d) return; if (V2) return panelFill2(d); const s = summary(), size = S.man ? S.man.total : (conf().size || 0), ready = S.state === "ready", busy = S.state === "busy", part = S.state === "partial";
    const pct = Math.round(S.done / Math.max(1, S.total) * 100), off = S.online ? "" : "disabled";
    const main = busy ? "" : ready ? `<button class="zo-b" id="zo-do" ${off}>🔄 تحديث الألعاب</button><button class="zo-b g" id="zo-re" ${off}>🔁 إعادة التنزيل</button>` : `<button class="zo-b" id="zo-do" ${off}>${part ? "📥 أكمل التنزيل" : "📥 نزّل الألعاب"}</button>`;
    const del = (ready || part) && !busy ? `<button class="zo-b d" id="zo-del">🗑️ حذف الألعاب المحمّلة</button>` : "";
    const sub = ready ? `${AD(SECTIONS.length)} فئات · جاهزة بدون إنترنت` : busy ? "نجهّز الألعاب الآن…" : part ? "التنزيل لم يكتمل بعد" : "لم تُنزَّل الألعاب بعد";
    d.innerHTML = `<div class="zo-in"><div class="zo-top"><button class="zo-x" id="zo-close">‹ رجوع</button></div>
      <header class="zo-hd"><span class="zo-hi" aria-hidden="true">✈️</span><div><h1>ألعابي المحمّلة</h1><p>${sub}</p></div></header>
      <section class="zo-card"><div class="zo-st"><span class="zi" aria-hidden="true">${s.ic}</span><span class="zo-stt"><b>${s.t}</b><small>${s.d}</small></span></div>
        ${busy ? `<div class="zo-bar"><i style="width:${pct}%"></i></div><small class="zo-note">${AD(pct)}٪ · لا تغلق الصفحة</small>` : ""}
        ${S.err ? `<p class="zo-note">${S.err}</p>` : ""}
        <p class="zo-note">حجم الملفات: ${ready || part ? mb(size) : (size ? mb(size) : "حزمة صغيرة")}</p></section>
      <section class="zo-card"><h2>إدارة الألعاب</h2>
        ${confirmDel ? `<div class="zo-confirm">سنحذف ملفات الألعاب (${mb(size)}) من هذا الجهاز لتوفير المساحة. نجومك وتقدّمك لن تُحذف، ويمكنك تنزيل الألعاب مرة أخرى متى شئت.<div class="zo-btns"><button class="zo-b d" id="zo-del2">نعم، احذفها</button><button class="zo-b g" id="zo-no">لا، ابقِها</button></div></div>` : `<div class="zo-btns">${main}${del}</div>`}</section>
      <h2 class="zo-h2">فئات الألعاب</h2>
      <div class="zo-grid">${SECTIONS.map(([id, e, n, c], i) => `<article class="zo-gc" style="--c:${COLS[i % COLS.length]}"><span class="zo-ge" aria-hidden="true">${e}</span><span class="zo-gt"><b>${id[0] === "a" ? "ألعاب عمر " : "ألعاب "}${n}</b><span class="zo-chip ${ready ? "ok" : "no"}">${ready ? "جاهزة بدون إنترنت ✓" : "تحتاج تنزيل"}</span><small>${c === 1 ? "لعبة واحدة" : c === 2 ? "لعبتان" : AD(c) + (c > 10 ? " لعبة" : " ألعاب")}</small></span><button class="zo-play" data-p="${id}">▶ تشغيل</button></article>`).join("")}</div>
      <section class="zo-card"><h2>معلومات مفيدة</h2><p class="zo-note">• ملفات الألعاب مشتركة بين كل الأعمار والصفوف، لذلك تُنزَّل وتُحذف معاً.<br>• تقدّمك ونجومك محفوظة على هذا الجهاز حتى بعد حذف الملفات.<br>• للحصول على أفضل تجربة أضف الموقع إلى الشاشة الرئيسية من قائمة المتصفح.<br>• التحديثات لا تُنزَّل إلا بموافقتك.</p></section></div>`;
    $("#zo-close", d).onclick = closePanel;
    const q = (id, fn) => { const b = $(id, d); b && (b.onclick = fn); };
    q("#zo-do", () => (ready && !updAvail() ? checkUpd() : download(updAvail()))); q("#zo-re", () => download(false));
    q("#zo-del", () => { confirmDel = true; panelFill(); }); q("#zo-no", () => { confirmDel = false; panelFill(); }); q("#zo-del2", () => { confirmDel = false; remove(); });
    d.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => play(b.dataset.p)));
  }
  /* ---------- التصميم المبسّط ---------- */
  const PIC = { a2: "a2_stack", a3: "a3_shapes", a4: "a4_letters", a5: "a5_think", a6: "a6_math", g1: "g1_arabic", g2: "g1_math", g3: "g1_science", g4: "g1_think" };
  const games = (c) => c === 1 ? "لعبة واحدة" : c === 2 ? "لعبتان" : c + (c > 10 ? " لعبة" : " ألعاب");
  const mb2 = (b) => (b / 1048576).toFixed(b < 1048576 ? 2 : 1) + " ميجابايت";
  // تأكيد ولي الأمر قبل الحذف: رمز ولي الأمر إن وُجد، وإلا عملية ضرب (بنفس طريقة «منطقة ولي الأمر»)
  async function pinHash(p) { try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("zad-parent|" + p)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); } catch { let h = 0; for (const c of "zad-parent|" + p) h = (h * 31 + c.charCodeAt(0)) | 0; return "x" + h; } }
  function parentGate(go) {
    let pin = ""; try { pin = localStorage.getItem("zad_ppin") || ""; } catch {}
    const a = 11 + Math.floor(Math.random() * 9), b = 3 + Math.floor(Math.random() * 7), o = document.createElement("div");
    o.className = "zpd-gate";
    o.innerHTML = `<div class="zpd-gb" role="dialog" aria-modal="true" aria-label="تأكيد ولي الأمر"><h2>تأكيد ولي الأمر</h2><p>${pin ? "اكتب رمز ولي الأمر المكوّن من 4 أرقام" : `اكتب ناتج: <b dir="ltr">${a} × ${b}</b>`}</p><input class="zpd-in" id="zpdq" type="password" inputmode="numeric" autocomplete="off" maxlength="4" dir="ltr" aria-label="${pin ? "رمز ولي الأمر" : "الناتج"}"><p class="zpd-err" role="alert"></p><div class="zpd-gr"><button class="zpd-btn" id="zpdok">تأكيد</button><button class="zpd-btn alt" id="zpdx">إلغاء</button></div></div>`;
    document.body.appendChild(o);
    const q = $("#zpdq", o);
    const ok = async () => {
      const v = q.value.trim().replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c));
      if (pin ? (await pinHash(v)) === pin : v !== "" && +v === a * b) { o.remove(); go(); } else { $(".zpd-err", o).textContent = pin ? "الرمز غير صحيح" : "الإجابة غير صحيحة"; q.value = ""; q.focus(); }
    };
    $("#zpdok", o).onclick = ok; q.onkeydown = (e) => { e.key === "Enter" && ok(); }; $("#zpdx", o).onclick = () => o.remove(); q.focus();
  }
  function panelFill2(d) {
    const s = summary(), size = S.man ? S.man.total : (conf().size || 0), ready = S.state === "ready", busy = S.state === "busy", part = S.state === "partial";
    const pct = Math.round(S.done / Math.max(1, S.total) * 100), off = S.online ? "" : "disabled", upd = updAvail() && S.online;
    const strip = busy ? `<div class="v2-strip col"><small class="zo-note">${pct}% · لا تغلق الصفحة</small><div class="zo-bar"><i style="width:${pct}%"></i></div></div>`
      : upd ? `<div class="v2-strip"><span>يوجد تحديث</span><button data-a="dl">حدّث</button></div>`
      : !ready && supported ? `<div class="v2-strip"><span>${part ? "التنزيل لم يكتمل" : S.online ? "الألعاب غير منزّلة" : "لا يوجد إنترنت للتنزيل"}</span><button data-a="dl" ${off}>${part ? "أكمل" : "نزّل"}</button></div>` : "";
    const main = busy ? "" : ready ? `<button class="zo-b" data-a="check" ${off}>تحديث الألعاب</button><button class="zo-b g" data-a="re" ${off}>إعادة التنزيل</button>` : `<button class="zo-b" data-a="dl" ${off}>${part ? "أكمل التنزيل" : "نزّل الألعاب"}</button>`;
    const del = (ready || part) && !busy ? `<button class="zo-b d" data-a="del">حذف الألعاب المحمّلة</button>` : "";
    const sheetHtml = !sheet ? "" : `<div class="v2-veil" data-a="shut"></div><section class="v2-sheet" role="dialog" aria-label="للوالدين"><div class="v2-sh"><h2>للوالدين</h2><button class="v2-btn" data-a="shut">إغلاق</button></div>
      <p class="v2-st"><b>${s.t}</b><br>${s.d}</p>${S.err ? `<p class="v2-st">${S.err}</p>` : ""}
      <p class="v2-st">حجم الملفات: ${size ? mb2(size) : "حزمة صغيرة"}</p>
      ${confirmDel ? `<div class="zo-confirm">سنحذف ملفات الألعاب (${mb2(size)}) من هذا الجهاز. نجومك وتقدّمك لن تُحذف.<div class="zo-btns"><button class="zo-b d" data-a="del2">نعم، احذفها</button><button class="zo-b g" data-a="no">لا، ابقِها</button></div></div>` : `<div class="zo-btns">${main}${del}</div>`}
      <p class="v2-st sm">• الملفات مشتركة بين كل الأعمار، فتُنزَّل وتُحذف معاً.<br>• النجوم والتقدّم محفوظة حتى بعد الحذف.<br>• أضف الموقع إلى الشاشة الرئيسية لتجربة أفضل.<br>• التحديثات لا تُنزَّل إلا بموافقتك.</p></section>`;
    const owl = document.getElementById("zas-btn") ? `<button class="v2-owl" data-a="owl" aria-label="مساعد بومة زاد"><img src="../images/zad/1f989.webp" alt="" width="30" height="30"></button>` : "";
    const mark = ready ? `<i class="v2-ok" role="img" aria-label="جاهزة بدون إنترنت"></i>` : `<i class="v2-ok no" role="img" aria-label="تحتاج تنزيل"></i>`;
    d.innerHTML = `<div class="zo-in"><header class="v2-top"><button class="v2-btn" data-a="back">‹ رجوع</button><h1>ألعابي المحمّلة</h1>${owl}<button class="v2-btn" data-a="par">للوالدين</button></header>${strip}
      <div class="v2-grid">${SECTIONS.map(([id, , n, c], i) => `<button class="v2-card" data-p="${id}" style="--c:${COLS[i % COLS.length]}">${mark}<img src="../images/zad/h/${PIC[id]}.webp" alt="" width="80" height="52"><b>${n}</b><small>${games(c)}</small></button>`).join("")}</div></div>${sheetHtml}`;
    const act = {
      back: closePanel, par: () => { sheet = true; panelFill(); }, shut: () => { sheet = confirmDel = false; panelFill(); },
      owl: () => { const b = document.getElementById("zas-btn"); b && b.click(); },
      dl: () => download(updAvail()), check: () => (updAvail() ? download(true) : checkUpd()), re: () => download(false),
      del: () => parentGate(() => { confirmDel = true; panelFill(); }), no: () => { confirmDel = false; panelFill(); }, del2: () => { confirmDel = false; remove(); }
    };
    d.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => act[b.dataset.a]()));
    d.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => play(b.dataset.p)));
  }
  async function play(id) {
    closePanel();
    if (window.__zadStage) { window.__zadStage(id); return; }
    for (let i = 0; i < 5; i++) {
      const c = $(`.catcard[data-c="${id}"]`); if (c) { c.click(); return; }
      const bk = $("#back"); if (!bk) return; bk.click(); await new Promise((r) => setTimeout(r, 600));
    }
  }
  function tick() { const f = $("#zo-panel .zo-bar i"); const p = $("#zo-pill span"); const pct = Math.round(S.done / Math.max(1, S.total) * 100); if (f) { f.style.width = pct + "%"; const n = $("#zo-panel .zo-note"); n && (n.textContent = AD(pct) + "٪ · لا تغلق الصفحة"); } if (p) p.textContent = `نجهّز الألعاب ${AD(pct)}٪`; const q = $("#zo-strip span"); if (q) q.textContent = `نجهّز الألعاب ${AD(pct)}٪`; }

  /* ---------- الاتصال ---------- */
  function setOnline(v) {
    if (S.online === v) return; S.online = v; render();
    if (v) {
      toast(S.state === "ready" ? "عاد الإنترنت 🌐" : "عاد الإنترنت، لنجهّز الألعاب 🌐");
      fetchManifest().then(() => { render(); autoPrepare(); }); navigator.serviceWorker && navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage("flush");
    } else toast(S.state === "ready" ? "لا يوجد إنترنت، لا بأس! ألعابك جاهزة 🎈" : "لا يوجد إنترنت الآن 📡");
  }
  addEventListener("online", () => setOnline(true)); addEventListener("offline", () => setOnline(false));

  function autoPrepare() {
    if (!supported || !navigator.onLine || S.state === "busy" || S.state === "ready" || conf().deleted) return;
    const c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ""))) return;
    download(false);
  }

  async function init() {
    if (supported) {
      try { await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready; } catch {}
    }
    await readStatus(); render(); if (OPEN) openPanel();
    new MutationObserver(() => { injectBanner(); render(); }).observe($("#app"), { childList: true }); injectBanner();
    if (navigator.onLine) { await fetchManifest(); await readStatus(); render(); setTimeout(autoPrepare, 1500); }
    window.__zo = { S, download, remove, readStatus, render, openPanel };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
