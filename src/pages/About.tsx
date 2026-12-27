import { Link } from "react-router-dom";

const founderTracks = [
  {
    ar: "هندسة الذكاء الاصطناعي والتعلّم الآلي والعميق",
    en: "AI engineering, machine learning, and deep learning",
  },
  {
    ar: "تطبيقات الذكاء الاصطناعي والسحابة والاستدامة الرقمية",
    en: "AI applications, cloud, and digital sustainability",
  },
  {
    ar: "الحوسبة الكمية عبر برامج QWorld",
    en: "Quantum computing through QWorld programs",
  },
  {
    ar: "بناء وقيادة مجتمعات المطورين",
    en: "Developer-community building and leadership",
  },
] as const;

const affiliations = [
  ["WorldQuant University", "Deep Learning Fundamentals Lab"],
  ["HCDG Giza", "Lead & Owner"],
  [
    "Digital Egypt Pioneers Initiative",
    "AI & Data Science, Microsoft ML Engineer Track",
  ],
  ["Kader & Associates Designs", "Junior AI Expert"],
  ["QWorld", "Quantum Computing Programs"],
  ["Helwan University", "Faculty of Science, Geology & Chemistry"],
] as const;

const achievements = [
  [
    "Huawei ICT Competition 2025–2026",
    "Silver Medal, Cloud Track, National Phase",
  ],
  ["SOLE2025 BioHackathon", "3rd Place, Metagenomics & AI Track"],
  ["EcoHack", "2nd Place"],
  ["ITIDA GIGS", "Top Achiever, 3rd Place"],
] as const;

export default function About({ language }: { language: "ar" | "en" }) {
  const ar = language === "ar";
  return (
    <main className="home">
      <section className="home-hero"><div className="home-wrap" style={{ display: "block" }}>
        <h1 style={{ fontSize: "clamp(2.2rem, 6vw, 4rem)" }}>{ar ? <>ليه اسمها <span className="marker">تختة؟</span></> : <>Why <span className="marker">“Takhta”?</span></>}</h1>
        <p className="home-lead">{ar ? "في فصل زحمة، اللي قاعد في أول تختة هو اللي المدرس بيشوف كراسته، ويحط له خط أحمر تحت الغلطة، ويقول له: غلطت هنا." : "A takhta is the bench Egyptian students share. In a crowded class, the front bench is where the teacher looks at your copybook, underlines the mistake in red, and says: here is where it went wrong."}</p>
        <p style={{ marginTop: "1rem" }}>{ar ? "الباقي بيعرف درجته بس. إحنا بنحاول ندّي كل طالب مكان في أول تختة: حد يشوف خطواته، مش نتيجته." : "Everyone else only learns their grade. We are trying to give every student a place on that bench: someone who reads their steps, not only their result."}</p>
      </div></section>

      <section><div className="home-wrap home-split">
        <h2>{ar ? "اللي بنلتزم بيه" : "What we hold ourselves to"}</h2>
        <ul className="fact-list">{(ar
          ? ["التصحيح والتشخيص قواعد ثابتة تقدر تراجعها، مش رأي نموذج ذكاء اصطناعي.", "بنقول بوضوح إيه اللي اتقاس وإيه اللي لسه.", "التقرير لولي الأمر فيه أرقام ومواضيع، مش محادثات.", "الأساسيات مجانية وشغالة من غير إنترنت."]
          : ["Marking and diagnosis follow fixed rules you can check, not an AI model’s opinion.", "We say plainly what has been measured and what has not.", "A parent’s report carries numbers and topics, never chats.", "The essentials are free and work offline."]).map((item) => <li key={item}>{item}</li>)}</ul>
      </div></section>

      <section style={{ background: "var(--panel)", borderBlock: "1px solid var(--border)" }}><div className="home-wrap home-split">
        <figure>
          <img src="/images/founder/marwan-abdelghaffar.webp" alt={ar ? "مروان عبد الغفار، مؤسس تختة" : "Marwan Abdelghaffar, founder of Takhta"} width="800" height="800" loading="lazy" className="w-full max-w-sm rounded-xl" />
        </figure>
        <div>
          <h2>{ar ? "مروان عبد الغفار" : "Marwan Abdelghaffar"}</h2>
          <p>{ar ? "المؤسس. مهندس ذكاء اصطناعي متخصص في التعلّم الآلي والعميق." : "Founder. An AI engineer specialised in machine learning and deep learning."}</p>
          <ul className="fact-list" style={{ marginTop: "1rem" }}>{founderTracks.map((track) => <li key={track.en}>{track[language]}</li>)}</ul>
          <div className="exam-actions"><a className="btn btn-primary" href="https://www.linkedin.com/in/marwan-abdelghaffar" target="_blank" rel="noreferrer">LinkedIn</a><a className="btn" href="https://www.marwan-abdelghaffar.us/" target="_blank" rel="noreferrer">{ar ? "الموقع الشخصي" : "Website"}</a></div>
        </div>
      </div></section>

      <section><div className="home-wrap home-split">
        <div><h2>{ar ? "الخلفية المهنية" : "Background"}</h2><table className="subject-table"><tbody>{affiliations.map(([name, role]) => <tr key={name}><td><strong>{name}</strong><br />{role}</td></tr>)}</tbody></table></div>
        <div><h2>{ar ? "إنجازات" : "Awards"}</h2><table className="subject-table"><tbody>{achievements.map(([name, result]) => <tr key={name}><td><strong>{name}</strong><br />{result}</td></tr>)}</tbody></table></div>
      </div>
      <div className="home-wrap"><div className="exam-actions"><Link className="btn btn-primary btn-lg" to="/exam">{ar ? "ابدأ التشخيص" : "Start the diagnostic"}</Link></div></div></section>
    </main>
  );
}
