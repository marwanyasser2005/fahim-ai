-- Exam practice, shared with a class only by the student's own choice.
--
-- A student opts in per class and can stop at any time, which deletes the row. What is
-- shared is one band per topic and its recurring mistake: no questions, answers, or
-- scores. A teacher never reads a student's row; they get counts, and only for groups of
-- three or more.

create table if not exists public.exam_class_shares (
  class_id uuid not null,
  user_id uuid not null,
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) <= 100),
  updated_at timestamptz not null default now(),
  primary key (class_id, user_id),
  -- Leaving the class ends the sharing.
  foreign key (class_id, user_id) references public.class_members (class_id, user_id) on delete cascade
);

comment on table public.exam_class_shares is 'Opt-in exam practice summary per class. Written only through share_exam_progress_v1; teachers read only class_exam_signal_v1.';

alter table public.exam_class_shares enable row level security;
revoke all on public.exam_class_shares from public, anon, authenticated;
grant select on public.exam_class_shares to authenticated;
drop policy if exists exam_class_shares_own on public.exam_class_shares;
create policy exam_class_shares_own on public.exam_class_shares
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.my_exam_classes_v1()
returns table (class_id uuid, title text, subject text, sharing boolean, shared_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select class.id, class.title, class.subject, share.user_id is not null, share.updated_at
  from public.class_members member
  join public.classes class on class.id = member.class_id
  left join public.exam_class_shares share on share.class_id = member.class_id and share.user_id = member.user_id
  where member.user_id = auth.uid() and member.role = 'student' and class.status = 'active'
  order by class.title;
$$;

create or replace function public.share_exam_progress_v1(p_class_id uuid, p_items jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.class_members member where member.class_id = p_class_id and member.user_id = auth.uid() and member.role = 'student') then
    raise exception 'You are not a student in this class.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 100 or exists (
    select 1 from jsonb_array_elements(p_items) item
    where jsonb_typeof(item) <> 'object'
       or coalesce(item ->> 'concept', '') !~ '^[a-z0-9-]{2,40}$'
       or coalesce(item ->> 'band', '') not in ('weak', 'growing', 'solid')
       or coalesce(item ->> 'slip', 'none') !~ '^[a-z0-9-]{2,40}$'
  ) then
    raise exception 'invalid_items' using errcode = '22023';
  end if;
  insert into public.exam_class_shares (class_id, user_id, items, updated_at)
  -- Keep the known fields only, whatever else the client sent.
  select p_class_id, auth.uid(), coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('concept', item ->> 'concept', 'band', item ->> 'band', 'slip', item ->> 'slip'))), '[]'::jsonb), now()
  from jsonb_array_elements(p_items) item
  on conflict (class_id, user_id) do update set items = excluded.items, updated_at = excluded.updated_at;
end;
$$;

create or replace function public.stop_exam_sharing_v1(p_class_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.exam_class_shares where class_id = p_class_id and user_id = auth.uid();
$$;

create or replace function public.class_exam_signal_v1(p_class_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not exists (select 1 from public.classes class where class.id = p_class_id and public.is_org_member(class.organization_id, array['owner','admin','teacher'])) then
    raise exception 'Teacher access required.' using errcode = '42501';
  end if;
  with item as (
    -- One vote per student per topic, even if a client repeats a topic.
    select distinct on (share.user_id, entry ->> 'concept') share.user_id, entry ->> 'concept' as concept, entry ->> 'band' as band, entry ->> 'slip' as slip
    from public.exam_class_shares share, jsonb_array_elements(share.items) entry
    where share.class_id = p_class_id
    order by share.user_id, entry ->> 'concept'
  ), topic as (
    select concept, count(*) as learners, count(*) filter (where band = 'weak') as weak
    from item group by concept having count(*) >= 3
  ), repeated as (
    select distinct on (concept) concept, slip, count(*) as learners
    from item where slip is not null
    group by concept, slip having count(*) >= 3
    order by concept, count(*) desc, slip
  )
  select jsonb_build_object(
    'sharing', (select count(*) from public.exam_class_shares share where share.class_id = p_class_id),
    'topics', coalesce((select jsonb_agg(jsonb_build_object(
      'concept', topic.concept, 'learners', topic.learners,
      -- One or two weak students in a small class could be recognised, so say nothing.
      'weak', case when topic.weak >= 3 then topic.weak end,
      'slip', repeated.slip, 'slipLearners', repeated.learners
    ) order by topic.weak desc, topic.learners desc, topic.concept)
    from topic left join repeated on repeated.concept = topic.concept), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

revoke all on function public.my_exam_classes_v1(), public.share_exam_progress_v1(uuid, jsonb), public.stop_exam_sharing_v1(uuid), public.class_exam_signal_v1(uuid) from public, anon;
grant execute on function public.my_exam_classes_v1(), public.share_exam_progress_v1(uuid, jsonb), public.stop_exam_sharing_v1(uuid), public.class_exam_signal_v1(uuid) to authenticated;

notify pgrst, 'reload schema';
