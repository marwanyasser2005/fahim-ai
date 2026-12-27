# رسّخلي · Rassikhli

**افهمها النهارده. وافتكرها بكرة.**
Learn it today. Recall it tomorrow.

![Rassikhli](public/brand/rassikhli-social.png)

An open book represents the source. The mint fold is the learner’s check mark. The gold star is the next review. Use the square icon as supplied and use its padded version for maskable launchers. Keep Cairo for reading and Noto Kufi Arabic for the Arabic wordmark. The palette uses ink #2D2066, violet #5535B8, mint #8BFFC4, gold #FFCE57 and cloud #F7F6FF. Reserve mint and gold for emphasis on dark surfaces.

## Release checks

- Keep the existing domain for canonical URLs, OAuth returns and transactional mail until a new domain is provisioned and verified. Check trademark and domain availability before public launch.
- Deploy the application before importing the updated Supabase email templates. Test registration, recovery and provider callbacks against staging.
- Existing browser keys, historical credentials, SQL migrations, billing codes and environment names stay stable. The former tutor URL redirects with its query, fragment and navigation state.
- Account entry is the default. Keep competition previews on a separate origin and Supabase project. Enable anonymous auth there and set `VITE_OPEN_JUDGE_MODE=true` at build time. Returning guest sessions on the old origin must be considered during migration. Do not clear their data silently.
- Account entry and billing are independent. Verify the server launch entitlement flag and the database grant policy together before enabling paid plans. This release does not change billing.
- Run `npm run check`, `npm run audit:production` and `npm run test:e2e`. Compare mobile and desktop in Arabic and English. Test roles with isolated staging accounts.
- No real learner results are implied by the sample. Follow [the pilot protocol](docs/PILOT_PROTOCOL.md) for delayed recall measurements.

## Browser previews

Captured locally with account entry enabled, using the public home route. The mobile views use Arabic at 375 px and English at 390 px.

![Arabic desktop homepage](docs/rassikhli/home-1440.webp)

<img src="docs/rassikhli/home-375.webp" width="320" alt="Arabic light theme" /> <img src="docs/rassikhli/home-390.webp" width="332" alt="English dark theme" />
