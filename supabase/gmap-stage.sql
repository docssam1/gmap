begin;
alter table public.gmap_members drop constraint gmap_members_age_check;
alter table public.gmap_members add constraint gmap_members_stage_check
 check(age in (5,6,7,101,102,103,104,105,106)) not valid;
comment on column public.gmap_members.age is '5–7 years or primary grade code 101–106. Earlier rows retain numeric age.';
do $$
declare code text;
begin
 code:=pg_get_functiondef('gmap_private.request(jsonb)'::regprocedure);
 if position('^[1-9][0-9]?$' in code)=0 then raise exception 'Check previous validation'; end if;
 execute replace(code,'^[1-9][0-9]?$','^(5|6|7|10[1-6])$');
end $$;
commit;
