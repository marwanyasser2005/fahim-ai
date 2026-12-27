import { useRef, useState } from 'react';
import { Copy, Download, Printer, Send, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { reportText, weekReport } from '@/exam/report';
import { loadExam, mergeStates, normalize, saveExam } from '@/exam/store';
import ClassSharing from '@/components/exam/ClassSharing';
import { useExam } from '@/exam/useExam';
import type { Lang } from '@/exam/types';

export default function ExamReport({ language }: { language: Lang }) {
  const ar = language === 'ar';
  const { state, status } = useExam();
  const { user, isGuest } = useAuth();
  const [name, setName] = useState(isGuest ? '' : String(user?.user_metadata?.full_name || ''));
  const [message, setMessage] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const text = reportText(weekReport(state.attempts, language), name.trim().slice(0, 40), language);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setMessage(ar ? 'اتنسخ التقرير.' : 'Report copied.'); }
    catch { setMessage(ar ? 'المتصفح منع النسخ. حدّد النص وانسخه يدويًا.' : 'The browser blocked copying. Select the text and copy it by hand.'); }
  };
  const backup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(loadExam())], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = `takhta-${new Date().toISOString().slice(0, 10)}.json`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const restore = async (selected: File | undefined) => {
    if (!selected) return;
    try {
      const incoming = normalize(JSON.parse(await selected.text()));
      if (!incoming.attempts.length && !incoming.plan) throw new Error('empty');
      saveExam(mergeStates(loadExam(), incoming));
      setMessage(ar ? `اتضاف ${incoming.attempts.length} إجابة لتقدمك.` : `${incoming.attempts.length} answers merged into your progress.`);
    } catch { setMessage(ar ? 'الملف ده مش نسخة احتياطية من تختة.' : 'That file is not a Takhta backup.'); }
  };

  return <main className="exam-page exam-narrow">
    <h1>{ar ? 'تقرير لولي الأمر' : 'Report for a parent'}</h1>
    <p>{ar ? 'أرقام ومواضيع بس. لا أسئلة ولا إجابات ولا محادثات، والإرسال بإيدك إنت.' : 'Numbers and topics only: no questions, answers, or chats. You are the one who sends it.'}</p>
    {state.attempts.length === 0 ? <div className="sheet"><span className="sheet-margin" aria-hidden="true" /><div className="sheet-body"><p>{ar ? 'التقرير بيتكتب من الأسئلة اللي حلّيتها. ابدأ بالتشخيص.' : 'The report is written from the questions you answer. Start with the diagnostic.'}</p><Link className="btn btn-primary" to="/exam">{ar ? 'ابدأ التشخيص' : 'Start the diagnostic'}</Link></div></div> : <>
      <label className="field no-print">{ar ? 'اسم الطالب (اختياري)' : 'Student name (optional)'}<input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} /></label>
      <pre className="report-text">{text.replaceAll('*', '')}</pre>
      <div className="exam-actions no-print">
        <a className="btn btn-primary" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"><Send aria-hidden="true" />{ar ? 'ابعته واتساب' : 'Send on WhatsApp'}</a>
        <button type="button" className="btn" onClick={() => void copy()}><Copy aria-hidden="true" />{ar ? 'انسخ' : 'Copy'}</button>
        <button type="button" className="btn" onClick={() => window.print()}><Printer aria-hidden="true" />{ar ? 'اطبع' : 'Print'}</button>
      </div></>}
    <ClassSharing language={language} attempts={state.attempts} />
    <section className="no-print"><h2>{ar ? 'تقدمك محفوظ فين؟' : 'Where is your progress kept?'}</h2>
      <p>{status === 'synced' ? (ar ? 'على جهازك وعلى حسابك.' : 'On this device and in your account.') : (ar ? 'على جهازك فقط. نزّل نسخة قبل ما تمسح بيانات المتصفح أو تغيّر الجهاز.' : 'On this device only. Download a copy before clearing browser data or changing phones.')}</p>
      <div className="exam-actions"><button type="button" className="btn" onClick={backup} disabled={!state.attempts.length}><Download aria-hidden="true" />{ar ? 'نزّل نسخة' : 'Download a copy'}</button><button type="button" className="btn" onClick={() => file.current?.click()}><Upload aria-hidden="true" />{ar ? 'استرجع نسخة' : 'Restore a copy'}</button><input ref={file} type="file" accept="application/json" hidden onChange={(event) => { void restore(event.target.files?.[0]); event.target.value = ''; }} /></div>
    </section>
    <p role="status" aria-live="polite">{message}</p>
  </main>;
}
