-- Assessment integrity: scores, answer keys and course content are written by the server only.
-- Safe to run more than once. No row, table or policy that grants reading is removed.
--
-- Every write below already goes through the server API (service role) or a
-- `security definer` function, and neither is affected. The browser app never writes to
-- these tables or reads an answer key directly.

-- ---------------------------------------------------------------------------
-- 1. Scores are recorded by the grading function
-- ---------------------------------------------------------------------------

drop policy if exists "quiz_results_owner_read_write" on public.quiz_results;
drop policy if exists "quiz_results_owner_read" on public.quiz_results;
create policy "quiz_results_owner_read" on public.quiz_results
  for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete, truncate on public.quiz_results from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. The content a certificate depends on is authored by the server
-- ---------------------------------------------------------------------------

revoke insert, update, delete, truncate on
  public.courses, public.lessons, public.quizzes, public.quiz_questions
  from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Answer keys and explanations stay on the server until grading
-- ---------------------------------------------------------------------------

-- Row level security filters rows, not columns, so column grants do this part.
revoke select on public.quiz_questions from anon, authenticated;
grant select (id, quiz_id, type, prompt, choices, points, position)
  on public.quiz_questions to anon, authenticated;

notify pgrst, 'reload schema';
