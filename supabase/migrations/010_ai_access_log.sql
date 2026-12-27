begin;

-- Server-side log of AI / bot access (AI crawlers and MCP/API agents do
-- not run JavaScript, so GA4 cannot see them). Written only by the
-- service role from API / MCP route handlers; no public policies are
-- created, so anon / authenticated clients can neither read nor write it.
create table if not exists public.ai_access_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  source text not null,
  tool_name text,
  query text,
  path text,
  user_agent text,
  client_class text not null
);

create index if not exists ai_access_log_created_at_idx
  on public.ai_access_log (created_at desc);

create index if not exists ai_access_log_client_class_idx
  on public.ai_access_log (client_class, created_at desc);

alter table public.ai_access_log enable row level security;

revoke all on public.ai_access_log from anon, authenticated;
grant select, insert on public.ai_access_log to service_role;

commit;
