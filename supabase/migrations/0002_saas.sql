-- ============ 0002: الحساب والاشتراك + لوحة الأدمن ============
-- أدوار: is_admin على parents (مش دور قاعدة بيانات، مجرد علامة بتتحقق منها الدالة)
alter table public.parents add column if not exists is_admin boolean not null default false;
update public.parents set is_admin = true where lower(email) = 'mobileinfo602@gmail.com';

-- إلغاء الاشتراك: بيعلّم إنه هيتوقف فى آخر المدة (مش بيسحب فلوس ولا بيلغى فورًا)
create or replace function public.cancel_subscription()
returns public.subscriptions
language plpgsql security definer set search_path = public as $$
declare s public.subscriptions;
begin
  select sub.* into s
  from public.subscriptions sub
  join public.parents p on p.id = sub.parent_id
  where p.auth_user_id = auth.uid()
  order by sub.created_at desc
  limit 1;
  if s.id is null then raise exception 'no_subscription'; end if;
  update public.subscriptions
     set cancel_at_period_end = true, updated_at = now()
   where id = s.id
   returning * into s;
  return s;
end $$;

grant execute on function public.cancel_subscription() to authenticated;

-- أرقام اللوحة: بتشتغل للأدمن بس
create or replace function public.admin_metrics()
returns jsonb
language plpgsql security definer set search_path = public, auth as $$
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
    'free_week', (select count(*) from public.subscriptions
                  where plan = 'trial' and trial_ends_at > now()),
    'trial_ended', (select count(*) from public.subscriptions
                    where plan = 'trial' and trial_ends_at <= now()),
    'paying', (select count(distinct parent_id) from public.subscriptions
               where status = 'active' and plan in ('monthly','yearly')),
    'canceling', (select count(*) from public.subscriptions where cancel_at_period_end),
    'month_income_cents', (select coalesce(sum(amount_cents),0) from public.payments
                           where status = 'paid' and created_at >= date_trunc('month', now())),
    'total_income_cents', (select coalesce(sum(amount_cents),0) from public.payments where status = 'paid'),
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
          'method', pay.method, 'status', pay.status, 'created_at', pay.created_at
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
end $$;

grant execute on function public.admin_metrics() to authenticated;
