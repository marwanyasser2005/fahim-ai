import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProtectedRoute from '@/components/ProtectedRoute';
import TrialBanner from '@/components/TrialBanner';
import MobileDock from '@/components/MobileDock';
import Practice from '@/pages/Practice';
import Home from '@/pages/Home';
import ProductSidebar from '@/components/ProductSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { OPEN_JUDGE_MODE } from '@/config/productMode';

export type Language = 'ar' | 'en';
export type Theme = 'light' | 'dark' | 'system';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Profile = lazy(() => import('@/pages/Profile'));
const Courses = lazy(() => import('@/pages/Courses'));
const CourseDetail = lazy(() => import('@/pages/CourseDetail'));
const Auth = lazy(() => import('@/pages/Auth'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const Admin = lazy(() => import('@/pages/Admin'));
const Resources = lazy(() => import('@/pages/Resources'));
const AiTutor = lazy(() => import('@/pages/AiTutor'));
const Learning = lazy(() => import('@/pages/Learning'));
const Videos = lazy(() => import('@/pages/Videos'));
const Library = lazy(() => import('@/pages/Library'));
const Workspace = lazy(() => import('@/pages/Workspace'));
const QuizLab = lazy(() => import('@/pages/QuizLab'));
const KnowledgeVault = lazy(() => import('@/pages/KnowledgeVault'));
const SpacedReview = lazy(() => import('@/pages/SpacedReview'));
const CreatorStudio = lazy(() => import('@/pages/CreatorStudio'));
const About = lazy(() => import('@/pages/About'));
const Pricing = lazy(() => import('@/pages/Pricing'));
const HowItWorks = lazy(() => import('@/pages/HowItWorks'));
const Onboarding = lazy(() => import('@/pages/Onboarding'));
const CertificateVerify = lazy(() => import('@/pages/CertificateVerify'));
const GenerationDetail = lazy(() => import('@/pages/GenerationDetail'));
const Support = lazy(() => import('@/pages/Support'));
const MobileApp = lazy(() => import('@/pages/MobileApp'));
const Showcase = lazy(() => import('@/pages/Showcase'));
const EvidenceRoom = lazy(() => import('@/pages/EvidenceRoom'));
const LearningPassport = lazy(() => import('@/pages/LearningPassport'));
const CertificateCenter = lazy(() => import('@/pages/CertificateCenter'));
const TeacherCockpit = lazy(() => import('@/pages/TeacherCockpit'));
const TrustCenter = lazy(() => import('@/pages/TrustCenter'));
const PersonalPathBuilder = lazy(() => import('@/pages/PersonalPathBuilder'));
const PersonalPathDetail = lazy(() => import('@/pages/PersonalPathDetail'));
const AgentStudio = lazy(() => import('@/pages/AgentStudio'));
const AIQuality = lazy(() => import('@/pages/AIQuality'));

export default function App() {
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('fahim-language') === 'en' ? 'en' : 'ar');
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('fahim-theme');
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  });
  const [lowBandwidth, setLowBandwidth] = useState(() => localStorage.getItem('fahim-low-bandwidth') === 'true');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('fahim-language', language);
  }, [language]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const effective = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      document.documentElement.classList.toggle('dark', effective === 'dark');
      document.documentElement.style.colorScheme = effective;
      document.documentElement.dataset.theme = effective;
    };
    apply();
    localStorage.setItem('fahim-theme', theme);
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.lowBandwidth = String(lowBandwidth);
    localStorage.setItem('fahim-low-bandwidth', String(lowBandwidth));
  }, [lowBandwidth]);

  return <BrowserRouter><AppShell language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} lowBandwidth={lowBandwidth} setLowBandwidth={setLowBandwidth} /></BrowserRouter>;
}

function AppShell({ language, setLanguage, theme, setTheme, lowBandwidth, setLowBandwidth }: { language: Language; setLanguage: (language: Language) => void; theme: Theme; setTheme: (theme: Theme) => void; lowBandwidth: boolean; setLowBandwidth: (value: boolean) => void }) {
  const location = useLocation();
  const { user } = useAuth();
  const product = Boolean(user && /^\/(dashboard|workspace|tutor|agent|ai-quality|review|passport|knowledge-vault|library|teacher|admin|profile|support|quiz-lab|learning|course\/|personal-paths|personal-path\/|certificates|videos|studio|generation\/)/.test(location.pathname));
  const showcaseMode = location.pathname === '/showcase';
  const immersive = location.pathname === '/tutor' || showcaseMode;
  useEffect(() => { if (!immersive) window.scrollTo({ top: 0, behavior: 'auto' }); }, [immersive, location.pathname]);

  return <div className={`fahim-os flex min-h-screen flex-col bg-[var(--surface)] text-[var(--text)] transition-colors ${product ? 'has-product-sidebar' : ''}`}>
    <RouteMetadata language={language} pathname={location.pathname} />
    <a href="#main-content" className="skip-link">{language === 'ar' ? 'انتقل إلى المحتوى' : 'Skip to content'}</a>
    {product && <ProductSidebar language={language} />}
    {!showcaseMode && <Navbar language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} lowBandwidth={lowBandwidth} setLowBandwidth={setLowBandwidth} />}
    {!showcaseMode && <TrialBanner language={language} />}
    <div id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
        <div key={location.pathname} className="page-enter">
          <Suspense fallback={<PageSkeleton />}>
            <Routes location={location}>
              <Route path="/" element={<Home language={language} />} />
              <Route path="/practice" element={<Practice language={language} />} />
              <Route path="/how-it-works" element={<HowItWorks language={language} />} />
              <Route path="/pricing" element={<Pricing language={language} />} />
              <Route path="/about" element={<About language={language} />} />
              <Route path="/showcase" element={<Showcase language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} />} />
              <Route path="/evidence" element={<EvidenceRoom language={language} />} />
              <Route path="/ai-quality" element={<AIQuality language={language} />} />
              <Route path="/demo" element={<Navigate to="/showcase" replace />} />
              <Route path="/verify/:certificateId" element={<CertificateVerify language={language} />} />
              <Route path="/certificates" element={<ProtectedRoute><CertificateCenter language={language} /></ProtectedRoute>} />
              <Route path="/learning" element={<ProtectedRoute><Learning language={language} /></ProtectedRoute>} />
              <Route path="/workspace" element={<ProtectedRoute><Workspace language={language} /></ProtectedRoute>} />
              <Route path="/videos" element={<ProtectedRoute><Videos language={language} /></ProtectedRoute>} />
              <Route path="/library" element={<ProtectedRoute><Library language={language} /></ProtectedRoute>} />
              <Route path="/resources" element={<Resources language={language} />} />
              <Route path="/ask-fahim" element={<Navigate replace to={{ pathname: '/tutor', search: location.search, hash: location.hash }} state={location.state} />} />
              <Route path="/tutor" element={<ProtectedRoute><AiTutor language={language} /></ProtectedRoute>} />
              <Route path="/agent" element={<ProtectedRoute><AgentStudio language={language} /></ProtectedRoute>} />
              <Route path="/generation/:generationId" element={<ProtectedRoute><GenerationDetail language={language} /></ProtectedRoute>} />
              <Route path="/quiz-lab" element={<ProtectedRoute><QuizLab language={language} /></ProtectedRoute>} />
              <Route path="/knowledge-vault" element={<ProtectedRoute><KnowledgeVault language={language} /></ProtectedRoute>} />
              <Route path="/review" element={<ProtectedRoute><SpacedReview language={language} /></ProtectedRoute>} />
              <Route path="/passport" element={<ProtectedRoute><LearningPassport language={language} /></ProtectedRoute>} />
              <Route path="/studio" element={<ProtectedRoute><CreatorStudio language={language} /></ProtectedRoute>} />
              <Route path="/teacher" element={<ProtectedRoute><TeacherCockpit language={language} /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard language={language} /></ProtectedRoute>} />
              <Route path="/student-dashboard" element={<Navigate to="/dashboard" replace />} />
              <Route path="/profile" element={<ProtectedRoute><Profile language={language} /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><Admin language={language} /></ProtectedRoute>} />
              <Route path="/support" element={<ProtectedRoute><Support language={language} /></ProtectedRoute>} />
              <Route path="/courses" element={<Courses language={language} />} />
              <Route path="/course/:id" element={<ProtectedRoute><CourseDetail language={language} /></ProtectedRoute>} />
              <Route path="/personal-paths" element={<ProtectedRoute><PersonalPathBuilder language={language} /></ProtectedRoute>} />
              <Route path="/personal-path/:id" element={<ProtectedRoute><PersonalPathDetail language={language} /></ProtectedRoute>} />
              <Route path="/onboarding" element={<ProtectedRoute requireOnboarding={false}><Onboarding language={language} /></ProtectedRoute>} />
              <Route path="/login" element={OPEN_JUDGE_MODE ? <Navigate to="/dashboard" replace /> : <Auth language={language} mode="login" />} />
              <Route path="/register" element={OPEN_JUDGE_MODE ? <Navigate to="/dashboard" replace /> : <Auth language={language} mode="register" />} />
              <Route path="/forgot-password" element={OPEN_JUDGE_MODE ? <Navigate to="/dashboard" replace /> : <Auth language={language} mode="forgot" />} />
              <Route path="/reset-password" element={OPEN_JUDGE_MODE ? <Navigate to="/dashboard" replace /> : <Auth language={language} mode="reset" />} />
              <Route path="/contact" element={<Navigate to="/resources" replace />} />
              <Route path="/gamification" element={<Navigate to="/dashboard" replace />} />
              <Route path="/community-forum" element={<Navigate to="/workspace" replace />} />
              <Route path="/mobile-app" element={<MobileApp language={language} />} />
              <Route path="/trust" element={<TrustCenter language={language} />} />
              <Route path="/privacy" element={<TrustCenter language={language} focus="privacy" />} />
              <Route path="/terms" element={<TrustCenter language={language} focus="terms" />} />
              <Route path="/ai-policy" element={<TrustCenter language={language} focus="ai" />} />
              <Route path="/credentials-policy" element={<TrustCenter language={language} focus="credentials" />} />
              <Route path="*" element={<NotFound language={language} />} />
            </Routes>
          </Suspense>
        </div>
    </div>
    <MobileDock language={language} immersive={immersive} />
    {!immersive && <Footer language={language} />}
  </div>;
}

const routeTitles: Record<string, { ar: string; en: string }> = {
  '/': { ar: 'رسّخلي | نظام تشغيل للفهم الموثق', en: 'Rassikhli | Verified Learning OS' },
  '/practice': { ar: 'تدريب وخطة امتحان | رسّخلي', en: 'Practice and exam planner | Rassikhli' },
  '/how-it-works': { ar: 'كيف يعمل رسّخلي | من المصدر إلى الدليل', en: 'How Rassikhli works | From source to evidence' },
  '/courses': { ar: 'مسارات رسّخلي التعليمية', en: 'Rassikhli learning paths' },
  '/personal-paths': { ar: 'أنشئ مسارك الشخصي بالذكاء الاصطناعي | رسّخلي', en: 'Build your AI learning path | Rassikhli' },
  '/pricing': { ar: 'الخطط والأسعار | رسّخلي', en: 'Plans and pricing | Rassikhli' },
  '/about': { ar: 'عن رسّخلي والمؤسس مروان عبد الغفار', en: 'About Rassikhli and founder Marwan Abdelghaffar' },
  '/showcase': { ar: 'عرض رسّخلي | افهمها، اثبتها، افتكرها', en: 'Rassikhli Showcase | Learn it. Prove it. Remember it.' },
  '/evidence': { ar: 'غرفة أدلة رسّخلي | ما يعمل وما لم يُقَس بعد', en: 'Rassikhli Evidence Room | What works and what is not measured yet' },
  '/passport': { ar: 'جواز التعلّم | رسّخلي', en: 'Learning Passport | Rassikhli' },
  '/certificates': { ar: 'شهاداتي القابلة للتحقق | رسّخلي', en: 'My verifiable credentials | Rassikhli' },
  '/dashboard': { ar: 'مهمة اليوم | رسّخلي', en: 'Today | Rassikhli' },
  '/teacher': { ar: 'غرفة قيادة المعلم | رسّخلي', en: 'Teacher command room | Rassikhli' },
  '/trust': { ar: 'مركز الثقة | رسّخلي', en: 'Trust Center | Rassikhli' },
  '/privacy': { ar: 'الخصوصية والبيانات | رسّخلي', en: 'Privacy and data | Rassikhli' },
  '/terms': { ar: 'شروط الاستخدام | رسّخلي', en: 'Terms of use | Rassikhli' },
  '/ai-policy': { ar: 'سياسة الذكاء الاصطناعي | رسّخلي', en: 'AI policy | Rassikhli' },
  '/credentials-policy': { ar: 'سياسة الشارات والشهادات | رسّخلي', en: 'Badge and credential policy | Rassikhli' },
  '/onboarding': { ar: 'إعداد مسارك | رسّخلي', en: 'Set up your path | Rassikhli' },
  '/login': { ar: 'تسجيل الدخول | رسّخلي', en: 'Sign in | Rassikhli' },
  '/register': { ar: 'إنشاء حساب | رسّخلي', en: 'Create your account | Rassikhli' },
  '/forgot-password': { ar: 'استعادة كلمة المرور | رسّخلي', en: 'Recover your password | Rassikhli' },
  '/reset-password': { ar: 'كلمة مرور جديدة | رسّخلي', en: 'Set a new password | Rassikhli' },
  '/resources': { ar: 'مصادر مصر التعليمية | رسّخلي', en: 'Egypt learning sources | Rassikhli' },
  '/library': { ar: 'البحث والمكتبة | رسّخلي', en: 'Search & library | Rassikhli' },
  '/mobile-app': { ar: 'تطبيق الجوال | رسّخلي', en: 'Mobile app | Rassikhli' },
  '/support': { ar: 'الدعم | رسّخلي', en: 'Support | Rassikhli' },
  '/workspace': { ar: 'مساحة تعلّمي | رسّخلي', en: 'My learning workspace | Rassikhli' },
  '/tutor': { ar: 'اسأل رسّخلي', en: 'Ask Rassikhli' },
  '/agent': { ar: 'وكيل رسّخلي المعلّم | Agent Studio', en: 'Rassikhli Agent Studio' },
  '/review': { ar: 'المراجعة المتباعدة | رسّخلي', en: 'Spaced review | Rassikhli' },
  '/knowledge-vault': { ar: 'خزانة المعرفة | رسّخلي', en: 'Knowledge vault | Rassikhli' },
  '/quiz-lab': { ar: 'مختبر التقييم | رسّخلي', en: 'Assessment lab | Rassikhli' },
  '/learning': { ar: 'الدرس | رسّخلي', en: 'Lesson | Rassikhli' },
  '/videos': { ar: 'فيديوهات التعلّم | رسّخلي', en: 'Learning videos | Rassikhli' },
  '/studio': { ar: 'استوديو المحتوى | رسّخلي', en: 'Creator studio | Rassikhli' },
  '/profile': { ar: 'حسابي | رسّخلي', en: 'My account | Rassikhli' },
  '/admin': { ar: 'لوحة الإدارة | رسّخلي', en: 'Admin console | Rassikhli' },
};

const prefixTitles: Array<[string, { ar: string; en: string }]> = [
  ['/course/', { ar: 'المسار التعليمي | رسّخلي', en: 'Learning path | Rassikhli' }],
  ['/personal-path/', { ar: 'مساري الشخصي | رسّخلي', en: 'My personal learning path | Rassikhli' }],
  ['/verify/', { ar: 'تحقق من شهادة | رسّخلي', en: 'Verify a credential | Rassikhli' }],
  ['/generation/', { ar: 'تفاصيل التوليد | رسّخلي', en: 'Generation detail | Rassikhli' }],
];

function RouteMetadata({ language, pathname }: { language: Language; pathname: string }) {
  useEffect(() => {
    const exact = routeTitles[pathname] ?? prefixTitles.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? null;
    document.title = exact?.[language] || (language === 'ar' ? 'رسّخلي | نظام تشغيل للفهم الموثق' : 'Rassikhli | Verified Learning OS');
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `https://fahim-ai-egypt.vercel.app${pathname === '/' ? '/' : pathname}`;
  }, [language, pathname]);
  return null;
}

function PageSkeleton() {
  return <main className="mx-auto min-h-[70vh] max-w-7xl animate-pulse px-4 py-16 sm:px-6 lg:px-8" aria-label="Loading">
    <div className="skeleton h-5 w-32 rounded-full" /><div className="skeleton mt-5 h-12 max-w-xl rounded-2xl" /><div className="skeleton mt-4 h-5 max-w-2xl rounded-full" />
    <div className="mt-10 grid gap-5 md:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="skeleton h-52 rounded-3xl" />)}</div>
  </main>;
}
