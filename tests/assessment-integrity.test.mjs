import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { beforeAll, describe, expect, it } from 'vitest';

const directory = new URL('../supabase/migrations/', import.meta.url);
const files = readdirSync(directory).filter((name) => name.endsWith('.sql')).sort();
const LOCK = '20261225000000_assessment_integrity.sql';
const LEARNER = '00000000-0000-4000-8000-00000000000a';
const OTHER = '00000000-0000-4000-8000-00000000000b';
const COURSE = 'f1000000-0000-4000-8000-000000000001';
let db;

/** What Supabase provides before the first migration runs, including pgcrypto outside `public`. */
const platform = `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema extensions; create extension pgcrypto with schema extensions;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{}', is_anonymous boolean default false, recovery_sent_at timestamptz, email_confirmed_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now());
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  create function auth.role() returns text language sql stable as $$ select 'authenticated'::text $$;
  create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
  grant usage on schema auth to anon, authenticated;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text, owner uuid);
  create function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name, '/') $$;
  create publication supabase_realtime;
  set search_path = public, extensions;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
`;

const read = (name) => readFileSync(new URL(name, directory), 'utf8');

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(platform);
  for (const file of files) {
    try { await db.exec(read(file)); }
    catch (error) { throw new Error(`${file}: ${error.message}`); }
  }
  await db.exec(read(LOCK)); // safe to repeat
  await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values ('${LEARNER}', 'a@example.test', '{"full_name":"Learner A"}'), ('${OTHER}', 'b@example.test', '{"full_name":"Learner B"}')`);
}, 60_000);

const as = (uid, sql, role = 'authenticated') => db.transaction(async (tx) => {
  await tx.exec(`set local role ${role}; set local request.uid = '${uid}';`);
  return tx.query(sql);
});

describe('assessment integrity on the full migration chain', () => {
  it.each(['anon', 'authenticated'])('gives %s no write access to scores or course content', async (role) => {
    const { rows } = await db.query(`
      select t as "table", p as privilege from unnest(array['quiz_results','courses','lessons','quizzes','quiz_questions']) t,
        unnest(array['insert','update','delete','truncate']) p
      where has_table_privilege($1, 'public.' || t, p) or (p in ('insert','update') and has_any_column_privilege($1, 'public.' || t, p))`, [role]);
    expect(rows).toEqual([]);
  });

  it('refuses a learner who writes a score, a quiz, a question or a course', async () => {
    for (const sql of [
      `insert into public.quiz_results (user_id, quiz_id, attempt, percentage, passed, submitted_at) select '${LEARNER}', id, 1, 100, true, now() from public.quizzes where course_id = '${COURSE}'`,
      'update public.quiz_results set percentage = 100',
      `insert into public.quizzes (course_id, created_by, title, is_published) values ('${COURSE}', '${LEARNER}', 'x', true)`,
      `update public.quiz_questions set answer_key = '{"correctIndex":0}'`,
      `insert into public.courses (title, teacher_id, is_published) values ('x', '${LEARNER}', true)`,
      'delete from public.lessons',
    ]) await expect(as(LEARNER, sql), sql).rejects.toThrow(/permission denied/);
  });

  it('hides answers and still shows the questions', async () => {
    for (const role of ['anon', 'authenticated']) for (const column of ['answer_key', 'explanation']) {
      await expect(as(OTHER, `select ${column} from public.quiz_questions`, role)).rejects.toThrow(/permission denied/);
    }
    expect((await as(OTHER, 'select prompt, choices from public.quiz_questions')).rows.length).toBeGreaterThan(0);
    const { rows } = await as(OTHER, `select public.course_assessment_v1('${COURSE}') as questions`);
    expect(rows[0].questions.length).toBeGreaterThan(0);
    expect(JSON.stringify(rows[0].questions)).not.toMatch(/correctIndex|answer_key|explanation/);
  });

  it('still grades a real submission, and keeps it private to its owner', async () => {
    const quiz = (await db.query('select id from public.quizzes where course_id = $1', [COURSE])).rows[0].id;
    const keys = (await db.query('select id, answer_key from public.quiz_questions where quiz_id = $1', [quiz])).rows;
    const responses = JSON.stringify(keys.map((row) => ({ questionId: row.id, selectedIndex: row.answer_key.correctIndex })));
    await as(LEARNER, `select public.submit_course_assessment_v1('${quiz}', '${responses}'::jsonb)`);
    expect((await as(LEARNER, 'select percentage::int, passed from public.quiz_results')).rows).toEqual([{ percentage: 100, passed: true }]);
    expect((await as(OTHER, 'select id from public.quiz_results')).rows).toEqual([]);
  });

  it('leaves the server API able to write', async () => {
    const { rows } = await db.query(`select t from unnest(array['quiz_results','courses','lessons','quizzes','quiz_questions']) t where not has_table_privilege('service_role', 'public.' || t, 'insert')`);
    expect(rows).toEqual([]);
  });

  it('stops a learner from editing their own XP', async () => {
    await expect(as(LEARNER, `update public.profiles set xp = 999999 where id = '${LEARNER}'`)).rejects.toThrow(/permission denied/);
  });

  it('reports the locks as in place in the production check', async () => {
    await db.exec("create schema if not exists supabase_migrations; create table if not exists supabase_migrations.schema_migrations (version text)");
    const { rows } = await db.query(readFileSync(new URL('../scripts/verify-production.sql', import.meta.url), 'utf8'));
    expect(rows[0].verification).toMatchObject({ scores_are_server_written: true, course_content_is_server_written: true, answer_keys_are_hidden: true, xp_is_protected: true, scores_to_review: 0, quizzes_to_review: 0 });
  });
});
