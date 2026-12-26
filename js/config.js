window.APP_CONFIG = {
  SUPABASE_URL: "https://evybzkkfbavyutjbzhdm.supabase.co",
  SUPABASE_KEY: "sb_publishable_bY1PHiDaPYIHfwVZy-yNpA_H2uor9GO"
};

const isNativeApp = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

window.db = supabase.createClient(
  window.APP_CONFIG.SUPABASE_URL,
  window.APP_CONFIG.SUPABASE_KEY,
  {
    auth: {
      storage: isNativeApp ? window.localStorage : window.sessionStorage,
      persistSession: true
    }
  }
);

window.sb = window.db;