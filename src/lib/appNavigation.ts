import {
  Bot,
  CalendarCheck,
  GraduationCap,
  Layers3,
  LibraryBig,
  Network,
  Presentation,
  Search,
  ShieldCheck,
  Sparkles,
  Compass,
  BookX,
  Printer,
  ClipboardCheck,
  ClipboardList,
  FileText,
  Tag,
  BookOpen,
  type LucideIcon,
} from 'lucide-react';

export type NavRole = 'all' | 'staff';

export interface NavEntry {
  to: string;
  ar: string;
  en: string;
  hintAr: string;
  hintEn: string;
  icon: LucideIcon;
  role: NavRole;
}

/**
 * Single source of truth for product navigation.
 * Navbar, ProductSidebar, MobileDock, and CommandPalette all render from this
 * manifest so a route keeps one name, one icon, and one meaning everywhere.
 */
export const productNav: NavEntry[] = [
  {
    to: '/dashboard',
    ar: 'اليوم',
    en: 'Today',
    hintAr: 'مهمتك التالية ومراجعات المستحقة',
    hintEn: 'Your next task and due reviews',
    icon: CalendarCheck,
    role: 'all',
  },
  {
    to: '/exam',
    ar: 'استعد للامتحان',
    en: 'Exam prep',
    hintAr: 'تشخيص وتدريب وامتحان تجريبي بمنهج الثانوية',
    hintEn: 'Diagnosis, practice, and mock exams for secondary school',
    icon: ClipboardCheck,
    role: 'all',
  },
  {
    to: '/exam/plan',
    ar: 'خطتي',
    en: 'My plan',
    hintAr: 'جدول يومي لحد يوم الامتحان',
    hintEn: 'A daily schedule up to exam day',
    icon: ClipboardList,
    role: 'all',
  },
  {
    to: '/exam/mistakes',
    ar: 'كراسة الأخطاء',
    en: 'Mistake notebook',
    hintAr: 'غلطاتك المفتوحة لحد ما تحلّها صح',
    hintEn: 'Open mistakes until you solve them',
    icon: BookX,
    role: 'all',
  },
  {
    to: '/exam/paper',
    ar: 'ورقة امتحان',
    en: 'Exam paper',
    hintAr: 'ورقة للطباعة بنماذج ونموذج إجابة',
    hintEn: 'A printable paper with versions and a key',
    icon: Printer,
    role: 'staff',
  },
  {
    to: '/workspace',
    ar: 'تعلّمي',
    en: 'Learn',
    hintAr: 'درسك الحالي وحلقة الفهم كاملة',
    hintEn: 'Your current lesson and full understanding loop',
    icon: Compass,
    role: 'all',
  },
  {
    to: '/tutor',
    ar: 'اسأل المعلّم',
    en: 'Ask the tutor',
    hintAr: 'اشرح درسًا أو حل سؤالًا معك خطوة بخطوة',
    hintEn: 'Explain a lesson or solve a question step by step',
    icon: Sparkles,
    role: 'all',
  },
  {
    to: '/agent',
    ar: 'الوكيل المعلّم',
    en: 'Tutor Agent',
    hintAr: 'وكيل مستقل يشخّص ويشرح ويجدول مراجعتك خطوة بخطوة',
    hintEn: 'An autonomous agent that diagnoses, teaches, and schedules your review',
    icon: Bot,
    role: 'all',
  },
  {
    to: '/review',
    ar: 'المراجعة',
    en: 'Review',
    hintAr: 'البطاقات المستحقة قبل موعد النسيان',
    hintEn: 'Due cards before the forgetting deadline',
    icon: Layers3,
    role: 'all',
  },
  {
    to: '/passport',
    ar: 'خريطة التقدّم',
    en: 'Progress',
    hintAr: 'دليل تعلّمك وإتقان كل مفهوم',
    hintEn: 'Your learning evidence and per-concept mastery',
    icon: Network,
    role: 'all',
  },
  {
    to: '/library',
    ar: 'البحث',
    en: 'Search',
    hintAr: 'ابحث في المصادر الموثقة',
    hintEn: 'Search verified sources',
    icon: Search,
    role: 'all',
  },
  {
    to: '/knowledge-vault',
    ar: 'ملفاتي',
    en: 'My files',
    hintAr: 'ملفاتك المحمية القابلة للسؤال',
    hintEn: 'Your protected files you can query',
    icon: LibraryBig,
    role: 'all',
  },
  {
    to: '/courses',
    ar: 'المسارات',
    en: 'Paths',
    hintAr: 'مناهج مرتبة من الأساس إلى الإتقان',
    hintEn: 'Curricula ordered from basics to mastery',
    icon: GraduationCap,
    role: 'all',
  },
  {
    to: '/teacher',
    ar: 'غرفة المعلم',
    en: 'Teacher room',
    hintAr: 'فصولك وبروتوكولات قياس الأثر',
    hintEn: 'Your classes and impact protocols',
    icon: Presentation,
    role: 'staff',
  },
];

export const publicNav: NavEntry[] = [
  { to: '/exam', ar: 'التشخيص والتدريب', en: 'Diagnose & practise', hintAr: 'اعرف نقطة البداية في كل مادة', hintEn: 'Find where to start in each subject', icon: ClipboardCheck, role: 'all' },
  { to: '/exam/mock', ar: 'امتحان تجريبي', en: 'Mock exam', hintAr: 'نص اختياري ونص مقالي', hintEn: 'Half multiple choice, half written', icon: FileText, role: 'all' },
  { to: '/courses', ar: 'مسارات المهارات', en: 'Skill paths', hintAr: 'برمجة وبيانات وذكاء اصطناعي', hintEn: 'Programming, data, and AI', icon: GraduationCap, role: 'all' },
  { to: '/pricing', ar: 'الأسعار', en: 'Pricing', hintAr: 'المجاني وبلس', hintEn: 'Free and Plus', icon: Tag, role: 'all' },
  { to: '/about', ar: 'عن تختة', en: 'About', hintAr: 'القصة والمؤسس', hintEn: 'The story and the founder', icon: BookOpen, role: 'all' },
  { to: '/trust', ar: 'الثقة والخصوصية', en: 'Trust & privacy', hintAr: 'بياناتك وحدود الذكاء الاصطناعي', hintEn: 'Your data and the limits of AI', icon: ShieldCheck, role: 'all' },
];

export const label = (entry: NavEntry, language: 'ar' | 'en') => (language === 'ar' ? entry.ar : entry.en);
export const hint = (entry: NavEntry, language: 'ar' | 'en') => (language === 'ar' ? entry.hintAr : entry.hintEn);
