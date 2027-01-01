-- تراجع المرحلة ٤: يعيد الدوال كما كانت. البيانات لا تُحذف.
-- تنبيه: مسابقات محفوظة فيها «رتّب/وصّل» لن تعمل بعد التراجع (تبقى محفوظة).
begin;
do $do$
declare f regprocedure; d text;
begin
  foreach f in array array['public.zc_open_create(text,jsonb,text,integer,integer)','public.zc_set_save(text,uuid,text,text,text,jsonb,timestamptz)','public.zc_set_run(text,uuid,integer)']::regprocedure[] loop
    d := pg_get_functiondef(f);
    if position('/*types*/' in d) = 0 then raise exception 'not applied: %', f; end if;
    execute regexp_replace(d, '/\*types\*/.*?/\*/types\*/\s*', '');
  end loop;
  foreach f in array array['public.zc_answer(text,integer,integer)','public.zc_self_answer(text,integer,integer)']::regprocedure[] loop
    execute replace(pg_get_functiondef(f), 'not private.zc_choice_ok(q.body, p_choice)', $a$p_choice is null or p_choice < 0 or p_choice >= jsonb_array_length(q.body->'choices')$a$);
  end loop;
  execute replace(pg_get_functiondef('public.zc_features()'::regprocedure), ' ''types'', true,', '');
end $do$;
drop function private.zc_set_typed(jsonb,bytea,boolean), private.zc_typed(jsonb,boolean), private.zc_item(jsonb,boolean), private.zc_choice_ok(jsonb,integer);
commit;
