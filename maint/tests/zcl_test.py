#!/usr/bin/env python3
"""صلاحيات وعزل دوال الفصل الجماعي على القاعدة المحلية: sh maint/tests/zcl_db.sh && python3 maint/tests/zcl_test.py"""
import json, sys
import psycopg2
c = psycopg2.connect(host="127.0.0.1", port=5499, user="postgres", dbname="postgres"); c.autocommit = True
q = c.cursor(); bad = []
def run(sql, *a):
    q.execute(sql, a); return q.fetchone()[0] if q.description else None
def ok(cond, msg):
    if not cond: bad.append(msg)
def f(name, *a):
    return run("select public.%s(%s)" % (name, ",".join(["%s"] * len(a))), *[json.dumps(x) if isinstance(x, (dict, list)) else x for x in a])
run("delete from private.zcl_events"); run("delete from private.zcl_rooms")
run("set role anon")
for t in ("zcl_rooms", "zcl_players", "zcl_items", "zcl_answers"):
    try: run("select count(*) from private." + t); bad.append("anon يقرأ " + t)
    except psycopg2.Error: pass
A, B = f("zcl_create"), f("zcl_create")
s1, s2, other = f("zcl_join", A["code"], "سالم"), f("zcl_join", A["code"], "غبي"), f("zcl_join", B["code"], "علي")
ok(s2["name"].startswith("طالب"), "اسم غير لائق قُبل")
ok(f("zcl_join", A["code"], "  ")["error"] == "name", "اسم فارغ")
line = {"t": "path", "c": "#000", "p": [[1, 1, 3], [9, 9, 3]]}
put = lambda i, d: [{"id": i, "d": d}]
ok(f("zcl_ops", s1["token"], put("stud0001", line), None, None)["error"] == "forbidden", "طالب بلا إذن كتب")
f("zcl_ops", A["token"], put("teach001", line), 800, 600)
ok(f("zcl_host", s1["token"], "end", None, None)["error"] == "forbidden", "طالب أنهى الفصل")
ok(f("zcl_host", B["token"], "allow", f("zcl_state", A["token"], 0)["players"][0]["id"], None).get("ok") and not f("zcl_state", s1["token"], 0)["me"]["allowed"], "معلم فصل آخر منح إذنًا")
pid = f("zcl_state", A["token"], 0)["players"][0]["id"]
f("zcl_host", A["token"], "allow", pid, None)
r = f("zcl_ops", s1["token"], [{"id": "teach001", "d": None}, {"id": "stud0001", "d": line}, {"id": "stud0002", "d": {"t": "text", "str": "مرحبا", "x": 1, "y": 1, "s": 20, "c": "#000"}}], None, None)
ok(r["skipped"] == 2, "طالب حذف عنصر المعلم أو كتب نصًا: %s" % r)
seq = f("zcl_state", A["token"], 0)["seq"]
f("zcl_ops", s1["token"], put("stud0001", line), None, None); ok(f("zcl_state", A["token"], 0)["seq"] == seq, "إعادة الإرسال كررت العنصر")
ok(len(f("zcl_state", A["token"], 0)["items"]) == 2, "عدد العناصر")
ok(f("zcl_state", other["token"], 0)["items"] == [], "فصل آخر يرى السبورة")
ok(f("zcl_state", "x" * 48, 0)["error"] == "gone", "رمز مزيف")
ok(f("zcl_ops", A["token"], put("pic00001", {"t": "img", "src": "data:image/png;base64,AAA", "x": 1, "y": 1, "s": 9, "r": 1}), None, None)["skipped"] == 1, "صورة من جهاز قُبلت")
f("zcl_host", A["token"], "ask", None, {"q": "كم؟", "choices": [{"t": "١"}, {"t": "٢"}], "answer": 1})
st = f("zcl_state", s1["token"], 0); ok("answer" not in st["act"], "الإجابة مكشوفة للطالب")
f("zcl_answer", s1["token"], st["act_id"], 0); f("zcl_answer", s1["token"], st["act_id"], 1)
ok(f("zcl_state", s1["token"], 0)["me"]["choice"] == 0, "الإجابة تغيرت أو تكررت")
ok(f("zcl_answer", other["token"], st["act_id"], 0)["error"] == "closed", "طالب فصل آخر أجاب")
f("zcl_host", A["token"], "reveal", None, None)
ok(f("zcl_answer", s2["token"], st["act_id"], 0)["error"] == "closed", "إجابة بعد الكشف")
ok(f("zcl_state", s1["token"], 0)["act"]["answer"] == 1, "الكشف")
f("zcl_host", A["token"], "lock", None, None); ok(f("zcl_join", A["code"], "هند")["error"] == "locked", "دخول بعد القفل")
f("zcl_host", A["token"], "kick", pid, None); ok(f("zcl_state", s1["token"], 0)["error"] == "kicked", "الإخراج")
ok(f("zcl_ops", s1["token"], put("stud0003", line), None, None)["error"] == "gone", "مُخرَج كتب")
f("zcl_host", A["token"], "end", None, None)
ok(f("zcl_join", A["code"], "هند")["error"] == "ended", "دخول بعد الإغلاق")
ok(f("zcl_state", s2["token"], 0) == {"status": "ended"}, "حالة الطالب بعد الإنهاء")
ok(f("zcl_ops", A["token"], put("teach002", line), None, None)["error"] == "gone", "كتابة بعد الإنهاء")
ok(f("zcl_state", B["token"], 0)["status"] == "ready", "إنهاء فصل أثر في آخر")
run("reset role")
ok(run("select count(*) from private.zcl_items i join private.zcl_rooms r on r.id=i.room_id where r.code=%s", A["code"]) == 0, "السبورة لم تُمحَ")
ok(run("select coalesce(string_agg(p.name,''),'') from private.zcl_players p join private.zcl_rooms r on r.id=p.room_id where r.code=%s", A["code"]) == "", "الأسماء لم تُمحَ")
run("set role anon"); run("reset role"); run("delete from private.zcl_events"); run("set role anon")
for i in range(60): f("zcl_join", "999999" if A["code"] != "999999" else "888888", "x")
ok(f("zcl_join", B["code"], "x")["error"] == "busy", "لا حدّ لتخمين الرمز")
run("reset role"); run("delete from private.zcl_events")
print("\n".join(bad) if bad else "صلاحيات الفصل الجماعي: لا مشكلات")
sys.exit(1 if bad else 0)
