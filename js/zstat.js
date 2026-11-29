/* عدّادات استخدام مجمّعة ومجهولة: لا كوكيز ولا معرّفات ولا IP ولا أسماء. ترسل نوع الحدث ومعرّف المحتوى فقط
   إلى دالة stat_hit في قاعدة بيانات الموقع نفسها. تُحتسب الصفحة مرة واحدة لكل جلسة تصفّح، وتحترم «عدم التتبع». */
(function () {
"use strict";
var W = window, D = document;
if (W.zstat) return;
if (navigator.doNotTrack === "1" || W.doNotTrack === "1") { W.zstat = { hit: function () {} }; return; }
var U = "https://zcnwzpevehudhnsuljdy.supabase.co/rest/v1/rpc/stat_hit";
var K = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjbnd6cGV2ZWh1ZGhuc3VsamR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwNDc4MDIsImV4cCI6MjEwNzYyMzgwMn0.WNr3b4xybHT7bb7Z0lnDHJq3QimA5-Ds9x-Pwic5840";
function seen(key) { try { var m = JSON.parse(sessionStorage.getItem("zad.st") || "{}"); if (m[key]) return true; m[key] = 1; sessionStorage.setItem("zad.st", JSON.stringify(m)); } catch (e) { /* بلا تخزين: يُحتسب مرة لهذه الصفحة */ } return false; }
function hit(kind, item) {
  item = String(item || ""); if (!kind || seen(kind + "|" + item)) return;
  try { fetch(U, { method: "POST", headers: { apikey: K, "Content-Type": "application/json" }, body: JSON.stringify({ k: kind, i: item }), keepalive: true }).catch(function () {}); } catch (e) { /* */ }
}
W.zstat = { hit: hit };
var p = location.pathname.replace(/\/+$/, "/"), q = new URLSearchParams(location.search);
var SEC = { "/library/": "library", "/learning-files/": "files", "/games/": "games" };
var RES = { "/bank/play/": ["bank", "s"], "/activities/view/": ["acts", "a"], "/stories/read/": ["stories", "s"], "/values/play/": ["val", "s"], "/explore/play/": ["exp", "s"], "/videos/play/": ["vid", "s"], "/quizzes/quiz/": ["quiz", "q"] };
Object.keys(SEC).forEach(function (k) { if (p.slice(-k.length) === k) hit("section", SEC[k]); });
Object.keys(RES).forEach(function (k) { if (p.slice(-k.length) === k) { var v = q.get(RES[k][1]); if (v) hit("resource_open", RES[k][0] + ":" + v); } });
})();
