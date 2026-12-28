-- Dedicated GMAP records. Only the server function can access these tables.
begin;
create table public.gmap_members (
  guardian uuid primary key references auth.users(id) on delete cascade,
  student_name text not null check (char_length(trim(student_name)) between 1 and 24),
  age smallint not null check(age between 1 and 99),
  school text check (char_length(school) between 1 and 60),
  phone text check(phone ~ '^01[016789][0-9]{7,8}$'),
  course text not null check (course in ('olympiad','fields')),
  joined_at timestamptz not null default now(),
  consent_version text not null,
  guardian_confirmed_at timestamptz not null default now(),
  agreed_at timestamptz,
  withdrawn_at timestamptz,
  constraint valid_withdrawal check(withdrawn_at is null or agreed_at is not null)
);
create table public.gmap_admins (
  guardian uuid primary key references auth.users(id) on delete cascade
);
create table public.gmap_sessions (
  digest text primary key,
  guardian uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null default (now()+interval '6 hours')
);
create index gmap_sessions_expiry on public.gmap_sessions(expires_at);
create index gmap_sessions_owner on public.gmap_sessions(guardian);
alter table public.gmap_members enable row level security;
alter table public.gmap_admins enable row level security;
alter table public.gmap_sessions enable row level security;
revoke all on public.gmap_members,public.gmap_admins,public.gmap_sessions from public,anon,authenticated;
grant select,insert,update,delete on public.gmap_members,public.gmap_sessions to service_role;
grant select on public.gmap_admins to service_role;
create view public.gmap_member_status with(security_invoker=true) as
  select *, agreed_at + interval '1 year' as expires_at,
    (agreed_at is not null and withdrawn_at is null and now()<agreed_at+interval '1 year') as subscribed
  from public.gmap_members;
revoke all on public.gmap_member_status from public,anon,authenticated;
grant select on public.gmap_member_status to service_role;
create table public.gmap_attempt_limits(
  key text primary key,
  since timestamptz not null,
  hits int not null
);
alter table public.gmap_attempt_limits enable row level security;
revoke all on public.gmap_attempt_limits from public,anon,authenticated;
grant select,insert,update,delete on public.gmap_attempt_limits to service_role;
create function public.gmap_attempt(bucket text) returns int language plpgsql security invoker set search_path='' as $$
declare n int;
begin
 delete from public.gmap_attempt_limits where since < now()-interval '10 minutes';
 insert into public.gmap_attempt_limits as limits values(bucket,now(),1)
 on conflict(key) do update set hits=limits.hits+1 returning hits into n;
 return n;
end $$;
revoke all on function public.gmap_attempt(text) from public,anon,authenticated;
grant execute on function public.gmap_attempt(text) to service_role;
commit;
