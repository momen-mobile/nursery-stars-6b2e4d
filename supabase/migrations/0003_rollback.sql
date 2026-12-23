-- ============================================================
-- رجوع ميجريشن 0003 (اختيار الخطة بقى طلب دفع + تفعيل من الأدمن)
-- الملف ده بيرجّع قاعدة البيانات لحالتها قبل 0003 بالحرف:
--   * بيشيل admin_activate_payment و plan_prices
--   * بيرجّع choose_plan القديمة (بترجّع subscriptions وبتفعّل فورًا)
--   * بيرجّع admin_metrics القديمة
-- التعريفات اللى تحت متسحوبة من قاعدة البيانات نفسها قبل التطبيق
-- (نسخة خام فى 0003_before.json).
-- الاستخدام: psql "$DATABASE_URL" -f supabase/migrations/0003_rollback.sql
-- ============================================================

begin;

-- ١. شيل الحاجات الجديدة
drop function if exists public.admin_activate_payment(uuid, text, text, int, text);
drop table if exists public.plan_prices;

-- ٢. رجّع choose_plan القديمة (نوع الإرجاع بيتغير، فلازم drop الأول)
drop function if exists public.choose_plan(text);

CREATE OR REPLACE FUNCTION public.choose_plan(p_plan text)
 RETURNS subscriptions
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_parent uuid;
  v_row public.subscriptions;
begin
  if p_plan not in ('monthly','yearly') then
    raise exception 'invalid plan';
  end if;

  select id into v_parent from public.parents where auth_user_id = auth.uid();
  if v_parent is null then
    raise exception 'no parent for this user';
  end if;

  update public.subscriptions
     set plan = p_plan,
         status = 'active',
         provider = coalesce(provider, 'test'),
         current_period_start = now(),
         current_period_end = now() + case when p_plan = 'yearly' then interval '365 days' else interval '30 days' end,
         updated_at = now()
   where parent_id = v_parent
     and status in ('trialing','active','past_due','expired')
  returning * into v_row;

  return v_row;
end;
$function$


grant execute on function public.choose_plan(text) to authenticated;

-- ٣. رجّع admin_metrics القديمة
CREATE OR REPLACE FUNCTION public.admin_metrics()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
declare
  is_admin_flag boolean;
  result jsonb;
begin
  select coalesce(p.is_admin, false) into is_admin_flag
  from public.parents p where p.auth_user_id = auth.uid();

  if not coalesce(is_admin_flag, false) then
    raise exception 'not_admin';
  end if;

  select jsonb_build_object(
    'signups', (select count(*) from public.parents),
    'free_week', (select count(*) from public.subscriptions where plan = 'trial' and trial_ends_at > now()),
    'trial_ended', (select count(*) from public.subscriptions where plan = 'trial' and trial_ends_at <= now()),
    'paying', (select count(distinct parent_id) from public.subscriptions where status = 'active' and plan in ('monthly','yearly')),
    'canceling', (select count(*) from public.subscriptions where cancel_at_period_end),
    'month_income_cents', (select coalesce(sum(amount_cents),0) from public.payments
                           where status = 'paid' and created_at >= date_trunc('month', now())),
    'total_income_cents', (select coalesce(sum(amount_cents),0) from public.payments where status = 'paid'),
    'has_test', (select exists(select 1 from public.payments where coalesce((raw->>'test')::boolean, false))),
    'by_method', (
      select coalesce(jsonb_agg(jsonb_build_object('method', m.method, 'count', m.c, 'cents', m.cents)), '[]'::jsonb)
      from (
        select coalesce(method, 'unknown') as method, count(*) as c, coalesce(sum(amount_cents),0) as cents
        from public.payments where status = 'paid' group by 1
      ) m
    ),
    'payments', (
      select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select jsonb_build_object(
          'email', p.email, 'amount_cents', pay.amount_cents, 'currency', pay.currency,
          'method', pay.method, 'status', pay.status, 'created_at', pay.created_at,
          'test', coalesce((pay.raw->>'test')::boolean, false)
        ) as x
        from public.payments pay join public.parents p on p.id = pay.parent_id
        order by pay.created_at desc limit 30
      ) s
    ),
    'users', (
      select coalesce(jsonb_agg(u), '[]'::jsonb) from (
        select jsonb_build_object(
          'email', p.email, 'created_at', p.created_at, 'last_sign_in_at', au.last_sign_in_at,
          'plan', s.plan, 'status', s.status, 'trial_ends_at', s.trial_ends_at,
          'current_period_end', s.current_period_end, 'canceling', s.cancel_at_period_end
        ) as u
        from public.parents p
        left join auth.users au on au.id = p.auth_user_id
        left join lateral (
          select * from public.subscriptions sub where sub.parent_id = p.id order by sub.created_at desc limit 1
        ) s on true
        order by p.created_at desc limit 50
      ) t
    )
  ) into result;

  return result;
end $function$


grant execute on function public.admin_metrics() to authenticated;

commit;
