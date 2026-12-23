-- ============ 0003: اختيار الخطة بقى طلب دفع، والتفعيل بإيد الأدمن ============
-- المشكلة اللى الملف ده بيقفلها: choose_plan (0002) كان بيحوّل الاشتراك
-- لـ status = 'active' بمجرد ما الأب يدوس على الخطة، من غير أى فلوس ولا إيصال.
-- يعنى أى حد كان يقدر ياخد سنة كاملة ببلاش من المتصفح.
--
-- بعد الملف ده:
--   * choose_plan بيسجّل طلب دفع (payments.status = 'pending') ومش بيفعّل أى حاجة.
--   * الاشتراك بيتفعّل من دالة admin_activate_payment، وبتشتغل للأدمن بس.
--   * الأسعار بقت فى جدول plan_prices، مش أرقام مكتوبة فى الواجهة.

-- ---------- ١. الأسعار على السيرفر ----------
create table if not exists public.plan_prices (
  plan         text primary key check (plan in ('monthly', 'yearly')),
  amount_cents int  not null check (amount_cents > 0),
  currency     text not null default 'EGP',
  updated_at   timestamptz not null default now()
);

alter table public.plan_prices enable row level security;

drop policy if exists price_read on public.plan_prices;
create policy price_read on public.plan_prices for select using (true);

insert into public.plan_prices (plan, amount_cents)
values ('monthly', 9900), ('yearly', 79900)
on conflict (plan) do nothing;

-- ---------- ٢. اختيار الخطة = طلب دفع ----------
-- نوع الإرجاع اتغير من subscriptions لـ jsonb، فالدالة القديمة لازم تتشال الأول.
drop function if exists public.choose_plan(text);

create function public.choose_plan(p_plan text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_parent  uuid;
  v_price   int;
  v_currency text;
  v_payment public.payments;
begin
  if p_plan not in ('monthly', 'yearly') then
    raise exception 'invalid plan';
  end if;

  select id into v_parent from public.parents where auth_user_id = auth.uid();
  if v_parent is null then
    raise exception 'no parent for this user';
  end if;

  select amount_cents, currency into v_price, v_currency
    from public.plan_prices where plan = p_plan;
  if v_price is null then
    raise exception 'no price for plan';
  end if;

  -- طلب معلّق واحد بس لكل أب/خطة، عشان الدوس مرتين ميعملش طلبين
  select * into v_payment
    from public.payments
   where parent_id = v_parent
     and status = 'pending'
     and provider = 'manual'
     and coalesce(raw->>'plan', '') = p_plan
   order by created_at desc
   limit 1;

  if v_payment.id is null then
    insert into public.payments (parent_id, provider, amount_cents, currency, status, raw)
    values (v_parent, 'manual', v_price, v_currency, 'pending',
            jsonb_build_object('plan', p_plan, 'source', 'parent'))
    returning * into v_payment;
  end if;

  return jsonb_build_object(
    'id', v_payment.id,
    'plan', p_plan,
    'amount_cents', v_payment.amount_cents,
    'currency', v_payment.currency,
    'status', v_payment.status,
    'created_at', v_payment.created_at
  );
end $$;

grant execute on function public.choose_plan(text) to authenticated;

-- ---------- ٣. تفعيل دفعة يدوية (فودافون كاش / إنستاباى / كاش) ----------
create or replace function public.admin_activate_payment(
  p_parent_id    uuid,
  p_plan         text,
  p_method       text,
  p_amount_cents int  default null,
  p_ref          text default null
)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_admin    boolean;
  v_price    int;
  v_amount   int;
  v_sub      public.subscriptions;
  v_closed   int;
  v_end      timestamptz;
begin
  select coalesce(is_admin, false) into v_admin
    from public.parents where auth_user_id = auth.uid();
  if not coalesce(v_admin, false) then
    raise exception 'not_admin';
  end if;

  if p_plan not in ('monthly', 'yearly') then
    raise exception 'invalid plan';
  end if;
  if p_method not in ('vodafone_cash', 'instapay', 'cash', 'card', 'bank') then
    raise exception 'invalid method';
  end if;
  if not exists (select 1 from public.parents where id = p_parent_id) then
    raise exception 'no such family';
  end if;

  select amount_cents into v_price from public.plan_prices where plan = p_plan;
  v_amount := coalesce(p_amount_cents, v_price);
  if v_amount is null or v_amount <= 0 then
    raise exception 'invalid amount';
  end if;

  select * into v_sub
    from public.subscriptions
   where parent_id = p_parent_id
     and status in ('trialing', 'active', 'past_due', 'expired')
   order by created_at desc
   limit 1;

  if v_sub.id is null then
    v_end := now() + case when p_plan = 'yearly' then interval '365 days' else interval '30 days' end;
    insert into public.subscriptions
      (parent_id, plan, status, provider, current_period_start, current_period_end)
    values
      (p_parent_id, p_plan, 'active', 'manual', now(), v_end)
    returning * into v_sub;
  else
    -- التجديد بيضيف على آخر مدة لو الاشتراك لسه شغال، وإلا بيبدأ من النهاردة
    update public.subscriptions
       set plan = p_plan,
           status = 'active',
           provider = 'manual',
           current_period_start = now(),
           current_period_end =
             greatest(coalesce(current_period_end, now()), now())
             + case when p_plan = 'yearly' then interval '365 days' else interval '30 days' end,
           cancel_at_period_end = false,
           updated_at = now()
     where id = v_sub.id
    returning * into v_sub;
  end if;

  -- اقفل أى طلب معلّق لنفس الخطة
  update public.payments
     set status = 'paid',
         method = p_method,
         provider_txn_id = coalesce(p_ref, provider_txn_id),
         raw = coalesce(raw, '{}'::jsonb)
               || jsonb_build_object('activated_by', auth.uid(), 'activated_at', now())
   where parent_id = p_parent_id
     and status = 'pending'
     and provider = 'manual'
     and coalesce(raw->>'plan', '') = p_plan;
  get diagnostics v_closed = row_count;

  -- مفيش طلب معلّق (دفعة وصلت من غير ما الأب يختار من التطبيق): بنسجلها بنفسها
  if v_closed = 0 then
    insert into public.payments
      (parent_id, subscription_id, provider, provider_txn_id, amount_cents, currency, status, method, raw)
    values
      (p_parent_id, v_sub.id, 'manual', p_ref, v_amount, 'EGP', 'paid', p_method,
       jsonb_build_object('plan', p_plan, 'activated_by', auth.uid()));
  end if;

  return jsonb_build_object(
    'parent_id', p_parent_id,
    'plan', v_sub.plan,
    'status', v_sub.status,
    'current_period_end', v_sub.current_period_end,
    'amount_cents', v_amount
  );
end $$;

grant execute on function public.admin_activate_payment(uuid, text, text, int, text) to authenticated;

-- ---------- ٤. أرقام اللوحة: نفس الحاجة + معرّف كل أسرة وأطفالها وطلبها المعلّق ----------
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
    'has_test', (select exists(select 1 from public.payments where coalesce((raw->>'test')::boolean, false))),
    'pending_count', (select count(*) from public.payments where status = 'pending'),
    'by_method', (
      select coalesce(jsonb_agg(jsonb_build_object('method', m.method, 'count', m.c, 'cents', m.cents)), '[]'::jsonb)
      from (
        select coalesce(method, 'unknown') as method, count(*) as c, coalesce(sum(amount_cents),0) as cents
        from public.payments where status = 'paid' group by 1
      ) m
    ),
    'prices', (
      select coalesce(jsonb_object_agg(plan, amount_cents), '{}'::jsonb) from public.plan_prices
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
    'requests', (
      select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select jsonb_build_object(
          'payment_id', pay.id, 'parent_id', pay.parent_id, 'email', p.email,
          'plan', pay.raw->>'plan', 'amount_cents', pay.amount_cents,
          'created_at', pay.created_at
        ) as x
        from public.payments pay join public.parents p on p.id = pay.parent_id
        where pay.status = 'pending'
        order by pay.created_at asc limit 50
      ) r
    ),
    'users', (
      select coalesce(jsonb_agg(u), '[]'::jsonb) from (
        select jsonb_build_object(
          'parent_id', p.id,
          'email', p.email, 'created_at', p.created_at, 'last_sign_in_at', au.last_sign_in_at,
          'plan', s.plan, 'status', s.status, 'trial_ends_at', s.trial_ends_at,
          'current_period_end', s.current_period_end, 'canceling', s.cancel_at_period_end,
          'children', (
            select coalesce(jsonb_agg(c.name order by c.created_at), '[]'::jsonb)
            from public.children c where c.parent_id = p.id and c.archived_at is null
          ),
          'pending_plan', (
            select pay.raw->>'plan' from public.payments pay
            where pay.parent_id = p.id and pay.status = 'pending'
            order by pay.created_at desc limit 1
          )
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
