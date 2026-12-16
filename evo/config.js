// Prototype settings. The publishable key is safe in the browser: the database rules (RLS) decide what it can do.
// Never put the Claude API key here. It lives only in the Supabase Edge Function secret (see supabase/functions/learn-feedback).
export const CONFIG = {
  supabaseUrl: 'https://ornowiqtzpctzxaxceyz.supabase.co',
  supabaseKey: 'sb_publishable_m7SC3LBFD9hLxsOwxUWjbA_OO4u20kE',
  // Switch on after the Claude Team upgrade, once the learn-feedback function is deployed with the API key secret.
  aiFeedback: false,
};
