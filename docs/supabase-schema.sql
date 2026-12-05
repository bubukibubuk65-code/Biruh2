-- Reference Supabase Schema & Row-Level Security (RLS) for future institutional integration.
-- Not active until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured and
-- an authorized partner intake service is connected.

create table if not exists public.biruh_cases (
  id uuid primary key default gen_random_uuid(),
  case_key_hash text not null unique,
  status text not null check (
    status in ('submitted_remote', 'received_authorized', 'awaiting_confirmation')
  ) default 'awaiting_confirmation',
  consent_level text not null check (
    consent_level in ('consentAnonymous', 'consentConfidential', 'consentShare')
  ),
  encrypted_payload text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.biruh_cases enable row level security;

-- Public/anonymous clients may only insert new encrypted case submissions.
-- Direct SELECT/UPDATE/DELETE by anonymous clients is denied by default;
-- case lookup should happen through a rate-limited Edge Function verifying case_key_hash.
create policy "Allow anonymous encrypted case submission"
  on public.biruh_cases
  for insert
  to anon
  with check (
    status = 'awaiting_confirmation'
    and length(case_key_hash) = 64
  );

-- Authorized caseworkers authenticated via Supabase Auth role claim may read assigned cases.
create policy "Authorized caseworkers read cases"
  on public.biruh_cases
  for select
  to authenticated
  using ((auth.jwt() ->> 'role') = 'gbv_caseworker');
