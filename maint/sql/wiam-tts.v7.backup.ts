// نسخة احتياطية من دالة wiam-tts المنشورة (v7) قبل الصيانة الأمنية 1. لا أسرار فيها (المفاتيح من متغيرات البيئة).
// للتراجع: انشر هذا الملف كدالة wiam-tts من جديد (verify_jwt=false).
import { createClient } from "npm:@supabase/supabase-js@2";
const VOICE = "2aVe3IK7dgUBaUTdfarw";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" };
// ... (المنطق: نص ≤ 90 حرفًا + قائمة أحرف مسموحة؛ تخزين مؤقت في bucket wiam؛ 60 طلبًا/ساعة/IP و2000/يوم عالميًا عبر عدّ wiam_log؛ ElevenLabs eleven_multilingual_v2)
// السبب الجذري: فحص ثم إدراج غير ذري (تسابق)، IP من أول عنصر x-forwarded-for (قابل للتزوير)، سقف بعدد الطلبات لا بالأحرف (2000×90=180 ألف حرف/يوم).
