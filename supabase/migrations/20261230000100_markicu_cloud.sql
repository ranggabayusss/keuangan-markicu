-- Markicu V5 preview: private per-account ledger; no destructive migration.
create table public.markicu_ledger (
  owner_id uuid not null references auth.users(id) on delete restrict default auth.uid(),
  kind text not null check (kind in ('orders','kas_keluar','jajan_keluar','reserve_targets')),
  id text not null check (length(id) between 1 and 200),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and payload->>'id' is not null and payload->>'id' = id and octet_length(payload::text) <= 65536),
  revision bigint not null default 1 check (revision > 0),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (owner_id, kind, id)
);
alter table public.markicu_ledger enable row level security;
revoke all on public.markicu_ledger from anon, authenticated;
grant select, insert on public.markicu_ledger to authenticated;
grant update (payload,revision,deleted) on public.markicu_ledger to authenticated;
create policy markicu_owner_read on public.markicu_ledger for select to authenticated using ((select auth.uid()) = owner_id);
create policy markicu_owner_insert on public.markicu_ledger for insert to authenticated with check ((select auth.uid()) = owner_id and revision = 1 and not deleted);
create policy markicu_owner_update on public.markicu_ledger for update to authenticated using ((select auth.uid()) = owner_id and not deleted) with check ((select auth.uid()) = owner_id);
create function public.markicu_ledger_version() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.revision <> old.revision + 1 then raise exception 'Revision conflict'; end if;
  if old.deleted then raise exception 'Record already deleted'; end if;
  new.updated_at := now();
  return new;
end; $$;
revoke all on function public.markicu_ledger_version() from public, anon, authenticated;
create trigger markicu_ledger_version before update on public.markicu_ledger for each row execute function public.markicu_ledger_version();
alter publication supabase_realtime add table public.markicu_ledger;
