import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  RotateCcw,
  Printer,
} from "lucide-react";
import type { Language } from "@/App";
import { buildPlan, dateKey } from "@/lib/examPlan";

const cards = [
  [
    "فيزياء",
    "Physics",
    "كتلة جسم ٣ كجم والقوة المحصلة ١٢ نيوتن. كام عجلته بالمتر لكل ثانية مربعة؟",
    "A net force of 12 N acts on 3 kg. What is the acceleration in m/s²?",
    ["3", "4", "36"],
    1,
    "العجلة = القوة المحصلة ÷ الكتلة. اقسم ١٢ على ٣.",
    "Acceleration is net force divided by mass. Divide 12 by 3.",
  ],
  [
    "رياضيات",
    "Math",
    "ثمن كتاب ٢٠٠ جنيه بعد خصم ٢٠٪. كام كان سعره قبل الخصم؟",
    "A book costs EGP 200 after a 20% discount. What was the original price?",
    ["240", "220", "250"],
    2,
    "٢٠٠ جنيه بتمثل ٨٠٪ من السعر الأصلي. اقسم ٢٠٠ على ٠٫٨.",
    "The sale price represents 80% of the original. Divide 200 by 0.8.",
  ],
  [
    "بايثون",
    "Python",
    "ما ناتج التعبير التالي في بايثون؟",
    "What does Python return?",
    ["8", "10", "12"],
    0,
    "الضرب قبل الجمع. احسب ٣ × ٢ ثم أضف ٢.",
    "Multiply 3 by 2 first, then add 2.",
    "2 + 3 * 2",
  ],
  [
    "فيزياء",
    "Physics",
    "لو ضاعفنا الكتلة مع ثبات القوة المحصلة، كام تصبح العجلة كنسبة من قيمتها السابقة؟",
    "If mass doubles at constant net force, what fraction of the initial acceleration remains?",
    ["2", "1", "1/2"],
    2,
    "الكتلة في المقام، فمضاعفتها بتقلل العجلة للنصف.",
    "Mass is in the denominator, so doubling mass halves acceleration.",
  ],
  [
    "رياضيات",
    "Math",
    "زاد سعر منتج ١٠٪ ثم انخفض ١٠٪. كام في المية من السعر الأصلي بقي؟",
    "A price increases 10% then drops 10%. What percentage of the original remains?",
    ["99%", "100%", "101%"],
    0,
    "لو بدأنا بـ١٠٠، هنوصل لـ١١٠. الخصم بعدها ١١، فيتبقى ٩٩.",
    "Start at 100. After the increase it is 110. Subtract 11 to get 99.",
  ],
  [
    "بايثون",
    "Python",
    "ما قيمة العنصر المطلوب في القائمة؟",
    "Which value does this expression select?",
    ["10", "20", "30"],
    1,
    "ترقيم العناصر يبدأ من صفر. الفهرس ١ بيرجع تاني عنصر.",
    "Indexing starts at zero. Index 1 selects the second item.",
    "[10, 20, 30][1]",
  ],
] as const;

export default function Practice({ language }: { language: Language }) {
  const ar = language === "ar";
  const t = (a: string, b: string) => (ar ? a : b);
  const [params, setParams] = useSearchParams();
  const planning = params.get("plan") === "1";
  const [ids, setIds] = useState(cards.map((_, i) => i));
  const [responses, setResponses] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const card = cards[ids[step]];
  const choice = responses[step];
  const wrong = ids.filter((id, i) => responses[i] !== cards[id][5]);
  const [lines, setLines] = useState("");
  const [exam, setExam] = useState("");
  const [minutes, setMinutes] = useState("45");
  const [submitted, setSubmitted] = useState(false);
  const plan = buildPlan(lines, exam, Number(minutes));
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const reset = (list: number[]) => {
    setIds(list);
    setResponses([]);
    setStep(0);
  };
  return (
    <main className="rs-study">
      <header>
        <span className="rs-label">
          <BookOpenCheck size={19} />
          {t("رسّخلي · تدريب من غير حساب", "Rassikhli · No account required")}
        </span>
        <h1>
          {planning
            ? t("رتّب مذاكرتك قبل الامتحان", "Plan your exam prep")
            : t("اختبر فهمك في دقائق", "Test your understanding")}
        </h1>
        <p>
          {t(
            "شغلك هنا على الجهاز بس. لو قفلت الصفحة هتبدأ من جديد.",
            "This exercise stays on this page. Closing it resets your work.",
          )}
        </p>
      </header>
      <nav aria-label={t("أدوات التدريب", "Study tools")}>
        <button aria-pressed={!planning} onClick={() => setParams({})}>
          <BookOpenCheck />
          {t("تدريب سريع", "Quick practice")}
        </button>
        <button
          aria-pressed={planning}
          onClick={() => setParams({ plan: "1" })}
        >
          <CalendarDays />
          {t("خطة الامتحان", "Exam plan")}
        </button>
      </nav>
      {!planning ? (
        <section className="rs-sheet" aria-live="polite">
          {card ? (
            <>
              <div className="rs-meter">
                <b>{card[ar ? 0 : 1]}</b>
                <bdi>
                  {step + 1} / {ids.length}
                </bdi>
              </div>
              <progress
                value={responses.length}
                max={ids.length}
                aria-label={t("الإجابات", "Answered")}
              />
              <h2>{card[ar ? 2 : 3]}</h2>
              {card.length > 8 && <pre dir="ltr">{card[8]}</pre>}
              <div className="rs-answers">
                {card[4].map((answer, index) => (
                  <button
                    key={index}
                    dir="ltr"
                    disabled={choice !== undefined}
                    aria-pressed={choice === index}
                    onClick={() => setResponses([...responses, index])}
                  >
                    {answer}
                  </button>
                ))}
              </div>
              {choice !== undefined && (
                <div className="rs-note">
                  <strong>
                    {choice === card[5]
                      ? t("صح، أحسنت!", "Correct!")
                      : t("الإجابة الصحيحة", "Correct answer") +
                        " · " +
                        card[4][card[5]]}
                  </strong>
                  <p>{card[ar ? 6 : 7]}</p>
                  <button
                    className="atlas-primary"
                    onClick={() => setStep(step + 1)}
                  >
                    {step + 1 === ids.length
                      ? t("شوف النتيجة", "See results")
                      : t("السؤال التالي", "Next question")}
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <CheckCircle2 />
              <h2>
                {t("نتيجتك في الجولة", "Round score")}{" "}
                <bdi>
                  {ids.length - wrong.length} / {ids.length}
                </bdi>
              </h2>
              <p>
                {wrong.length
                  ? t(
                      "راجع الأسئلة دي وجرب تاني.",
                      "Review these questions and retry.",
                    )
                  : t(
                      "خلصت الجولة. جرّب تشرح الفكرة من غير اختيارات بكرة.",
                      "Try explaining each idea tomorrow without seeing the choices.",
                    )}
              </p>
              <ul>
                {wrong.map((id) => (
                  <li key={id}>{cards[id][ar ? 2 : 3]}</li>
                ))}
              </ul>
              <div className="rs-actions">
                {wrong.length > 0 && (
                  <button
                    className="atlas-primary"
                    onClick={() => reset(wrong)}
                  >
                    {t("راجع أخطائي", "Retry mistakes")}
                  </button>
                )}
                <button
                  className="atlas-secondary"
                  onClick={() => reset(cards.map((_, i) => i))}
                >
                  <RotateCcw size={17} />
                  {t("ابدأ من جديد", "Start over")}
                </button>
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="rs-sheet">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            onChange={() => setSubmitted(false)}
          >
            <label>
              {t(
                "المحاضرات بالترتيب، كل محاضرة في سطر",
                "Lecture topics, one per line",
              )}
              <textarea
                required
                maxLength={4000}
                rows={4}
                value={lines}
                onChange={(e) => setLines(e.target.value)}
                placeholder={t(
                  "قوانين الحركة\nالشغل والطاقة",
                  "Laws of motion\nWork and energy",
                )}
              />
            </label>
            <label>
              {t("موعد الامتحان", "Exam date")}
              <input
                required
                type="date"
                min={dateKey(tomorrow)}
                value={exam}
                onChange={(e) => setExam(e.target.value)}
              />
            </label>
            <label>
              {t("وقت كل جلسة بالدقائق", "Minutes per session")}
              <input
                required
                type="number"
                min={10}
                max={300}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
              />
            </label>
            <button className="atlas-primary">
              {t("جهّز خطتي", "Build my plan")}
            </button>
          </form>
          {submitted &&
            (!plan.length ? (
              <p role="alert">
                {t(
                  "اكتب من ١ إلى ٦٠ موضوع واختار تاريخ خلال السنة الجاية.",
                  "Enter 1–60 topics and select an exam within the next year.",
                )}
              </p>
            ) : (
              <div aria-live="polite" className="rs-schedule">
                <h2>
                  {t("جدول المذاكرة", "Study schedule")} · <bdi>{exam}</bdi>
                </h2>
                {plan.map((day) => (
                  <div className="rs-note" key={day.date}>
                    <strong>
                      <bdi>{day.date}</bdi> · {day.minutes} {t("دقيقة", "min")}
                    </strong>
                    <p>
                      {day.review
                        ? t(
                            "حلّ أسئلة من غير ملاحظات وراجع أخطاءك.",
                            "Test yourself without notes and revisit mistakes.",
                          )
                        : day.topics.join(" • ")}
                    </p>
                    {!day.review && (
                      <small>
                        {t(
                          "خصّص آخر ٥ دقائق لشرح الفكرة من الذاكرة.",
                          "Use the final 5 minutes to recall the idea from memory.",
                        )}
                      </small>
                    )}
                  </div>
                ))}
                <button
                  className="atlas-secondary"
                  onClick={() => window.print()}
                >
                  <Printer size={17} />
                  {t("اطبع أو احفظ PDF", "Print or save PDF")}
                </button>
              </div>
            ))}
        </section>
      )}
      <div className="rs-actions">
        <Link className="atlas-secondary" to="/knowledge-vault">
          {t("ذاكر من ملفاتي", "Study my files")}
        </Link>
        <Link className="atlas-secondary" to="/quiz-lab">
          {t("تقييم مخصص بالذكاء الاصطناعي", "AI assessment")}
        </Link>
      </div>
    </main>
  );
}
