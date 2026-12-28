create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  notes text not null check (char_length(notes) between 1 and 20000),
  action_type text not null check (action_type in ('summary', 'quiz')),
  created_at timestamptz not null default now()
);

create table if not exists public.study_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.study_sessions(id) on delete cascade,
  user_id text not null,
  result_type text not null check (result_type in ('summary', 'quiz')),
  content jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.usage_periods (
  user_id text not null,
  period_start date not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, period_start)
);

alter table public.study_sessions enable row level security;
alter table public.study_results enable row level security;
alter table public.usage_periods enable row level security;

create or replace function public.reserve_usage(p_user_id text, p_period_start date, p_limit integer)
returns table(allowed boolean, request_count integer)
language plpgsql security definer set search_path = public
as $$
declare
  updated_rows integer;
begin
  insert into public.usage_periods(user_id, period_start, request_count) values (p_user_id, p_period_start, 0) on conflict do nothing;
  update public.usage_periods set request_count = request_count + 1
    where user_id = p_user_id and period_start = p_period_start and request_count < p_limit;
  get diagnostics updated_rows = row_count;
  return query select (updated_rows = 1), u.request_count
    from public.usage_periods u where u.user_id = p_user_id and u.period_start = p_period_start;
end;
$$;

create or replace function public.release_usage(p_user_id text, p_period_start date)
returns void
language sql security definer set search_path = public
as $$
  update public.usage_periods
  set request_count = greatest(request_count - 1, 0)
  where user_id = p_user_id and period_start = p_period_start;
$$;
