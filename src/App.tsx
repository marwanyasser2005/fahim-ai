import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProtectedRoute from '@/components/ProtectedRoute';
import TrialBanner from '@/components/TrialBanner';
import MobileDock from '@/components/MobileDock';
import Home from '@/pages/Home';
import ProductSidebar from '@/components/ProductSidebar';
import { SITE_URL } from '@/config/site';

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
const ExamHub = lazy(() => import('@/pages/exam/ExamHub'));
const ExamRun = lazy(() => import('@/pages/exam/ExamRun'));
const ExamMock = lazy(() => import('@/pages/exam/ExamMock'));
const ExamPlan = lazy(() => import('@/pages/exam/ExamPlan'));
const ExamReport = lazy(() => import('@/pages/exam/ExamReport'));
const ExamMistakes = lazy(() => import('@/pages/exam/ExamMistakes'));
const PaperMaker = lazy(() => import('@/pages/exam/PaperMaker'));
const BankReviewPage = lazy(() => import('@/pages/exam/BankReviewPage'));

export default function App() {
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('takhta-language') === 'en' ? 'en' : 'ar');
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('takhta-theme');
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  });
  const [lowBandwidth, setLowBandwidth] = useState(() => localStorage.getItem('takhta-low-bandwidth') === 'true');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('takhta-language', language);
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
    localStorage.setItem('takhta-theme', theme);
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.lowBandwidth = String(lowBandwidth);
    localStorage.setItem('takhta-low-bandwidth', String(lowBandwidth));
  }, [lowBandwidth]);

  return <BrowserRouter><AppShell language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} lowBandwidth={lowBandwidth} setLowBandwidth={setLowBandwidth} /></BrowserRouter>;
}

function AppShell({ language, setLanguage, theme, setTheme, lowBandwidth, setLowBandwidth }: { language: Language; setLanguage: (language: Language) => void; theme: Theme; setTheme: (theme: Theme) => void; lowBandwidth: boolean; setLowBandwidth: (value: boolean) => void }) {
  const location = useLocation();
  const product = /^\/(exam(\/|$)|dashboard|workspace|tutor|agent|ai-quality|review|passport|knowledge-vault|library|teacher|admin|profile|support|quiz-lab|learning|course\/|personal-paths|personal-path\/|certificates|videos|studio|generation\/)/.test(location.pathname);
  const showcaseMode = location.pathname === '/showcase';
  const immersive = location.pathname === '/tutor' || showcaseMode;
  useEffect(() => { if (!immersive) window.scrollTo({ top: 0, behavior: 'auto' }); }, [immersive, location.pathname]);

  return <div className={`tk-os flex min-h-screen flex-col bg-[var(--surface)] text-[var(--text)] transition-colors ${product ? 'has-product-sidebar' : ''}`}>
    <RouteMetadata language={language} pathname={location.pathname} />
    <a href="#main-content" className="skip-link">{language === 'ar' ? 'انتقل إلى المحتوى' : 'Skip to content'}</a>
    {product && <ProductSidebar language={language} />}
    {!showcaseMode && <Navbar language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} lowBandwidth={lowBandwidth} setLowBandwidth={setLowBandwidth} product={product} />}
    {!showcaseMode && <TrialBanner language={language} />}
    <div id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
        <div key={location.pathname} className="page-enter">
          <Suspense fallback={<PageSkeleton />}>
            <Routes location={location}>
              <Route path="/" element={<Home language={language} />} />
              <Route path="/exam" element={<ExamHub language={language} />} />
              <Route path="/exam/diagnose/:id" element={<ExamRun language={language} mode="diagnose" />} />
              <Route path="/exam/practice/:id" element={<ExamRun language={language} mode="practice" />} />
              <Route path="/exam/mock" element={<ExamMock language={language} />} />
              <Route path="/exam/plan" element={<ExamPlan language={language} />} />
              <Route path="/exam/report" element={<ExamReport language={language} />} />
              <Route path="/exam/mistakes" element={<ExamMistakes language={language} />} />
              <Route path="/exam/paper" element={<PaperMaker language={language} />} />
              <Route path="/exam/bank" element={<BankReviewPage language={language} />} />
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
              <Route path="/tutor" element={<ProtectedRoute><AiTutor language={language} /></ProtectedRoute>} />
              <Route path="/ask-fahim" element={<Navigate to={{ pathname: '/tutor', search: location.search }} state={location.state} replace />} />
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
              <Route path="/login" element={<Auth language={language} mode="login" />} />
              <Route path="/register" element={<Auth language={language} mode="register" />} />
              <Route path="/forgot-password" element={<Auth language={language} mode="forgot" />} />
              <Route path="/reset-password" element={<Auth language={language} mode="reset" />} />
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
    <MobileDock language={language} hidden={!product || immersive || /^\/exam\/(mock|diagnose|practice)/.test(location.pathname)} />
    {!immersive && !product && <Footer language={language} />}
  </div>;
}

const routeTitles: Record<string, { ar: string; en: string }> = {
  '/': { ar: 'تختة | استعد للثانوية العامة والبكالوريا', en: 'Takhta | Prepare for Egypt’s secondary exams' },
  '/exam': { ar: 'التشخيص والتدريب | تختة', en: 'Diagnose and practise | Takhta' },
  '/exam/mock': { ar: 'امتحان تجريبي | تختة', en: 'Mock exam | Takhta' },
  '/exam/plan': { ar: 'خطة المذاكرة | تختة', en: 'Study plan | Takhta' },
  '/exam/mistakes': { ar: 'كراسة الأخطاء | تختة', en: 'Mistake notebook | Takhta' },
  '/exam/paper': { ar: 'اعمل ورقة امتحان | تختة', en: 'Make an exam paper | Takhta' },
  '/exam/bank': { ar: 'مراجعة بنك الأسئلة | تختة', en: 'Question bank review | Takhta' },
  '/exam/report': { ar: 'تقرير ولي الأمر | تختة', en: 'Parent report | Takhta' },
  '/how-it-works': { ar: 'كيف تعمل تختة | من المصدر إلى الدليل', en: 'How Takhta works | From source to evidence' },
  '/courses': { ar: 'مسارات تختة التعليمية', en: 'Takhta learning paths' },
  '/personal-paths': { ar: 'أنشئ مسارك الشخصي بالذكاء الاصطناعي | تختة', en: 'Build your AI learning path | Takhta' },
  '/pricing': { ar: 'أسعار تختة', en: 'Takhta pricing' },
  '/about': { ar: 'عن تختة والمؤسس مروان عبد الغفار', en: 'About Takhta and founder Marwan Abdelghaffar' },
  '/showcase': { ar: 'جولة في تختة', en: 'A tour of Takhta' },
  '/evidence': { ar: 'ما قسناه وما لم نقسه | تختة', en: 'What we have measured | Takhta' },
  '/passport': { ar: 'جواز التعلّم | تختة', en: 'Learning Passport | Takhta' },
  '/certificates': { ar: 'شهاداتي القابلة للتحقق | تختة', en: 'My verifiable credentials | Takhta' },
  '/dashboard': { ar: 'مهمة اليوم | تختة', en: 'Today | Takhta' },
  '/teacher': { ar: 'غرفة قيادة المعلم | تختة', en: 'Teacher command room | Takhta' },
  '/trust': { ar: 'مركز الثقة | تختة', en: 'Trust Center | Takhta' },
  '/privacy': { ar: 'الخصوصية والبيانات | تختة', en: 'Privacy and data | Takhta' },
  '/terms': { ar: 'شروط الاستخدام | تختة', en: 'Terms of use | Takhta' },
  '/ai-policy': { ar: 'سياسة الذكاء الاصطناعي | تختة', en: 'AI policy | Takhta' },
  '/credentials-policy': { ar: 'سياسة الشارات والشهادات | تختة', en: 'Badge and credential policy | Takhta' },
  '/onboarding': { ar: 'إعداد مسارك | تختة', en: 'Set up your path | Takhta' },
  '/login': { ar: 'تسجيل الدخول | تختة', en: 'Sign in | Takhta' },
  '/register': { ar: 'إنشاء حساب | تختة', en: 'Create your account | Takhta' },
  '/forgot-password': { ar: 'استعادة كلمة المرور | تختة', en: 'Recover your password | Takhta' },
  '/reset-password': { ar: 'كلمة مرور جديدة | تختة', en: 'Set a new password | Takhta' },
  '/resources': { ar: 'مصادر مصر التعليمية | تختة', en: 'Egypt learning sources | Takhta' },
  '/library': { ar: 'البحث والمكتبة | تختة', en: 'Search & library | Takhta' },
  '/mobile-app': { ar: 'تطبيق الجوال | تختة', en: 'Mobile app | Takhta' },
  '/support': { ar: 'الدعم | تختة', en: 'Support | Takhta' },
  '/workspace': { ar: 'مساحة تعلّمي | تختة', en: 'My learning workspace | Takhta' },
  '/tutor': { ar: 'اسأل المعلّم', en: 'Ask the tutor' },
  '/agent': { ar: 'وكيل تختة المعلّم | Agent Studio', en: 'Takhta Agent Studio' },
  '/review': { ar: 'المراجعة المتباعدة | تختة', en: 'Spaced review | Takhta' },
  '/knowledge-vault': { ar: 'خزانة المعرفة | تختة', en: 'Knowledge vault | Takhta' },
  '/quiz-lab': { ar: 'مختبر التقييم | تختة', en: 'Assessment lab | Takhta' },
  '/learning': { ar: 'الدرس | تختة', en: 'Lesson | Takhta' },
  '/videos': { ar: 'فيديوهات التعلّم | تختة', en: 'Learning videos | Takhta' },
  '/studio': { ar: 'استوديو المحتوى | تختة', en: 'Creator studio | Takhta' },
  '/profile': { ar: 'حسابي | تختة', en: 'My account | Takhta' },
  '/admin': { ar: 'لوحة الإدارة | تختة', en: 'Admin console | Takhta' },
};

const prefixTitles: Array<[string, { ar: string; en: string }]> = [
  ['/exam/diagnose/', { ar: 'التشخيص | تختة', en: 'Diagnostic | Takhta' }],
  ['/exam/practice/', { ar: 'تدريب | تختة', en: 'Practice | Takhta' }],
  ['/course/', { ar: 'المسار التعليمي | تختة', en: 'Learning path | Takhta' }],
  ['/personal-path/', { ar: 'مساري الشخصي | تختة', en: 'My personal learning path | Takhta' }],
  ['/verify/', { ar: 'تحقق من شهادة | تختة', en: 'Verify a credential | Takhta' }],
  ['/generation/', { ar: 'تفاصيل التوليد | تختة', en: 'Generation detail | Takhta' }],
];

function RouteMetadata({ language, pathname }: { language: Language; pathname: string }) {
  useEffect(() => {
    const exact = routeTitles[pathname] ?? prefixTitles.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? null;
    document.title = exact?.[language] || (language === 'ar' ? 'تختة | استعد للثانوية العامة والبكالوريا' : 'Takhta | Prepare for Egypt’s secondary exams');
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `${SITE_URL}${pathname}`;
  }, [language, pathname]);
  return null;
}

function PageSkeleton() {
  return <main className="mx-auto min-h-[70vh] max-w-7xl animate-pulse px-4 py-16 sm:px-6 lg:px-8" aria-label="Loading">
    <div className="skeleton h-5 w-32 rounded-full" /><div className="skeleton mt-5 h-12 max-w-xl rounded-2xl" /><div className="skeleton mt-4 h-5 max-w-2xl rounded-full" />
    <div className="mt-10 grid gap-5 md:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="skeleton h-52 rounded-3xl" />)}</div>
  </main>;
}
