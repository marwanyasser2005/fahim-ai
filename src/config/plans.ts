export type PlanCode = 'free' | 'plus_monthly' | 'plus_annual';

export type PublicPlan = {
  code: PlanCode;
  name: { ar: string; en: string };
  priceEgp: number;
  billingPeriod: 'none' | 'month' | 'year';
  launchPrice: boolean;
  features: { ar: string; en: string }[];
};

// Public display catalog. Payment amounts are independently enforced on the server.
export const publicPlans: PublicPlan[] = [
  {
    code: 'free',
    name: { ar: 'تختة المجانية', en: 'Takhta Free' },
    priceEgp: 0,
    billingPeriod: 'none',
    launchPrice: false,
    features: [
      { ar: 'التشخيص والتدريب والامتحان التجريبي بلا حد', en: 'Unlimited diagnostics, practice, and mock exams' },
      { ar: 'تصحيح المقالي خطوة بخطوة', en: 'Step-by-step marking of written answers' },
      { ar: 'خطة المذاكرة وتقرير ولي الأمر', en: 'Study plan and parent report' },
      { ar: 'تعمل بدون إنترنت بعد أول فتح', en: 'Works offline after the first visit' },
    ],
  },
  {
    code: 'plus_monthly',
    name: { ar: 'تختة بلس', en: 'Takhta Plus' },
    priceEgp: 49,
    billingPeriod: 'month',
    launchPrice: true,
    features: [
      { ar: 'المعلّم الذكي، بمصادر ظاهرة في إجاباته', en: 'AI tutor that shows its sources' },
      { ar: 'خزانة ملفاتك ومراجعة متباعدة كاملة', en: 'Your file vault and full spaced review' },
      { ar: 'مسارات شخصية وملف أخطائك', en: 'Personal paths and your mistake portfolio' },
      { ar: 'رصيد جلسات ظاهر لك دائمًا', en: 'A session allowance you can always see' },
    ],
  },
  {
    code: 'plus_annual',
    name: { ar: 'تختة بلس سنوي', en: 'Takhta Plus Annual' },
    priceEgp: 399,
    billingPeriod: 'year',
    launchPrice: true,
    features: [
      { ar: 'كل مزايا بلس لمدة عام', en: 'Every Plus feature for one year' },
      { ar: 'توفير 189 جنيهًا مقابل الشهري', en: 'Save EGP 189 versus monthly' },
      { ar: 'تجربة الخصائص الجديدة قبل غيرك', en: 'Early access to new features' },
    ],
  },
];

export function getPublicPlan(code: PlanCode) {
  return publicPlans.find((plan) => plan.code === code);
}
