-- Executar uma vez no SQL Editor do projeto existente, após 002-cpf.sql.
-- O UUID continua como identificador interno. O protocolo é único e separado
-- do número do sorteio, que continua sendo atribuído somente após aprovação.
begin;
alter table public.entries add column if not exists protocol bigint
  generated always as identity (start with 1001) unique;
revoke all on public.entries_protocol_seq from anon,authenticated;
drop function public.register_entry(uuid,text,text,text,text,text,date,numeric,boolean);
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
revoke all on function public.register_entry(uuid,text,text,text,text,text,date,numeric,boolean) from public;
grant execute on function public.register_entry(uuid,text,text,text,text,text,date,numeric,boolean) to anon,authenticated;
notify pgrst, 'reload schema';
commit;
