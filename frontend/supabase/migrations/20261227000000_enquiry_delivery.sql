-- Store only keyed hashes in the rate-limit and idempotency ledger.
create table if not exists public.enquiry_reservations (
  request_hash text primary key,
  client_hash text not null,
  submitted_at timestamptz not null default now()
);
create index if not exists enquiry_reservations_client_time_idx
  on public.enquiry_reservations (client_hash, submitted_at);
create index if not exists enquiry_reservations_time_idx
  on public.enquiry_reservations (submitted_at);
alter table public.enquiry_reservations enable row level security;
revoke all on public.enquiry_reservations from anon, authenticated;
grant all on public.enquiry_reservations to service_role;

create or replace function public.reserve_enquiry(p_client_hash text, p_request_hash text)
returns table (allowed boolean, submitted_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz;
  v_existing timestamptz;
begin
  if p_client_hash !~ '^[0-9a-f]{64}$' or p_request_hash !~ '^[0-9a-f]{64}$' then
    return query select false, null::timestamptz;
    return;
  end if;
  -- Serialize the short reservation operation across application instances.
  perform pg_catalog.pg_advisory_xact_lock(743981206);
  v_now := pg_catalog.clock_timestamp();
  delete from public.enquiry_reservations r where r.submitted_at < v_now - interval '24 hours';
  select r.submitted_at into v_existing from public.enquiry_reservations r
    where r.request_hash = p_request_hash;
  if found then
    return query select true, v_existing;
    return;
  end if;
  if (select count(*) from public.enquiry_reservations r
      where r.client_hash = p_client_hash and r.submitted_at > v_now - interval '10 minutes') >= 5
    or (select count(*) from public.enquiry_reservations r
      where r.submitted_at > v_now - interval '10 minutes') >= 300 then
    return query select false, null::timestamptz;
    return;
  end if;
  insert into public.enquiry_reservations(request_hash, client_hash, submitted_at)
    values (p_request_hash, p_client_hash, v_now);
  return query select true, v_now;
end;
$$;
revoke all on function public.reserve_enquiry(text, text) from public, anon, authenticated;
grant execute on function public.reserve_enquiry(text, text) to service_role;

alter table public.project_leads
  add column if not exists request_id uuid,
  add column if not exists selected_services text[],
  add column if not exists pricing_package text,
  add column if not exists source_page text,
  add column if not exists submitted_at timestamptz;
create unique index if not exists project_leads_request_id_idx
  on public.project_leads (request_id);
