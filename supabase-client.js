// Shared Supabase client for the ELORA demo store.
// The publishable key is intended for browser use. Database access is protected by RLS.
(() => {
  const SUPABASE_URL = "https://ctwjinsvtyaxpyeojuyh.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_57Aj_OG3oujApxo3hBSS6Q_Se3cWwUi";

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("Supabase JS library did not load.");
    return;
  }

  window.eloraSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
})();
