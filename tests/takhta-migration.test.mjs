import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { beforeAll, describe, expect, it } from 'vitest';

const directory = new URL('../supabase/migrations/', import.meta.url);
const files = readdirSync(directory).filter((name) => name.endsWith('.sql')).sort();
const LAST = '20261226000000_takhta_rebrand_and_exam_progress.sql';
const A = '00000000-0000-4000-8000-00000000000a';
const B = '00000000-0000-4000-8000-00000000000b';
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

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(platform);
  for (const file of files) {
    try { await db.exec(readFileSync(new URL(file, directory), 'utf8')); }
    catch (error) { throw new Error(`${file}: ${error.message}`); }
  }
  await db.exec(readFileSync(new URL(LAST, directory), 'utf8')); // safe to repeat
  await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values ('${A}', 'a@example.test', '{"full_name":"Learner A"}'), ('${B}', 'b@example.test', '{}')`);
}, 60_000);

const as = (uid, sql) => db.transaction(async (tx) => {
  await tx.exec(`set local role authenticated; set local request.uid = '${uid}';`);
  return tx.query(sql);
});

describe('the whole migration chain on a clean Postgres', () => {
  it('renames what people read', async () => {
    expect(JSON.stringify((await db.query('select name_ar, name_en from public.plans')).rows)).not.toMatch(/Fahim|فَهيم/);
    const stale = await db.query("select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and (prosrc ~ 'Founder of Fahim AI|Fahim Explorer|registrar_fingerprint' or prosrc like '%فَهيم%')");
    expect(stale.rows).toEqual([]);
  });

  it('issues, signs, and verifies a certificate end to end', async () => {
    await db.exec(`
      insert into public.progress (user_id, course_id, lesson_id, status, completion_percentage) select '${A}', course_id, id, 'completed', 100 from public.lessons where course_id = '${COURSE}';
      insert into public.quiz_results (user_id, quiz_id, score, percentage, submitted_at) select '${A}', id, 92, 92, now() from public.quizzes where course_id = '${COURSE}';
    `);
    const issued = (await as(A, `select public.issue_my_completion_certificate_v2('${COURSE}') as result`)).rows[0].result;
    expect(issued.certificateNumber).toMatch(/^TKH-\d{4}-[A-F0-9]{12}$/);
    const verified = async () => (await db.query('select public.verify_certificate_v3($1) as result', [issued.certificateNumber])).rows[0].result;
    const credential = await verified();
    expect(credential).toMatchObject({ status: 'issued', signature_valid: true, issuer_title: 'Founder of Takhta', learner_name: 'Learner A' });
    expect(credential.registry_fingerprint).toMatch(/^[a-f0-9]{64}$/);
  });

  it('keeps the credential signing prefix, so earlier signatures still verify', async () => {
    const { rows } = await db.query("select prosrc from pg_proc where proname = 'credential_signature_payload_v1'");
    expect(rows[0].prosrc).toContain('fahim-credential-v2');
  });

  it('stops a learner from writing a score and turning it into a certificate', async () => {
    const forge = `insert into public.quiz_results (user_id, quiz_id, attempt, percentage, passed, submitted_at) select '${B}', id, 1, 100, true, now() from public.quizzes where course_id = '${COURSE}'`;
    await expect(as(B, forge)).rejects.toThrow(/permission denied/);
    await expect(as(A, "update public.quiz_results set percentage = 100")).rejects.toThrow(/permission denied/);
    expect((await as(A, 'select percentage from public.quiz_results')).rows).toHaveLength(1);
    expect((await as(B, 'select percentage from public.quiz_results')).rows).toHaveLength(0);
    await expect(as(B, `insert into public.user_roles (user_id, role_id) select '${B}', id from public.roles where key = 'admin'`)).rejects.toThrow();
  });

  it('never exposes an answer key before grading', async () => {
    expect((await as(B, 'select prompt, choices from public.quiz_questions')).rows.length).toBeGreaterThan(0);
    await expect(as(B, 'select answer_key from public.quiz_questions')).rejects.toThrow(/permission denied/);
    await expect(as(B, 'select explanation from public.quiz_questions')).rejects.toThrow(/permission denied/);
  });

  it('still grades a real submission on the server', async () => {
    const quiz = (await db.query('select id from public.quizzes where course_id = $1', [COURSE])).rows[0].id;
    const key = (await db.query('select id, answer_key from public.quiz_questions where quiz_id = $1', [quiz])).rows;
    const responses = key.map((row) => ({ questionId: row.id, selectedIndex: row.answer_key.correctIndex }));
    const { rows } = await as(B, `select public.submit_course_assessment_v1('${quiz}', '${JSON.stringify(responses)}'::jsonb) as result`);
    expect(rows[0].result).toBeTruthy();
    const recorded = (await as(B, 'select percentage, passed from public.quiz_results')).rows;
    expect(recorded).toHaveLength(1);
    expect(Number(recorded[0].percentage)).toBe(100);
  });

  it('stops a learner from writing their own XP', async () => {
    await expect(as(A, `update public.profiles set xp = 999999 where id = '${A}'`)).rejects.toThrow(/permission denied/);
  });

  it('isolates exam progress by owner', async () => {
    await as(A, `insert into public.exam_progress (user_id, state) values ('${A}', '{"version":1}')`);
    expect((await as(A, 'select * from public.exam_progress')).rows).toHaveLength(1);
    expect((await as(B, 'select * from public.exam_progress')).rows).toHaveLength(0);
    expect((await as(B, `update public.exam_progress set state = '{}' where user_id = '${A}' returning user_id`)).rows).toHaveLength(0);
    await expect(as(B, `insert into public.exam_progress (user_id, state) values ('${A}', '{}')`)).rejects.toThrow();
    await expect(db.transaction(async (tx) => { await tx.exec('set local role anon'); return tx.query('select * from public.exam_progress'); })).rejects.toThrow(/permission denied/);
  });

  it('rejects exam documents that are not objects or are too large', async () => {
    await expect(as(B, `insert into public.exam_progress (user_id, state) values ('${B}', '[]')`)).rejects.toThrow();
    await expect(as(B, `insert into public.exam_progress (user_id, state) values ('${B}', jsonb_build_object('x', repeat('a', 2000001)))`)).rejects.toThrow();
  });
});
