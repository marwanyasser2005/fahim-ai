import { test, expect } from '@playwright/test';

// Browser contract suite with mocked transport. Does not certify live AI or database RLS.
async function fixtures(page, language = 'ar') {
  await page.addInitScript((lang) => localStorage.setItem('fahim-language', lang), language);
  const id = '00000000-0000-4000-8000-000000000001';
  const user = { id, aud: 'authenticated', role: 'authenticated', is_anonymous: true, app_metadata: {}, user_metadata: { full_name: 'Fixture Learner' }, created_at: new Date().toISOString() };
  const jwt = `${Buffer.from('{}').toString('base64url')}.${Buffer.from(JSON.stringify({ sub: id, exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url')}.fixture`;
  await page.route('https://fixture.supabase.co/**', async (route) => {
    const url = route.request().url();
    let body = [];
    if (url.includes('/auth/v1/signup') || url.includes('/auth/v1/token')) body = { access_token: jwt, refresh_token: 'fixture-refresh', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, token_type: 'bearer', user };
    else if (url.includes('/auth/v1/user')) body = user;
    else if (url.includes('current_access_v1')) body = { status: 'active', onboardingComplete: true, canUseCore: true };
    await route.fulfill({ json: body });
  });
}

const sessionId = '00000000-0000-4000-8000-000000000002';
function agentResult(overrides = {}) {
  return { sessionId, conceptKey: 'force', awaiting: true, prompt: 'ليه التسارع بيتضاعف لما القوة تتضاعف والكتلة ثابتة؟', expects: 'choice', item: { question: 'Force?', options: ['القوة المحصلة مقسومة على الكتلة', 'التسارع مستقل عن القوة', 'الكتلة بتزيد تلقائيًا', 'القوة بتقل مع التسارع'] }, mastery: .2, ability: 0, attempts: 0, stage: 'diagnose', confidence: .25, state: { conceptKey: 'force', sources: [] }, ...overrides };
}
async function agentFixture(page) {
  let turn = 0;
  await page.route('**/api/agent', async (route) => {
    const body = route.request().postDataJSON();
    let result;
    if (!body.learnerInput) result = agentResult();
    else if (body.learnerInput.answerIndex !== undefined) { turn += 1; result = agentResult({ expects: 'text', prompt: 'طبّق الفكرة بمثال جديد واشرح السبب.', item: null, attempts: turn, mastery: .6, stage: 'prove', state: { conceptKey: 'force', explanation: 'عند ثبات الكتلة، القوة المحصلة بتحدد مقدار التسارع. جرّب تحسبه لجسم كتلته 2 كجم وقوة 6 نيوتن.', sources: [] } }); }
    else result = agentResult({ awaiting: false, prompt: null, expects: null, item: null, stage: 'complete', summary: 'اتحفظت محاولتك، والمراجعة الجاية بعد يومين.', attempts: 2, mastery: .85 });
    await route.fulfill({ contentType: 'application/x-ndjson', body: [{ type: 'meta', sessionId, generationId: 'fixture', conceptKey: 'force' }, { type: 'result', result }, { type: 'done' }].map((entry) => JSON.stringify(entry)).join('\n') + '\n' });
  });
}

test('open exploration, diagnostic resume, explanation and completion', async ({ page }) => {
  await fixtures(page); await agentFixture(page);
  await page.goto('/agent?goal=لماذا%20تتناسب%20القوة%20مع%20التسارع');
  await expect(page.getByRole('heading', { name: 'افهم الفكرة، وجرّبها بنفسك' })).toBeVisible();
  await page.getByRole('button', { name: 'ابدأ جلسة موثّقة' }).click();
  await expect(page.getByRole('button', { name: /القوة المحصلة مقسومة/ })).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'استكمال الجلسة' }).click();
  await expect(page.getByRole('button', { name: /القوة المحصلة مقسومة/ })).toBeVisible();
  await page.getByRole('button', { name: /القوة المحصلة مقسومة/ }).click();
  await page.getByRole('button', { name: 'تأكيد المحاولة' }).click();
  await expect(page.getByText('عند ثبات الكتلة، القوة المحصلة بتحدد مقدار التسارع.', { exact: false })).toBeVisible();
  await page.getByPlaceholder('اشرح بطريقتك: ليه ده بيحصل؟ وادّينا مثال صغير…').fill('لأن القوة المحصلة تساوي الكتلة في التسارع، فعند ثبات الكتلة لو القوة زادت للضعف التسارع يزيد للضعف.');
  await page.getByRole('button', { name: 'إرسال التفسير' }).click();
  await expect(page.getByText('اكتملت الجولة', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('fahim-agent-session-v2'))).toBeNull();
});

test('Egyptian Arabic and English quality reports render without horizontal overflow', async ({ page }) => {
  await fixtures(page, 'en');
  await page.goto('/ai-quality');
  await expect(page.getByRole('heading', { name: 'What have we actually tested?' })).toBeVisible();
  await expect(page.getByText('120/120', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
});

test('new browser context does not inherit an unfinished session', async ({ page }) => {
  await fixtures(page); await agentFixture(page);
  await page.goto('/agent');
  await expect(page.getByRole('button', { name: 'استكمال الجلسة' })).toHaveCount(0);
  await page.getByPlaceholder('مثال: لماذا تتناسب القوة مع التسارع؟').fill('عايز أفهم الحركة والتسارع');
  await page.getByRole('button', { name: 'ابدأ جلسة موثّقة' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
});

test('learner caption excerpts reach the agent only after explicit handoff', async ({ page }) => {
  await fixtures(page); await agentFixture(page);
  const excerpt = { id: 'caption-file', title: 'Physics captions · 00:01', text: 'Net force equals mass multiplied by acceleration. At constant mass, doubling net force doubles acceleration.' };
  await page.addInitScript(data => sessionStorage.setItem('fahim-vault-handoff', JSON.stringify([data])), excerpt);
  await page.goto('/agent?vault=1&goal=ليه%20القوة%20بتغيّر%20التسارع');
  await expect(page.getByText('المقاطع بس بتتبعت للـAI', { exact: false })).toBeVisible();
  const request = page.waitForRequest(req => req.url().endsWith('/api/agent'));
  await page.getByRole('button', { name: 'ابدأ جلسة موثّقة' }).click();
  expect((await request).postDataJSON().sourceContext).toEqual([excerpt]);
  await expect(page.getByRole('button', { name: /القوة المحصلة مقسومة/ })).toBeVisible();
});

test('caption file is indexed locally and its retrieved passage starts an agent session', async ({ page }) => {
  await fixtures(page); await agentFixture(page);
  await page.goto('/knowledge-vault');
  const captions = '1\n00:00:01,000 --> 00:00:12,000\nNet force equals mass multiplied by acceleration. At constant mass, doubling net force doubles acceleration. A two kilogram object under six newtons accelerates at three metres per second squared.\n';
  await page.locator('input[type=file]').setInputFiles({ name: 'physics.srt', mimeType: 'text/plain', buffer: Buffer.from(captions) });
  await expect(page.getByText('physics.srt', { exact: true })).toBeVisible();
  await page.getByPlaceholder('ما الفرق بين الانقسام المتساوي والمنصف؟').fill('net force acceleration');
  await page.getByRole('button', { name: 'ابحث داخل مصادرك' }).click();
  await page.getByRole('button', { name: 'ابدأ جلسة فهم بالمقاطع دي' }).click();
  await expect(page.getByText('المقاطع بس بتتبعت للـAI', { exact: false })).toBeVisible();
  const pending = page.waitForRequest(req => req.url().endsWith('/api/agent'));
  await page.getByRole('button', { name: 'ابدأ جلسة موثّقة' }).click();
  const excerpts = (await pending).postDataJSON().sourceContext;
  expect(excerpts).toHaveLength(1);
  expect(excerpts[0].title).toContain('physics.srt');
  expect(excerpts[0].text).toContain('[Time 00:00:01');
  expect(excerpts[0].text).toContain('Net force equals mass');
});

test('personal path uses saved progress, retries failures, replans and grades server-side', async ({ page }) => {
  await fixtures(page);
  const pathId = '00000000-0000-4000-8000-000000000003';
  const lessonId = '00000000-0000-4000-8000-000000000004';
  const text = { ar: 'تطبيق قانون نيوتن', en: 'Apply Newton’s law' };
  let saved = false; let failSave = true; let writes = 0;
  const path = { id: pathId, title: text, description: text, outcomes: [text], goal: text.ar, level: 'beginner', durationWeeks: 2, weeklyMinutes: 180, version: 1, createdAt: new Date().toISOString(), modules: [{ index: 0, title: text, lessons: [{ id: lessonId, title: text, summary: text, practice: text, type: 'practice', durationMinutes: 30, position: 0 }] }], adaptivePlan: { remainingLessons: 1, estimatedWeeksRemaining: 1, reviewMinutesPerWeek: 0 } };
  await page.route('**/api/learning-paths**', async route => {
    if (route.request().method() === 'POST') {
      const body = route.request().postDataJSON();
      if (body.action === 'lesson-content') {
        const lesson = { text: '## مثال عملي\nجسم كتلته 2 كجم وقوة محصلة 6 نيوتن: التسارع 3 متر لكل ثانية تربيع.\n\nجرّب بنفسك: لو القوة اتضاعفت، إيه اللي يتغيّر؟', generatedAt: new Date().toISOString(), qualityVersion: 'fixture', sourceCheck: 'not-checked' };
        path.modules[0].lessons[0].teaching = { ar: lesson };
        await route.fulfill({ json: { lesson } }); return;
      }
      if (body.action === 'replan') { path.weeklyMinutes = body.weeklyMinutes; path.version += 1; }
    }
    path.adaptivePlan.remainingLessons = saved ? 0 : 1;
    await route.fulfill({ json: route.request().url().includes('?id=') || route.request().method() === 'POST' ? { path } : { paths: [] } });
  });
  await page.route('https://fixture.supabase.co/rest/v1/progress**', async route => {
    if (route.request().method() === 'POST') {
      writes += 1;
      if (failSave) { failSave = false; await route.fulfill({ status: 503, json: { message: 'Retry fixture' } }); return; }
      saved = true; await route.fulfill({ json: [] }); return;
    }
    await route.fulfill({ json: saved ? [{ lesson_id: lessonId, status: 'completed', completion_percentage: 100 }] : [] });
  });
  await page.route('**/rpc/course_assessment_v1', route => route.fulfill({ json: [{ quizId: pathId, questionId: lessonId, prompt: 'كتلة 2 كجم وقوة 6 نيوتن: التسارع؟', choices: ['3 متر/ث²', '12 متر/ث²', '2 متر/ث²', '6 متر/ث²'], points: 1, position: 0 }] }));
  await page.route('**/rpc/submit_course_assessment_v1', route => route.fulfill({ json: { attempt: 1, correctCount: 1, questionCount: 1, percentage: 100, passed: true, feedback: [] } }));
  await page.goto('/personal-paths?goal=عايز%20أطبق%20قانون%20نيوتن%20بمثال%20عملي');
  await page.getByRole('button', { name: 'ابنِ مساري الآن' }).click();
  await expect(page.getByRole('heading', { name: text.ar }).first()).toBeVisible();
  await page.getByRole('button', { name: 'افتح شرح الدرس والمثال' }).click();
  await expect(page.getByRole('heading', { name: 'مثال عملي' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'إلغاء الاكتمال' })).toHaveCount(0);
  await page.getByRole('button', { name: 'أكملت الدرس', exact: true }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('button', { name: 'إلغاء الاكتمال' })).toHaveCount(0);
  await page.getByRole('button', { name: 'أكملت الدرس', exact: true }).click();
  await expect(page.getByRole('button', { name: 'إلغاء الاكتمال' })).toBeVisible();
  expect(writes).toBe(2);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'إلغاء الاكتمال' })).toBeVisible();
  await page.getByRole('spinbutton').fill('60');
  await page.getByRole('button', { name: 'عدّل الجدول واحفظ النسخة' }).click();
  await expect(page.getByText('نسخة 2.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /3 متر\/ث²/ }).click();
  await page.getByRole('button', { name: 'أرسل الإجابات' }).click();
  await expect(page.getByText('اجتزت التقييم.', { exact: true })).toBeVisible();
});

test('public credential verification never labels an invalid signature as authentic', async ({ page }) => {
  await fixtures(page);
  await page.route('**/rpc/verify_certificate_v3', route => route.fulfill({ json: { id: sessionId, certificate_number: 'FAH-2026-000000000001', status: 'issued', signature_valid: false, issued_at: '2026-10-07T00:00:00Z', learner_name: 'Synthetic learner', course_title: 'Synthetic path', evidence: { completedLessons: 1, totalLessons: 1, finalAssessmentScore: 80 } } }));
  await page.goto(`/verify/${sessionId}`);
  await expect(page.getByText('السجل موجود، لكن صحة الشهادة غير مؤكدة', { exact: false })).toBeVisible();
  await expect(page.getByText('الشهادة صادرة وتوقيعها مطابق لسجل رسّخلي.', { exact: true })).toHaveCount(0);
  await expect(page.getByText('دي شهادة إتمام من رسّخلي، مش اعتماد حكومي', { exact: false })).toBeVisible();
});

for (const lang of ['ar', 'en']) {
  test('Rassikhli preview and tutor links in ' + lang, async ({ page }) => {
    await fixtures(page, lang);
    await page.goto('/');
    await expect(page.locator(".fahim-navigation .fahim-v32-symbol img")).toBeVisible();
    await expect(page.locator('.rs-message h1')).toContainText(lang === 'ar' ? 'افهمها' : 'Learn it');
    const steps = page.locator('.hero-story-steps button');
    await steps.nth(1).click();
    await expect(steps.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.hero-story-content h2')).toHaveText(lang === 'ar' ? 'فرضية التشخيص' : 'Hypothesis');
    await steps.nth(2).click();
    const choices = page.locator(".rs-practice button");
    await choices.first().click();
    await expect(page.locator(".rs-practice [role=status]")).toContainText(lang === "ar" ? "جرّب تاني" : "Try again");
    await choices.nth(1).click();
    await expect(page.locator(".rs-practice [role=status]")).toContainText(lang === "ar" ? "صح!" : "Correct!");
    await page.goto('/ask-fahim?source=bookmark');
    await expect(page).toHaveURL(/\/tutor\?source=bookmark/);
  });
}

test('study without cloud services and retry mistakes', async ({page})=>{
  await page.route('https://fixture.supabase.co/**',r=>r.abort());
  await page.goto('/practice');
  for (const answer of ['3','250','8','1/2','99%','20']) {
    await page.locator('.rs-answers').getByText(answer,{exact:true}).click();
    await page.locator('.rs-note button').click();
  }
  await expect(page.locator('.rs-sheet h2')).toContainText('5 / 6');
  await page.getByRole('button',{name:'راجع أخطائي'}).click();
  await expect(page.locator('.rs-meter')).toContainText('1 / 1');
  await page.locator('.rs-answers').getByText('4',{exact:true}).click();
  await page.locator('.rs-note button').click();
  await expect(page.locator('.rs-sheet h2')).toContainText('1 / 1');
  await page.getByRole('button',{name:'خطة الامتحان'}).click();
  await page.locator('.rs-sheet textarea').fill('A\nB');
  const date = new Date(Date.now()+7*86400000).toISOString().slice(0,10);
  await page.locator('.rs-sheet input[type=date]').fill(date);
  await page.locator('.rs-sheet form button').click();
  await expect(page.locator('.rs-schedule .rs-note')).toHaveCount(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('guest connection failure offers working practice without technical errors',async({page})=>{
  await page.route('https://fixture.supabase.co/**',r=>r.abort());
  await page.goto('/quiz-lab');
  await expect(page.getByRole('heading',{name:'تعذر بدء جلسة الاستكشاف'})).toBeVisible({timeout:18000});
  await expect(page.locator('main')).not.toContainText('Failed to fetch');
  await page.getByRole('link',{name:'تدريب بدون حساب',exact:true}).click();
  await expect(page.locator('.rs-answers button')).toHaveCount(3);
});
