# Takhta brand

**Name.** تختة / Takhta: the bench Egyptian students share. The front bench is where the teacher notices you.
**Line.** مكانك في أول تختة · Your front-row seat.
**Grammar.** In Arabic the name is feminine: تختة *بتصحّح*، not *بيصحّح*. The AI feature is "المعلّم", never the brand name.

## Mark

The letter ت drawn as a bench. The two dots are two students side by side; the tray is the desk. One dot is always the accent colour: that student is you. Do not turn the dots into eyes or add a mouth.

## Colour: what is on the desk

| Token | Light | Meaning |
|---|---|---|
| `--brand-primary` | `#2340c7` | Blue ballpoint. Actions and links |
| `--danger` | `#cf2a27` | The teacher's red pen. Only where a mistake is marked |
| `--success` | `#0e6b52` | The green board. Correct and solid |
| `--highlight` | `#ffd84d` | Highlighter. One phrase per screen at most |
| `--text-primary` | `#141c44` | Ink |
| `--rule`, `--margin-line` | `#dbe4f7`, `#f0a3a1` | Copybook ruling and margin |

Every value lives in `src/styles/tokens.css`, with dark-mode pairs.

## Type

- **Alexandria** for headings and the wordmark. Drawn by Egyptian designer Mohamed Gaber.
- **IBM Plex Sans Arabic** for text and interface.
- **Aref Ruqaa** for the teacher's handwriting only: error names and stamps.

All are self-hosted under the SIL Open Font License.

## Voice

Plain Egyptian Arabic, the way a good teacher talks to one student. Name the mistake, never the student. Say what is not measured as clearly as what is. No invented numbers, ratings, or testimonials.

## Assets

`npm run brand:render` rebuilds the icons. `npm run brand:type` rebuilds the logo, social card, and badge stamps, and needs Playwright.
