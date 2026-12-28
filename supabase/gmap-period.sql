begin;
create table gmap_private.material (
 id boolean primary key default true check(id),
 key_hex text not null check(length(key_hex)=64),
 ends_at timestamptz not null default '2027-03-01 00:00:00+09'
);
alter table gmap_private.material enable row level security;
create function gmap_private.material_for(bearer text) returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce((select jsonb_build_object('key',k.key_hex,'until',least(s.expires_at,case when s.staff then s.expires_at else k.ends_at end))
 from public.gmap_sessions s cross join gmap_private.material k
 where s.digest=encode(extensions.digest(bearer,'sha256'),'hex') and s.expires_at>now()
 and ((s.staff and exists(select 1 from public.gmap_admins a where a.guardian=s.guardian))
 or (not s.staff and k.ends_at>now() and exists(select 1 from public.gmap_members m where m.guardian=s.guardian)))),
 '{"error":"denied"}'::jsonb)
$$;
revoke all on function gmap_private.material_for(text) from public;
grant execute on function gmap_private.material_for(text) to anon,authenticated;
create or replace function public.gmap_request(p jsonb) returns jsonb
language sql volatile security invoker set search_path='' as $$
 select case when p->>'action'='material' then gmap_private.material_for(p->>'token')
 else gmap_private.request(p) end
$$;
notify pgrst,'reload schema';
commit;
