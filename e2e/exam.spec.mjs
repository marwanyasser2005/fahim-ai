import { test, expect } from '@playwright/test';

// The exam tools must work with no backend at all, so every external call is refused.
test.beforeEach(async ({ page }) => { await page.route('https://fixture.supabase.co/**', (route) => route.abort()); });

const noOverflow = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();

test('a visitor can diagnose, see a root cause, and plan without a server', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'ابدأ التشخيص مجانًا' }).click();
  await page.getByRole('link', { name: /ابدأ التشخيص: 12/ }).click();
  for (let i = 0; i < 12; i += 1) {
    await page.getByRole('button', { name: 'مش عارف. عرّفني الحل.' }).click();
    await expect(page.getByText('الحل خطوة بخطوة')).toBeVisible();
    await page.getByRole('button', { name: i === 11 ? 'اعرض النتيجة' : 'السؤال التالي' }).click();
  }
  await expect(page.getByRole('heading', { name: 'المشكلة بدأت من هنا' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'قانون أوم والمقاومة' })).toBeVisible();
  await noOverflow(page);
  await page.reload();
  await page.goto('/exam');
  await expect(page.getByRole('heading', { name: 'ابدأ من هنا' })).toBeVisible();
  await page.goto('/exam/plan');
  await page.getByLabel('أول يوم امتحان').fill(new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10));
  await page.getByRole('button', { name: 'اعمل الخطة' }).click();
  await expect(page.locator('.plan-days > li')).toHaveCount(14);
  await page.goto('/exam/report');
  await expect(page.getByRole('link', { name: 'ابعته واتساب' })).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  await noOverflow(page);
});

test('written answers earn follow-through marks', async ({ page }) => {
  await page.goto('/exam/practice/kirchhoff');
  await page.locator('.exam-option').first().click();
  await page.locator('.exam-next').click();
  await expect(page.getByText('كل خطوة عليها درجة')).toBeVisible();
  const resistance = Number((await page.locator('.exam-stem').innerText()).match(/مقاومة\s+(\d+)\s+أوم/)[1]);
  await page.locator('.essay-input input').nth(0).fill('30');
  await page.locator('.essay-input input').nth(1).fill(String(30 / (resistance + 2)));
  await page.getByRole('button', { name: 'صحّح إجابتي' }).click();
  await expect(page.getByText('هنا وقعت')).toBeVisible();
  await expect(page.getByText('صح بناءً على خطوتك السابقة')).toBeVisible();
});

test('a mock exam survives a reload and is marked', async ({ page }) => {
  await page.goto('/exam/mock?subject=math');
  await page.getByRole('button', { name: 'ابدأ الامتحان' }).click();
  await page.locator('.mock-item .exam-option').first().click();
  await page.reload();
  await expect(page.locator('.mock-bar a.is-done')).toHaveCount(1);
  await page.getByRole('button', { name: 'سلّم الورقة' }).click();
  await expect(page.getByText('من غير إجابة', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'سلّم الورقة' }).click();
  await expect(page.getByRole('heading', { name: 'ورقتك بعد التصحيح' })).toBeVisible();
  await noOverflow(page);
});

test('old links and saved settings survive the rename', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); localStorage.setItem('fahim-language', 'en'); } });
  await page.goto('/ask-fahim?q=1');
  await expect(page).toHaveURL(/\/tutor\?q=1$/);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('front row');
  expect(await page.evaluate(() => [localStorage.getItem('fahim-language'), localStorage.getItem('takhta-language')])).toEqual([null, 'en']);
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('a mistake leaves the notebook once the idea is solved', async ({ page }) => {
  await page.goto('/exam');
  await page.evaluate(() => localStorage.setItem('takhta-exam-v1', JSON.stringify({ version: 1, plan: null, updatedAt: new Date().toISOString(), attempts: [{ id: 'm1', questionId: 'laser-idea:1', conceptId: 'laser', kind: 'mcq', score: 0, slip: 'inversion', mode: 'practice', at: new Date().toISOString(), ms: 1000 }] })));
  await page.goto('/exam/mistakes');
  await expect(page.getByRole('heading', { name: 'أخطأت معنى الإسكان المعكوس' })).toBeVisible();
  await page.getByRole('button', { name: 'حلّها تاني' }).click();
  const correct = page.getByRole('button', { name: /يمر فوتون بذرة مثارة|عدد الذرات في المستوى المثار أكبر/ });
  await correct.click();
  await expect(page.getByText('إجابة صحيحة', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ارجع للكراسة' }).click();
  await expect(page.getByText('مفيش أخطاء مفتوحة.')).toBeVisible();
});

test('a teacher can make a four-version paper with a key', async ({ page }) => {
  await page.goto('/exam/paper');
  await page.getByLabel('عدد النماذج').selectOption('4');
  await expect(page.locator('.paper')).toHaveCount(5);
  await expect(page.locator('.paper-table tbody tr')).toHaveCount(4);
  await noOverflow(page);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('form.sheet')).toBeHidden();
  await expect(page.locator('.paper').first()).toBeVisible();
});

test('a reviewer verdict is kept', async ({ page }) => {
  await page.goto('/exam/bank');
  await page.getByRole('button', { name: 'سليم' }).first().click();
  await page.reload();
  await expect(page.getByRole('status')).toContainText('1/');
  await noOverflow(page);
});
