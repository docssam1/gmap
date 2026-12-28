begin;
create schema gmap_private;
revoke all on schema gmap_private from public;
grant usage on schema gmap_private to anon, authenticated;
create table gmap_private.operator(
 account text primary key,
 owner_id uuid not null references public.gmap_admins(guardian) on delete cascade,
 pin text not null, attempts int not null default 0, locked_until timestamptz
);
alter table gmap_private.operator enable row level security;
alter table public.gmap_sessions add column staff boolean not null default false;
-- A short-lived GMAP-only session. Never keep a shared Auth token in the Pages app.
create function gmap_private.request(p jsonb) returns jsonb
language plpgsql security definer volatile set search_path='' as $$
declare
 op text := p->>'action';
 who uuid := auth.uid();
 agent gmap_private.operator;
 staff_login boolean := false;
 code text;
 token text := p->>'token';
 member jsonb;
 n int;
 rows_json jsonb;
 phone_no text;
 school_name text;
begin
 if p is null or octet_length(p::text)>2500 then return '{"error":"bad"}'; end if;
 if op in ('exchange','operator') then
   if op='operator' then
     if who is not null or p->>'login' is distinct from 'docssam' then return '{"error":"invalid"}'; end if;
     select * into agent from gmap_private.operator where account='docssam' for update;
     if not found then return '{"error":"invalid"}'; end if;
     if agent.locked_until>clock_timestamp() then return '{"error":"locked"}'; end if;
     code:=coalesce(p->>'code','');
     if code !~ '^[0-9]{8,20}$' or extensions.crypt(code,agent.pin) is distinct from agent.pin then
       update gmap_private.operator set attempts=(attempts+1)%5,
        locked_until=case when attempts>=4 then clock_timestamp()+interval '15 minutes' end
        where account=agent.account;
       return '{"error":"invalid"}';
     end if;
     update gmap_private.operator set attempts=0,locked_until=null where account=agent.account;
     who:=agent.owner_id;staff_login:=true;
   else
     if who is null or not exists(select 1 from auth.users u join auth.sessions s on s.user_id=u.id
        where u.id=who and s.id::text=auth.jwt()->>'session_id' and u.email_confirmed_at is not null
        and u.deleted_at is null and not u.is_anonymous and (u.banned_until is null or u.banned_until<now())
        and exists(select 1 from jsonb_array_elements(auth.jwt()->'amr') a where a->>'method'='otp'))
        then return '{"error":"expired"}'; end if;
   end if;
   token:=encode(extensions.gen_random_bytes(32),'hex');
   delete from public.gmap_sessions where expires_at<now();
   insert into public.gmap_sessions(digest,guardian,staff,expires_at)
     values(encode(extensions.digest(token,'sha256'),'hex'),who,staff_login,now()+case when staff_login then interval '30 minutes' else interval '6 hours' end);
   return jsonb_build_object('token',token);
 end if;
 if token is null or token !~ '^[0-9a-f]{64}$' then return '{"error":"expired"}'; end if;
 select s.guardian,s.staff into who,staff_login from public.gmap_sessions s
   where s.digest=encode(extensions.digest(token,'sha256'),'hex') and s.expires_at>now();
 if not found then return '{"error":"expired"}'; end if;
 if op='logout' then
   delete from public.gmap_sessions where digest=encode(extensions.digest(token,'sha256'),'hex');
   return '{"ok":true}';
 end if;
 if staff_login and not exists(select 1 from public.gmap_admins where guardian=who) then return '{"error":"denied"}'; end if;
 if op='list' then
   if not staff_login then return '{"error":"denied"}'; end if;
   with members as (
     select m.student_name,m.age,m.school,m.phone,m.course,m.joined_at,m.subscribed,m.expires_at,m.withdrawn_at,u.email
     from public.gmap_member_status m join auth.users u on u.id=m.guardian
     where (coalesce(p->>'course','')='' or m.course=p->>'course')
       and (p->'active' is distinct from 'true'::jsonb or m.subscribed)
   ) select jsonb_build_object('count',(select count(*) from members),
      'rows', coalesce(jsonb_agg(t),'[]'::jsonb)) into rows_json from
       (select * from members order by joined_at desc,email limit 30 offset greatest(0,(p->>'offset')::int)) t;
   return rows_json;
 end if;
 if staff_login then
   if op='me' then return '{"admin":true}'; end if;
   return '{"error":"denied"}';
 end if;
 if op='join' then
   if coalesce(p->>'course','') not in ('olympiad','fields') then return '{"error":"product"}'; end if;
   phone_no:=nullif(translate(p->>'phone',' -',''),'');
   school_name:=nullif(btrim(p->>'school'),'');
   if p->'privacy' is distinct from 'true'::jsonb or p->'guardian' is distinct from 'true'::jsonb
    or ((phone_no is not null or school_name is not null) and p->'optional' is distinct from 'true'::jsonb)
    or coalesce(btrim(p->>'name'),'') !~ '^[가-힣a-zA-Z· .-]{1,24}$'
    or coalesce(p->>'age','') !~ '^[1-9][0-9]?$' or length(school_name)>60 or phone_no !~ '^01[016789][0-9]{7,8}$'
   then return '{"error":"bad"}'; end if;
   insert into public.gmap_members(guardian,student_name,age,school,phone,course,consent_version,agreed_at)
   values(who,btrim(p->>'name'),(p->>'age')::int,school_name,phone_no,p->>'course','gmap-1',
    case when p->'promotions'='true'::jsonb then now() end)
   on conflict(guardian) do nothing;
 elsif op='withdraw' then
   update public.gmap_members set withdrawn_at=now() where guardian=who and withdrawn_at is null and agreed_at is not null;
 elsif op='close' then
   delete from public.gmap_sessions where guardian=who and not staff;
   delete from public.gmap_members where guardian=who;
   return '{"ok":true}';
 elsif op is distinct from 'me' then return '{"error":"bad"}';
 end if;
 select jsonb_build_object('name',student_name,'course',course,'subscribed',subscribed,'expires_at',expires_at)
 into member from public.gmap_member_status where guardian=who;
 return jsonb_build_object('profile',member,'admin',false);
end $$;
revoke all on function gmap_private.request(jsonb) from public;
grant execute on function gmap_private.request(jsonb) to anon,authenticated;
create function public.gmap_request(p jsonb) returns jsonb
language sql volatile security invoker set search_path='' as $$select gmap_private.request(p)$$;
revoke all on function public.gmap_request(jsonb) from public;
grant execute on function public.gmap_request(jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
