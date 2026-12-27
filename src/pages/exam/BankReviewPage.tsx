import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import MathText from '@/components/exam/MathText';
import { templates, subjectOf } from '@/exam/bank';
import { loadReviews, reviewCsv, saveReview, type BankReview, type Verdict } from '@/exam/bankReview';
import { conceptById, subjectIds, subjects } from '@/exam/concepts';
import { fmt, marksLabel, UNITS } from '@/exam/format';
import { slips } from '@/exam/slips';
import type { Lang, SubjectId, Template } from '@/exam/types';

/** For subject teachers: check every question model, its errors, and its marking. */
export default function BankReviewPage({ language }: { language: Lang }) {
  const ar = language === 'ar';
  const [subject, setSubject] = useState<SubjectId>('physics');
  const [reviews, setReviews] = useState<BankReview>(loadReviews);
  const [reviewer, setReviewer] = useState('');
  const list = useMemo(() => templates.filter((template) => subjectOf(template) === subject), [subject]);
  const done = list.filter((template) => reviews[template.id]).length;
  const download = () => {
    const url = URL.createObjectURL(new Blob([reviewCsv(reviews, reviewer.trim())], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `takhta-review-${new Date().toISOString().slice(0, 10)}.csv`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <main className="exam-page">
    <h1>{ar ? 'مراجعة بنك الأسئلة' : 'Question bank review'}</h1>
    <p>{ar ? 'للمدرس المتخصص: راجع كل نموذج، واضغط «أرقام تانية» كذا مرة عشان تتأكد إنه سليم مع أي أرقام. حكمك بيتحفظ على جهازك، ونزّله ملفًا وابعته لفريق تختة.' : 'For subject teachers: check each model, and press “New numbers” a few times to be sure it holds. Your verdicts stay on this device; download the file and send it to the Takhta team.'}</p>
    <nav className="exam-tabs" aria-label={ar ? 'المواد' : 'Subjects'}>{subjectIds.map((id) => <button key={id} type="button" aria-pressed={id === subject} onClick={() => setSubject(id)}>{subjects[id][language]}</button>)}</nav>
    <div className="review-bar"><p role="status"><strong><bdi dir="ltr">{done}/{list.length}</bdi></strong> {ar ? 'تمت مراجعته' : 'reviewed'}</p><label className="field">{ar ? 'اسم المراجع' : 'Reviewer'}<input value={reviewer} maxLength={80} onChange={(event) => setReviewer(event.target.value)} /></label><button type="button" className="btn" onClick={download}><Download aria-hidden="true" />{ar ? 'نزّل المراجعة (Excel)' : 'Download review (Excel)'}</button></div>
    {list.map((template) => <ReviewCard key={template.id} template={template} language={language} review={reviews[template.id]} onSave={(verdict, note) => setReviews(saveReview(template.id, verdict, note))} />)}
  </main>;
}

function ReviewCard({ template, language, review, onSave }: { template: Template; language: Lang; review?: BankReview[string]; onSave: (verdict: Verdict, note: string) => void }) {
  const ar = language === 'ar';
  const [seed, setSeed] = useState(1);
  const [note, setNote] = useState(review?.note ?? '');
  const question = useMemo(() => template.build(seed), [template, seed]);
  return <article className="sheet"><span className={`sheet-margin ${review ? (review.verdict === 'ok' ? 'is-right' : 'is-wrong') : ''}`} aria-hidden="true">{review ? (review.verdict === 'ok' ? '✓' : '✗') : ''}</span><div className="sheet-body">
    <div className="mock-item-top"><small>{conceptById.get(template.conceptId)!.name[language]}، <bdi dir="ltr">{template.id}</bdi></small><button type="button" className="flag-button" onClick={() => setSeed((value) => value + 1)}>{ar ? 'أرقام تانية' : 'New numbers'}</button></div>
    <h2 className="exam-stem"><MathText text={question.stem} lang={language} /></h2>
    <ul className="review-options">{question.options.map((option, index) => <li key={index} className={option.correct ? 'is-right' : ''}><span><MathText text={option.text} lang={language} /></span><small>{option.correct ? (ar ? 'الإجابة الصحيحة' : 'Correct') : slips[option.slip!].name[language]}</small></li>)}</ul>
    <details className="exam-solution"><summary>{ar ? 'الحل وتوزيع الدرجات' : 'Solution and marks'}</summary><ol>{question.solution.map((line, index) => <li key={index}><MathText text={line} lang={language} /></li>)}{question.essay?.map((step, index) => <li key={`essay-${index}`}><MathText text={step.ask} lang={language} />: <strong>{step.kind === 'law' ? <MathText text={step.options[step.answer]} lang={language} /> : <><bdi dir="ltr">{fmt(step.value)}</bdi> {UNITS[step.unit]?.[language]}</>}</strong> ({marksLabel(step.marks, language)})</li>)}</ol></details>
    <label className="field review-note">{ar ? 'ملاحظتك' : 'Your note'}<textarea rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} /></label>
    <div className="exam-actions"><button type="button" className={`btn ${review?.verdict === 'ok' ? 'btn-primary' : ''}`} aria-pressed={review?.verdict === 'ok'} onClick={() => onSave('ok', note)}>{ar ? 'سليم' : 'Correct'}</button><button type="button" className={`btn ${review?.verdict === 'fix' ? 'btn-primary' : ''}`} aria-pressed={review?.verdict === 'fix'} onClick={() => onSave('fix', note)}>{ar ? 'محتاج تعديل' : 'Needs a fix'}</button></div>
  </div></article>;
}
