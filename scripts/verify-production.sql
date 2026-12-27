select jsonb_build_object(
  'complete_onboarding', to_regprocedure('public.complete_onboarding_v1(jsonb)') is not null,
  'current_access', to_regprocedure('public.current_access_v1()') is not null,
  'authenticated_can_execute', has_function_privilege('authenticated', 'public.complete_onboarding_v1(jsonb)', 'execute'),
  'anon_can_execute', has_function_privilege('anon', 'public.complete_onboarding_v1(jsonb)', 'execute'),
  'project_columns', (
    select jsonb_agg(column_name order by column_name)
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'projects'
      and column_name in ('user_id', 'student_id', 'assignment_id', 'brief', 'success_criteria')
  ),
  'rls_enabled', (
    select bool_and(table_state.relrowsecurity)
    from pg_class table_state
    join pg_namespace table_schema on table_schema.oid = table_state.relnamespace
    where table_schema.nspname = 'public'
      and table_state.relname in (
        'profiles', 'subscriptions', 'projects', 'manual_payment_proofs',
        'support_tickets', 'content_items'
      )
  ),
  'policy_count', (
    select count(*) from pg_policies where schemaname = 'public'
  ),
  -- The next four must be true.
  'scores_are_server_written', not has_table_privilege('authenticated', 'public.quiz_results', 'insert, update, delete'),
  'course_content_is_server_written', not (
    has_table_privilege('authenticated', 'public.courses', 'insert, update, delete')
    or has_table_privilege('authenticated', 'public.lessons', 'insert, update, delete')
    or has_table_privilege('authenticated', 'public.quizzes', 'insert, update, delete')
    or has_table_privilege('authenticated', 'public.quiz_questions', 'insert, update, delete')
  ),
  'answer_keys_are_hidden', not (
    has_column_privilege('anon', 'public.quiz_questions', 'answer_key', 'select')
    or has_column_privilege('authenticated', 'public.quiz_questions', 'answer_key', 'select')
  ),
  'xp_is_protected', not has_column_privilege('authenticated', 'public.profiles', 'xp', 'update'),
  -- Review these by hand if they are not zero. They count rows that did not come from the
  -- grading function or the course owner. Zero does not prove that no row was altered.
  'scores_to_review', (
    select count(*) from public.quiz_results
    where grading_feedback ->> 'policy' is distinct from 'server_graded_course_assessment_v1'
  ),
  'quizzes_to_review', (
    select count(*) from public.quizzes q join public.courses c on c.id = q.course_id
    where q.created_by is not null and q.created_by is distinct from c.teacher_id
  ),
  'latest_migration', (
    select max(version) from supabase_migrations.schema_migrations
  )
) as verification;
