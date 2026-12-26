/**
 * Guest access: a visitor can use the learning tools before creating an account.
 * Each guest gets an isolated anonymous Supabase identity, so owner-scoped RLS
 * applies to them exactly as it does to a registered learner. Sign-in and
 * registration stay available at all times.
 *
 * Set VITE_GUEST_ACCESS=false to require an account for the protected tools.
 * VITE_OPEN_JUDGE_MODE is the former name and is still honoured.
 */
const flag = import.meta.env.VITE_GUEST_ACCESS ?? import.meta.env.VITE_OPEN_JUDGE_MODE;
export const GUEST_ACCESS = flag !== 'false';

/**
 * Launch pricing: every Plus feature is open to everyone. The server decides the
 * real entitlement (TAKHTA_UNLIMITED_ACCESS); turn both off together to start charging.
 */
export const LAUNCH_FREE = import.meta.env.VITE_LAUNCH_FREE !== 'false';
