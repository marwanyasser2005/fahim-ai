import { Link, Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProductAccess } from '@/contexts/ProductAccessContext';
import { GUEST_ACCESS } from '@/config/productMode';

export default function ProtectedRoute({ children, requireOnboarding = true }: { children: React.ReactNode; requireOnboarding?: boolean }) {
  const { user, loading, configured, retryOpenSession } = useAuth();
  const access = useProductAccess();
  const location = useLocation();

  // The auth check is the only hard gate. Product access is revalidated in the
  // background, so once a learner is known to be onboarded the page keeps
  // rendering instead of flashing back to a spinner on every token refresh.
  if (loading) {
    return <main className="grid min-h-[70vh] place-items-center" aria-busy="true">
      <Loader2 className="h-7 w-7 animate-spin text-[var(--nile)]" />
    </main>;
  }
  if (!configured || !user) {
    if (GUEST_ACCESS) {
      return <main className="grid min-h-[70vh] place-items-center px-4">
        <section className="max-w-lg border border-[var(--border)] bg-[var(--panel)] p-7 text-center shadow-[var(--shadow-lg)]">
          <h1 className="text-xl font-black text-[var(--text)]">{document.documentElement.lang === 'ar' ? 'الجزء ده محتاج اتصال' : 'This part needs a connection'}</h1>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{document.documentElement.lang === 'ar' ? 'تعذّر الوصول للخادم. جرّب تاني، أو كمّل على التشخيص والتدريب والامتحان التجريبي: شغالين من غير إنترنت.' : 'The server could not be reached. Try again, or carry on with the diagnostic, practice, and mock exam: they work offline.'}</p>
          <button type="button" onClick={() => void retryOpenSession()} className="btn btn-primary mt-5">{document.documentElement.lang === 'ar' ? 'جرّب تاني' : 'Try again'}</button> <Link to="/exam" className="btn mt-5">{document.documentElement.lang === 'ar' ? 'كمّل تدريب' : 'Keep practising'}</Link>
        </section>
      </main>;
    }
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  if (!GUEST_ACCESS && requireOnboarding && !access.onboardingComplete) {
    if (access.loading) {
      return <main className="grid min-h-[70vh] place-items-center" aria-busy="true">
        <Loader2 className="h-7 w-7 animate-spin text-[var(--nile)]" />
      </main>;
    }
    return <Navigate to="/onboarding" replace state={{ from: location.pathname }} />;
  }
  return children;
}
