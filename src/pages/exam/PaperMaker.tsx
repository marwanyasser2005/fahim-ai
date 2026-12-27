import { useMemo, useState } from 'react';
import { Printer, Shuffle } from 'lucide-react';
import MathText from '@/components/exam/MathText';
import { conceptsOf, subjectIds, subjects } from '@/exam/concepts';
import { fmt, marksLabel, UNITS } from '@/exam/format';
import { buildPaper, paperMarks, type PaperVersion } from '@/exam/paper';
import type { Lang, SubjectId } from '@/exam/types';

const LETTERS = { ar: ['أ', 'ب', 'ج', 'د'], en: ['A', 'B', 'C', 'D'] };
const newCode = () => 1000 + Math.floor(Math.random() * 9000);

export default function PaperMaker({ language }: { language: Lang }) {
  const ar = language === 'ar';
  const [subject, setSubject] = useState<SubjectId>('physics');
  const [chosen, setChosen] = useState<string[]>(() => conceptsOf('physics').map((concept) => concept.id));
  const [choices, setChoices] = useState(10);
  const [written, setWritten] = useState(3);
  const [versions, setVersions] = useState(2);
  const [title, setTitle] = useState('');
  const [place, setPlace] = useState('');
  const [minutes, setMinutes] = useState(45);
  const [code, setCode] = useState(newCode);
  const papers = useMemo(() => (chosen.length ? buildPaper({ conceptIds: chosen, choices, written, versions, code }) : []), [chosen, choices, written, versions, code]);
  const ready = papers.length > 0 && papers[0].items.length > 0;
  const made = papers[0] ? { mcq: papers[0].items.filter((item) => item.kind === 'mcq').length, essay: papers[0].items.filter((item) => item.kind === 'essay').length } : { mcq: 0, essay: 0 };
  const pickSubject = (id: SubjectId) => { setSubject(id); setChosen(conceptsOf(id).map((concept) => concept.id)); };
  const heading = title.trim() || (ar ? `اختبار ${subjects[subject].ar}` : `${subjects[subject].en} test`);

  return <main className="exam-page paper-page">
    <div className="no-print">
      <h1>{ar ? 'اعمل ورقة امتحان' : 'Make an exam paper'}</h1>
      <p>{ar ? 'للمدرس والسنتر: ورقة جاهزة للطباعة، بنماذج مختلفة الترتيب ونفس الأسئلة، ومعاها نموذج إجابة بتوزيع الدرجات.' : 'For teachers and centres: a paper ready to print, in versions with the same questions in a different order, plus an answer key with marks.'}</p>
      <form className="sheet" onSubmit={(event) => event.preventDefault()}><span className="sheet-margin" aria-hidden="true" /><div className="sheet-body mock-setup">
        <fieldset><legend>{ar ? 'المادة' : 'Subject'}</legend><div className="choice-row">{subjectIds.map((id) => <label key={id} className={id === subject ? 'is-on' : ''}><input type="radio" name="paper-subject" checked={id === subject} onChange={() => pickSubject(id)} />{subjects[id][language]}</label>)}</div></fieldset>
        <fieldset><legend>{ar ? 'المفاهيم' : 'Topics'}</legend><div className="choice-row">{conceptsOf(subject).map((concept) => <label key={concept.id} className={chosen.includes(concept.id) ? 'is-on' : ''}><input type="checkbox" checked={chosen.includes(concept.id)} onChange={() => setChosen((current) => (current.includes(concept.id) ? current.filter((id) => id !== concept.id) : [...current, concept.id]))} />{concept.name[language]}</label>)}</div></fieldset>
        <div className="paper-fields">
          <label className="field">{ar ? 'أسئلة اختيار' : 'Multiple choice'}<select value={choices} onChange={(event) => setChoices(Number(event.target.value))}>{[0, 5, 10, 15, 20].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label className="field">{ar ? 'أسئلة مقالية' : 'Written'}<select value={written} onChange={(event) => setWritten(Number(event.target.value))}>{[0, 1, 2, 3, 4, 5, 6].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label className="field">{ar ? 'عدد النماذج' : 'Versions'}<select value={versions} onChange={(event) => setVersions(Number(event.target.value))}>{[1, 2, 3, 4].map((value) => <option key={value}>{value}</option>)}</select></label>
          <label className="field">{ar ? 'الزمن بالدقيقة' : 'Minutes'}<input type="number" min={5} max={240} value={minutes} onChange={(event) => setMinutes(Math.min(240, Math.max(0, Number(event.target.value))))} /></label>
          <label className="field">{ar ? 'عنوان الورقة' : 'Paper title'}<input value={title} maxLength={80} placeholder={heading} onChange={(event) => setTitle(event.target.value)} /></label>
          <label className="field">{ar ? 'اسم المدرس أو السنتر' : 'Teacher or centre'}<input value={place} maxLength={80} onChange={(event) => setPlace(event.target.value)} /></label>
          <label className="field">{ar ? 'كود الورقة' : 'Paper code'}<input type="number" min={1} max={999999} value={code} onChange={(event) => setCode(Math.min(999999, Math.max(1, Math.floor(Number(event.target.value)) || 1)))} /></label>
        </div>
        <p>{ready ? (ar ? `الورقة فيها ${made.mcq} اختياري و${made.essay} مقالي، والمجموع ${paperMarks(papers[0])} درجة.` : `${made.mcq} multiple choice and ${made.essay} written, ${paperMarks(papers[0])} marks in total.`) : (ar ? 'اختار مفهومًا واحدًا على الأقل وعدد أسئلة.' : 'Choose at least one topic and some questions.')}{ready && (made.mcq < choices || made.essay < written) && (ar ? ' ده أقصى عدد من غير تكرار للمفاهيم دي؛ زوّد المفاهيم لأسئلة أكتر.' : ' That is the most without repeats for these topics. Add topics for more.')}</p>
        <p className="exam-fineprint">{ar ? 'نفس الكود بنفس الاختيارات بيطلّع نفس الورقة، فاحتفظ بيه لو هتطبع تاني.' : 'The same code with the same choices rebuilds the same paper. Keep it if you will reprint.'}</p>
        <div className="exam-actions"><button type="button" className="btn btn-primary" disabled={!ready} onClick={() => window.print()}><Printer aria-hidden="true" />{ar ? 'اطبع أو احفظ PDF' : 'Print or save as PDF'}</button><button type="button" className="btn" onClick={() => setCode(newCode())}><Shuffle aria-hidden="true" />{ar ? 'أسئلة تانية' : 'Different questions'}</button></div>
      </div></form>
      {ready && <h2>{ar ? 'معاينة' : 'Preview'}</h2>}
    </div>
    {ready && <>{papers.map((paper) => <Paper key={paper.index} paper={paper} language={language} heading={heading} place={place} minutes={minutes} code={code} many={versions > 1} />)}<AnswerKey papers={papers} language={language} heading={heading} code={code} /></>}
  </main>;
}

function Paper({ paper, language, heading, place, minutes, code, many }: { paper: PaperVersion; language: Lang; heading: string; place: string; minutes: number; code: number; many: boolean }) {
  const ar = language === 'ar';
  return <section className="paper">
    <header><div><h2>{heading}</h2>{place && <p>{place}</p>}</div><div className="paper-meta">{many && <strong>{ar ? 'نموذج' : 'Version'} {LETTERS[language][paper.index]}</strong>}<span>{ar ? 'الزمن' : 'Time'}: <bdi>{minutes}</bdi> {ar ? 'دقيقة' : 'min'}</span><span>{ar ? 'الدرجة' : 'Marks'}: <bdi>{paperMarks(paper)}</bdi></span><span>{ar ? 'كود' : 'Code'}: <bdi>{code}</bdi></span></div></header>
    <p className="paper-name">{ar ? 'الاسم:' : 'Name:'}<i /></p>
    <ol>{paper.items.map((item) => <li key={item.question.id}>
      <p className="paper-stem"><MathText text={item.question.stem} lang={language} /> <small>({marksLabel(item.marks, language)})</small></p>
      {item.kind === 'mcq' ? <ul className={`paper-options ${item.options.every((option) => option.text[language].length <= 20) ? 'is-short' : ''}`}>{item.options.map((option, index) => <li key={index}><b>{LETTERS[language][index]})</b> <MathText text={option.text} lang={language} /></li>)}</ul>
        : <><ol className="paper-steps">{item.question.essay!.map((step, index) => <li key={index}><MathText text={step.ask} lang={language} />{step.kind === 'law' && <>: {step.options.map((option, at) => <span key={at} className="paper-law">☐ <MathText text={option} lang={language} /></span>)}</>} <small>({marksLabel(step.marks, language)})</small></li>)}</ol><div className="paper-lines" aria-hidden="true">{Array.from({ length: item.question.essay!.length + 2 }, (_, index) => <i key={index} />)}</div></>}
    </li>)}</ol>
  </section>;
}

function AnswerKey({ papers, language, heading, code }: { papers: PaperVersion[]; language: Lang; heading: string; code: number }) {
  const ar = language === 'ar';
  const count = papers[0].key.length; const essays = papers[0].items.filter((item) => item.kind === 'essay');
  return <section className="paper paper-key">
    <header><h2>{ar ? 'نموذج الإجابة' : 'Answer key'}: {heading}</h2><div className="paper-meta"><span>{ar ? 'كود' : 'Code'}: <bdi>{code}</bdi></span></div></header>
    {count > 0 && <div className="paper-table"><table><thead><tr><th>{ar ? 'النموذج' : 'Version'}</th>{Array.from({ length: count }, (_, index) => <th key={index}>{index + 1}</th>)}</tr></thead><tbody>{papers.map((paper) => <tr key={paper.index}><th>{LETTERS[language][paper.index]}</th>{paper.key.map((answer, index) => <td key={index}>{LETTERS[language][answer]}</td>)}</tr>)}</tbody></table></div>}
    {essays.length > 0 && <><h3>{ar ? 'المقالي' : 'Written answers'}</h3><p>{ar ? 'لو الطالب غلط في خطوة وكمّل صح على رقمه، يستحق درجة الخطوات التالية.' : 'If a student slips on one step but continues correctly from their own number, the later steps still earn marks.'}</p>
      <ol start={count + 1}>{essays.map((item) => <li key={item.question.id}><ul>{item.question.essay!.map((step, index) => <li key={index}><MathText text={step.ask} lang={language} />: <strong>{step.kind === 'law' ? <MathText text={step.options[step.answer]} lang={language} /> : <><bdi dir="ltr">{fmt(step.value)}</bdi> {UNITS[step.unit]?.[language]}</>}</strong> <small>({marksLabel(step.marks, language)})</small></li>)}</ul></li>)}</ol></>}
    <p><small>{ar ? 'أسئلة أصلية من تختة، وليست من امتحانات الوزارة. راجعها قبل توزيعها.' : 'Original questions from Takhta, not Ministry papers. Check them before handing out.'}</small></p>
  </section>;
}
