-- Executar no projeto existente. Mantém os nomes das colunas e da API
-- para compatibilidade com cadastros e clientes anteriores.
begin;
alter table public.entries drop constraint if exists entries_cnpj_check;
alter table public.entries add constraint entries_cnpj_check
  check(cnpj ~ '^([0-9]{11}|[0-9]{14})$');
comment on column public.entries.cnpj is 'CPF (11 dígitos) ou CNPJ (14 dígitos) do participante.';
comment on column public.entries.company is 'Nome completo ou razão social do participante.';
commit;
