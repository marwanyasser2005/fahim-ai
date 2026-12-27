<div align="center">
  <img src="public/brand/takhta-logo.png" alt="Takhta" width="260" />
  <p><strong>مكانك في أول تختة</strong></p>
  <p>Exam preparation for Thanaweya Amma and the Egyptian Baccalaureate that starts from the mistake.</p>
</div>

In a crowded Egyptian classroom, the front bench (*takhta*) is where the teacher reads your copybook and says "it went wrong here". Takhta tries to give every student that seat.

> Formerly **Fahim**. The live address is still `fahim-ai-egypt.vercel.app` until a new domain is set. See [the evaluation](docs/EVALUATION_2026-12-26.md) for why the product changed.

## What a student can do

| | |
|---|---|
| **Diagnose** | 12 adaptive questions per subject. A miss sends the next question down to the topic it depends on. |
| **Practise** | The same idea with new numbers until it holds. Every wrong option names a specific thinking error. |
| **Written answers** | Marked line by line. One early slip does not cost the later steps. |
| **Mock exam** | Timed, half the marks written, survives a reload. |
| **Plan** | A daily schedule to exam day, foundations first, with FSRS review dates. |
| **Mistake notebook** | Open mistakes grouped by the thinking error, closed by solving the same idea with new numbers. |
| **Parent report** | Numbers and topics only, sent by the student over WhatsApp or printed. |

All of this runs on the device: no account, no AI cost, and no connection after the first visit. Coverage today is 41 topics and 101 question models across physics, chemistry, biology, and pure and applied mathematics, in Arabic and English.

## For teachers and centres

- **Exam paper** (`/exam/paper`): a printable A4 paper in up to four versions, with an answer key and marking scheme. A code rebuilds the same paper.
- **Bank review** (`/exam/bank`): check every question model with different numbers, record a verdict and a note, and export to Excel.
- **Class signal**: students may choose to share practice with a class. The teacher sees counts per topic and the shared mistake, only from three students up, with no names. Stopping deletes the data.

With an account, or as a guest with a connection, there is also a sourced AI tutor, a tutoring agent, a private file vault, skill paths with signed certificates, and a teacher room with classes and privacy-gated error patterns.

## What is not true yet

- No effect on grades has been measured with real students.
- Question difficulty is the authors' judgement, not calibrated on answers.
- No specialist teacher has reviewed the content. This should happen before promoting it to students; `/exam/bank` is built for it.
- The bank covers the core of five subjects, not the full syllabus. Arabic, English, and the humanities are not covered.
- The 50% written share comes from December 2026 press reports. Confirm it against the Ministry's sample papers.

## Run it

Node 20 or later. The exam tools need no configuration.

```bash
npm ci
npm run dev
```

For accounts, AI, and sync, copy `.env.example` to `.env.local` and fill it in. Never put a secret behind a `VITE_` prefix.

```bash
npm run check      # evaluation guards, types, lint, unit tests, build, security scan
npm run test:e2e   # browser journeys on desktop and mobile
```

`npm test` also applies every database migration to a clean Postgres (PGlite) and tries to forge scores and read answer keys.

## Deploy

1. Back up the database, then run `scripts/verify-production.sql`. [What each result means](docs/MIGRATION_AUDIT.md).
2. Apply pending files in `supabase/migrations/` in order, on staging first.
3. Deploy to Vercel. When a new domain is ready, set `VITE_SITE_URL` and update `public/sitemap.xml` and `public/robots.txt`.
4. To start charging, set `VITE_LAUNCH_FREE=false` and `TAKHTA_UNLIMITED_ACCESS=false` together, and publish a real payment method in the admin console.

## Map

```text
src/exam/            Exam engine: topics, question bank, marking, plan, storage. No network, no AI.
src/pages/exam/      Exam screens
src/pages/, src/lib/ Tutor, agent, vault, paths, teacher room
api/                 Vercel functions: AI routing, tutoring agent, grading, search
supabase/migrations/ Schema, RPCs, row-level security
archive/fahim-2026/  Previous identity, hackathon material, and retired screens
```

[Architecture](docs/ARCHITECTURE.md) · [Brand](docs/BRAND.md) · [Security](SECURITY.md) · [Evaluation, Arabic](docs/EVALUATION_2026-12-26.md)

Proprietary. See [LICENSE](LICENSE).
