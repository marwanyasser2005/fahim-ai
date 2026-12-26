-- Takhta: product rename, and cloud backup for exam progress.
-- Safe to run more than once. No row is deleted and no credential is altered.

-- ---------------------------------------------------------------------------
-- 1. Names shown to people
-- ---------------------------------------------------------------------------

update public.plans set name_ar = 'تختة المجانية', name_en = 'Takhta Free' where code = 'free';
update public.plans set name_ar = 'تختة بلس', name_en = 'Takhta Plus' where code = 'plus_monthly';
update public.plans set name_ar = 'تختة بلس سنوي', name_en = 'Takhta Plus Annual' where code = 'plus_annual';

alter table public.certificates alter column issuer_name set default 'Takhta';

-- Function bodies carry the old name in user-visible strings. Rewrite those literals in
-- place: `create or replace` keeps each function's owner, grants, and signature.
-- Credentials already issued keep the title they were issued with, and internal
-- identifiers (policy names, the credential signing prefix) stay the same on purpose:
-- changing the prefix would invalidate every existing signature.
do $$
declare
  target record;
begin
  for target in
    select p.oid, pg_get_functiondef(p.oid) as definition
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prokind = 'f'
      and (p.prosrc like '%Founder of Fahim AI%' or p.prosrc like '%اشتراك فَهيم%' or p.prosrc like '%Fahim Explorer%'
        or p.prosrc like '%registrar_fingerprint%')
  loop
    execute replace(replace(replace(replace(target.definition,
      'Founder of Fahim AI', 'Founder of Takhta'),
      'اشتراك فَهيم', 'اشتراك تختة'),
      'Fahim Explorer', 'ضيف تختة'),
      -- verify_certificate_v3 returned this key misspelled, so the fingerprint never
      -- reached the verification page or the downloaded registry record.
      'registrar_fingerprint', 'registry_fingerprint');
  end loop;
end;
$$;

-- Issuing a certificate calls pgcrypto's digest(), which Supabase keeps in `extensions`.
-- With `search_path = public` the call failed at run time and no certificate was issued.
alter function public.issue_my_completion_certificate_v2(uuid) set search_path = public, extensions;

-- New certificate numbers use the new prefix. Existing FAH- numbers stay valid.
create or replace function public.generate_certificate_number_v2()
returns text
language sql
volatile
set search_path = public
as $$
  select 'TKH-' || to_char(now(), 'YYYY') || '-' || upper(substr(encode(extensions.gen_random_bytes(8), 'hex'), 1, 12));
$$;
revoke all on function public.generate_certificate_number_v2() from public, anon, authenticated;
grant execute on function public.generate_certificate_number_v2() to service_role;

-- ---------------------------------------------------------------------------
-- 2. Assessment scores are written by the server only
-- ---------------------------------------------------------------------------

-- The original policy let a learner insert or edit their own quiz_results. Certificates
-- are issued from those rows, so a forged 100% produced a genuine signed certificate.
-- Grading functions are `security definer` and are not affected.
drop policy if exists "quiz_results_owner_read_write" on public.quiz_results;
drop policy if exists "quiz_results_owner_read" on public.quiz_results;
create policy "quiz_results_owner_read" on public.quiz_results
  for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete, truncate on public.quiz_results from anon, authenticated;

-- RLS filters rows, not columns, so every published question exposed its answer key and
-- explanation to any client. The assessment functions read them as their owner.
revoke select on public.quiz_questions from anon, authenticated;
grant select (id, quiz_id, type, prompt, choices, points, position) on public.quiz_questions to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Exam progress: one document per learner, merged on the client by attempt id
-- ---------------------------------------------------------------------------

create table if not exists public.exam_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  updated_at timestamptz not null default now(),
  -- About 3000 attempts, the client's own cap, with room to spare.
  constraint exam_progress_size check (octet_length(state::text) <= 2000000)
);

comment on table public.exam_progress is 'Learner-owned exam practice history and study plan. Readable and writable only by its owner.';

alter table public.exam_progress enable row level security;
revoke all on public.exam_progress from public, anon, authenticated;
grant select, insert, update, delete on public.exam_progress to authenticated;

drop policy if exists exam_progress_own on public.exam_progress;
create policy exam_progress_own on public.exam_progress
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

notify pgrst, 'reload schema';
