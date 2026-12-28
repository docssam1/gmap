-- GMAP uses HS only to verify the mailbox. No writes to auth.users or HS passwords.
create table gmap_private.passwords (
 guardian uuid primary key references auth.users(id) on delete cascade,
 email_at_setup text not null,
 verifier text not null,
 changed_at timestamptz not null default now()
);
create table gmap_private.setup_codes (
 authentication uuid primary key,
 guardian uuid not null references auth.users(id) on delete cascade,
 email_at_setup text not null,
 digest text unique,
 expires_at timestamptz not null
);
alter table gmap_private.passwords enable row level security;
alter table gmap_private.setup_codes enable row level security;
revoke all on gmap_private.passwords,gmap_private.setup_codes from public,anon,authenticated;

-- Only the private dispatcher can call the legacy session implementation.
alter function gmap_private.request(jsonb) rename to membership;
revoke execute on function gmap_private.membership(jsonb) from public,anon,authenticated;

create function gmap_private.request(p jsonb) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare
 op text:=p->>'action';
 uid uuid:=auth.uid();
 owner_id uuid;
 mailbox text;
 auth_id uuid;
 proof text;
 secret text:=p->>'password';
 stored text;
 bearer text;
 bucket text;
 result jsonb;
begin
 if p is null or octet_length(p::text)>2500 then return '{"error":"bad"}'; end if;
 if op='exchange' then return '{"error":"refresh"}'; end if;
 if op='begin_setup' then
   -- Only a fresh, verified OTP session may obtain a one-time password setup ticket.
   select s.id,lower(u.email) into auth_id,mailbox from auth.users u
    join auth.sessions s on s.user_id=u.id
    where u.id=uid and s.id::text=auth.jwt()->>'session_id'
    and s.created_at>now()-interval '10 minutes'
    and u.email_confirmed_at is not null and u.email is not null and not u.is_sso_user
    and u.deleted_at is null and not u.is_anonymous
    and (u.banned_until is null or u.banned_until<now())
    and exists(select 1 from jsonb_array_elements(auth.jwt()->'amr') a where a->>'method'='otp');
   if not found then return '{"error":"expired"}'; end if;
   delete from gmap_private.setup_codes where expires_at<=now();
   proof:=encode(extensions.gen_random_bytes(32),'hex');
   insert into gmap_private.setup_codes values(auth_id,uid,mailbox,
     encode(extensions.digest(proof,'sha256'),'hex'),now()+interval '10 minutes')
     on conflict do nothing;
   if not found then return '{"error":"expired"}'; end if;
   return jsonb_build_object('ticket',proof,'configured',exists(
     select from gmap_private.passwords where guardian=uid and email_at_setup=mailbox));
 elsif op='set_password' then
   if jsonb_typeof(p->'password') is distinct from 'string' or char_length(secret)<10 or octet_length(secret)>72 or secret ~ '^[[:space:]]*$'
    then return '{"error":"weak"}'; end if;
   select t.guardian,t.email_at_setup into owner_id,mailbox
     from gmap_private.setup_codes t join auth.users u on u.id=t.guardian
     where t.digest=encode(extensions.digest(p->>'ticket','sha256'),'hex')
     and t.expires_at>now() and t.email_at_setup=lower(u.email) and u.email_confirmed_at is not null
     and u.deleted_at is null and not u.is_anonymous and (u.banned_until is null or u.banned_until<now());
   if not found then return '{"error":"expired"}'; end if;
   delete from public.gmap_attempt_limits where key='pwd:'||encode(extensions.digest(mailbox,'sha256'),'hex');
   perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 431));
   update gmap_private.setup_codes set digest=null where guardian=owner_id
     and digest=encode(extensions.digest(p->>'ticket','sha256'),'hex') and expires_at>clock_timestamp();
   if not found then return '{"error":"expired"}'; end if;
   update gmap_private.setup_codes set digest=null where guardian=owner_id;
   insert into gmap_private.passwords(guardian,email_at_setup,verifier)
     values(owner_id,mailbox,extensions.crypt(secret,extensions.gen_salt('bf',11)))
     on conflict(guardian) do update set email_at_setup=excluded.email_at_setup,
       verifier=excluded.verifier, changed_at=now();
   delete from public.gmap_sessions where guardian=owner_id and not staff;
 elsif op='login' then
   mailbox:=lower(btrim(p->>'email'));
   if mailbox is null or length(mailbox)>254 or position('@' in mailbox)<2
    or jsonb_typeof(p->'password') is distinct from 'string' or char_length(secret)<10 or octet_length(secret)>72
    then return '{"error":"credentials"}'; end if;
   bucket:='pwd:'||encode(extensions.digest(mailbox,'sha256'),'hex');
   if public.gmap_attempt(bucket)>5 then return '{"error":"limited"}'; end if;
   select u.id into owner_id from auth.users u where u.email=mailbox and u.email_confirmed_at is not null
     and u.deleted_at is null and not u.is_anonymous and not u.is_sso_user
     and (u.banned_until is null or u.banned_until<now());
   if owner_id is not null then
     perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 431));
     select verifier into stored from gmap_private.passwords
       where guardian=owner_id and email_at_setup=mailbox;
   end if;
   -- Same work and same error on missing credentials.
   if extensions.crypt(secret,coalesce(stored,extensions.gen_salt('bf',11))) is distinct from stored
     or stored is null then return '{"error":"credentials"}'; end if;
   delete from public.gmap_attempt_limits where key=bucket;
 else
   if op='close' then
     select guardian into owner_id from public.gmap_sessions where not staff
       and digest=encode(extensions.digest(p->>'token','sha256'),'hex') and expires_at>now();
     if not found then return '{"error":"expired"}'; end if;
     perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 431));
     result:=gmap_private.membership(p);
     if result->>'ok'='true' then
       delete from gmap_private.passwords where guardian=owner_id;
       delete from gmap_private.setup_codes where guardian=owner_id;
     end if;
     return result;
   end if;
   return gmap_private.membership(p);
 end if;
 bearer:=encode(extensions.gen_random_bytes(32),'hex');
 delete from public.gmap_sessions where expires_at<now();
 insert into public.gmap_sessions(digest,guardian,staff,expires_at)
   values(encode(extensions.digest(bearer,'sha256'),'hex'),owner_id,false,now()+interval '6 hours');
 return jsonb_build_object('token',bearer);
end $$;
revoke all on function gmap_private.request(jsonb) from public;
grant execute on function gmap_private.request(jsonb) to anon,authenticated;
create or replace function public.gmap_request(p jsonb) returns jsonb
language sql volatile security invoker set search_path='' as $$
 select case when p->>'action'='material' then gmap_private.material_for(p->>'token')
 else gmap_private.request(p) end
$$;
notify pgrst,'reload schema';
