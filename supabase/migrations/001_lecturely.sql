-- Run manually in the Supabase SQL Editor.
create table public.lecturely_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  profile jsonb not null check (
    jsonb_typeof(profile) = 'object'
    and profile ? 'threshold'
    and (profile->>'threshold')::numeric between 1 and 100
  ),
  revision bigint not null default 0 check (revision >= 0)
);
create table public.lecturely_subjects (
  user_id uuid not null references public.lecturely_settings(user_id) on delete cascade,
  id text not null check (length(id) > 0),
  name text not null check (length(trim(name)) > 0),
  code text not null default '',
  color text not null default '#4489ff',
  portal numeric check (portal between 0 and 100),
  archived boolean not null default false,
  primary key (user_id, id)
);
create table public.lecturely_logs (
  user_id uuid not null,
  id text not null check (length(id) > 0),
  date date not null,
  subject text not null,
  count integer not null check (count between 1 and 20),
  status text not null check (status in ('present', 'absent', 'canceled')),
  primary key (user_id, id),
  foreign key (user_id, subject) references public.lecturely_subjects(user_id, id) on delete cascade
);
create table public.lecturely_timetable (
  user_id uuid not null,
  position integer not null check (position >= 0),
  day integer not null check (day between 0 and 6),
  time time not null,
  subject text not null,
  primary key (user_id, position),
  foreign key (user_id, subject) references public.lecturely_subjects(user_id, id) on delete cascade
);

alter table public.lecturely_settings enable row level security;
alter table public.lecturely_subjects enable row level security;
alter table public.lecturely_logs enable row level security;
alter table public.lecturely_timetable enable row level security;
create policy own_settings on public.lecturely_settings for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_subjects on public.lecturely_subjects for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_logs on public.lecturely_logs for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_timetable on public.lecturely_timetable for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.lecturely_settings, public.lecturely_subjects, public.lecturely_logs, public.lecturely_timetable from anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.lecturely_settings, public.lecturely_subjects, public.lecturely_logs, public.lecturely_timetable to authenticated;

create function public.lecturely_get_tracker() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('revision', s.revision, 'tracker', jsonb_build_object(
    'profile', s.profile,
    'subjects', coalesce((select jsonb_agg(to_jsonb(x) - 'user_id' order by x.id) from public.lecturely_subjects x where x.user_id = s.user_id), '[]'::jsonb),
    'logs', coalesce((select jsonb_agg(to_jsonb(x) - 'user_id' order by x.date, x.id) from public.lecturely_logs x where x.user_id = s.user_id), '[]'::jsonb),
    'timetable', coalesce((select jsonb_agg(jsonb_build_object('day', x.day, 'time', left(x.time::text, 5), 'subject', x.subject) order by x.position) from public.lecturely_timetable x where x.user_id = s.user_id), '[]'::jsonb)
  )) from public.lecturely_settings s where s.user_id = (select auth.uid());
$$;

create function public.lecturely_save_tracker(p_tracker jsonb, p_revision bigint, p_import boolean default false) returns bigint
language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  current_revision bigint;
  inserted integer;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if jsonb_typeof(p_tracker->'profile') is distinct from 'object'
    or jsonb_typeof(p_tracker->'subjects') is distinct from 'array'
    or jsonb_typeof(p_tracker->'logs') is distinct from 'array'
    or jsonb_typeof(p_tracker->'timetable') is distinct from 'array'
    or coalesce((p_tracker->'profile'->>'threshold')::numeric, 0) not between 1 and 100
  then raise exception 'Invalid tracker data'; end if;
  insert into public.lecturely_settings(user_id, profile) values (uid, p_tracker->'profile')
    on conflict (user_id) do nothing;
  get diagnostics inserted = row_count;
  select revision into current_revision from public.lecturely_settings where user_id = uid for update;
  if p_import and inserted = 0 then raise exception 'Cloud tracker already exists; import is disabled'; end if;
  if current_revision is distinct from p_revision then raise exception 'Tracker changed in another session. Reload before saving.'; end if;
  delete from public.lecturely_logs where user_id = uid;
  delete from public.lecturely_timetable where user_id = uid;
  delete from public.lecturely_subjects where user_id = uid;
  insert into public.lecturely_subjects(user_id, id, name, code, color, portal, archived)
    select uid, x.id, x.name, coalesce(x.code, ''), coalesce(x.color, '#4489ff'), x.portal, coalesce(x.archived, false)
    from jsonb_to_recordset(p_tracker->'subjects') as x(id text, name text, code text, color text, portal numeric, archived boolean);
  insert into public.lecturely_logs(user_id, id, date, subject, count, status)
    select uid, x.id, x.date, x.subject, x.count, x.status
    from jsonb_to_recordset(p_tracker->'logs') as x(id text, date date, subject text, count integer, status text);
  insert into public.lecturely_timetable(user_id, position, day, time, subject)
    select uid, (x.ordinality - 1)::integer, (x.value->>'day')::integer, (x.value->>'time')::time, x.value->>'subject'
    from jsonb_array_elements(p_tracker->'timetable') with ordinality as x(value, ordinality);
  update public.lecturely_settings set profile = p_tracker->'profile', revision = current_revision + 1 where user_id = uid;
  return current_revision + 1;
end;
$$;
revoke all on function public.lecturely_get_tracker() from public, anon;
revoke all on function public.lecturely_save_tracker(jsonb, bigint, boolean) from public, anon;
grant execute on function public.lecturely_get_tracker() to authenticated;
grant execute on function public.lecturely_save_tracker(jsonb, bigint, boolean) to authenticated;
