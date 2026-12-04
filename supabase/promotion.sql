begin;
create table public.promo_admins (user_id uuid primary key references auth.users(id));
alter table public.promo_admins enable row level security;
revoke all on public.promo_admins from anon, authenticated;
create function public.is_promo_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.promo_admins where user_id=auth.uid());
$$;
revoke all on function public.is_promo_admin() from public, anon;
grant execute on function public.is_promo_admin() to authenticated;
create table public.campaigns (
  id uuid primary key default gen_random_uuid(), title text not null,
  prize text not null, rules text not null, privacy text not null,
  starts_at timestamptz not null, ends_at timestamptz not null,
  status text not null default 'draft' check(status in ('draft','active','closed')),
  authorization_code text not null default '', issuer_cnpj text not null check(issuer_cnpj ~ '^[0-9]{14}$'),
  check(ends_at>starts_at), check(status<>'active' or (length(authorization_code)>0 and length(rules)>0 and length(privacy)>0))
);
alter table public.campaigns enable row level security;
revoke all on public.campaigns from anon, authenticated;
create function public.current_campaign() returns table(id uuid,title text,prize text,rules text,privacy text,starts_at timestamptz,ends_at timestamptz)
language sql stable security definer set search_path='' as $$
 select id,title,prize,rules,privacy,starts_at,ends_at from public.campaigns
 where status='active' and now() between starts_at and ends_at order by starts_at desc limit 1;
$$;
create sequence public.participation_number;
create table public.entries (
 protocol bigint generated always as identity (start with 1001) unique,
 id uuid primary key default gen_random_uuid(), campaign_id uuid not null references public.campaigns(id),
 company text not null check(length(company) between 2 and 160), cnpj text not null check(cnpj ~ '^[0-9]{14}$'),
 phone text not null check(phone ~ '^[0-9]{10,13}$'),
 issuer_cnpj text not null, invoice text not null check(invoice ~ '^[0-9]{1,9}$'), series text not null check(series ~ '^[0-9]{1,3}$'),
 purchased_on date not null, amount numeric(12,2) not null check(amount>=200),
 status text not null default 'pending' check(status in ('pending','approved','rejected','cancelled')),
 number bigint unique, reason text, created_at timestamptz not null default now(),
 consent_at timestamptz not null default now(),
 unique(issuer_cnpj,series,invoice), check(status<>'approved' or number is not null)
);
create table public.entry_audit (
 id bigint generated always as identity primary key, entry_id uuid not null references public.entries(id),
 actor uuid not null references auth.users(id), previous_status text not null, new_status text not null,
 reason text not null, created_at timestamptz not null default now()
);
alter table public.entries enable row level security;
alter table public.entry_audit enable row level security;
revoke all on public.entries,public.entry_audit,public.participation_number,public.entries_protocol_seq from anon,authenticated;
grant select on public.entries,public.entry_audit to authenticated;
create policy admin_read on public.entries for select to authenticated using(public.is_promo_admin());
create policy admin_audit_read on public.entry_audit for select to authenticated using(public.is_promo_admin());
create function public.register_entry(campaign_id uuid,company_name text,company_cnpj text,contact_phone text,invoice_number text,invoice_series text,purchase_date date,purchase_amount numeric,consent boolean)
returns text language plpgsql security definer set search_path='' as $$
declare c public.campaigns; entry_protocol bigint;
begin
 select * into c from public.campaigns where id=campaign_id for share;
 if c.id is null or c.status<>'active' or now() not between c.starts_at and c.ends_at then raise exception 'Campanha indisponível'; end if;
 if purchase_amount is null or purchase_amount<200 then raise exception 'Compra mínima de R$ 200'; end if;
 if consent is distinct from true or purchase_date is null or purchase_date < (c.starts_at at time zone 'America/Recife')::date or purchase_date > least((c.ends_at at time zone 'America/Recife')::date,(now() at time zone 'America/Recife')::date) then raise exception 'Dados inválidos'; end if;
 if invoice_number !~ '^[0-9]{1,9}$' or invoice_series !~ '^[0-9]{1,3}$' then raise exception 'Dados inválidos'; end if;
 insert into public.entries(campaign_id,company,cnpj,phone,issuer_cnpj,invoice,series,purchased_on,amount)
 values(c.id,trim(company_name),company_cnpj,contact_phone,c.issuer_cnpj,(invoice_number::bigint)::text,(invoice_series::int)::text,purchase_date,purchase_amount) returning protocol into entry_protocol;
 return entry_protocol::text;
exception when unique_violation then raise exception 'Nota já cadastrada';
when check_violation or not_null_violation or numeric_value_out_of_range then raise exception 'Dados inválidos';
end; $$;
create function public.review_entry(entry_id uuid,decision text,review_reason text) returns void language plpgsql security definer set search_path='' as $$
declare e public.entries;
begin
 if not public.is_promo_admin() then raise exception 'Acesso restrito'; end if;
 if review_reason is null or length(trim(review_reason)) not between 2 and 500 then raise exception 'Informe o motivo'; end if;
 select * into e from public.entries where id=entry_id for update;
 if e.id is null or not ((e.status='pending' and decision in ('approved','rejected')) or (e.status='approved' and decision='cancelled')) then raise exception 'Transição inválida'; end if;
 update public.entries set status=decision, reason=trim(review_reason),number=case when decision='approved' then nextval('public.participation_number') else number end where id=e.id;
 insert into public.entry_audit(entry_id,actor,previous_status,new_status,reason) values(e.id,auth.uid(),e.status,decision,trim(review_reason));
end; $$;
revoke all on function public.current_campaign(),public.register_entry(uuid,text,text,text,text,text,date,numeric,boolean),public.review_entry(uuid,text,text) from public;
grant execute on function public.current_campaign(),public.register_entry(uuid,text,text,text,text,text,date,numeric,boolean) to anon,authenticated;
grant execute on function public.review_entry(uuid,text,text) to authenticated;
commit;
