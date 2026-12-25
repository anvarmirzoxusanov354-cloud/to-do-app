window.AuthModule = {
  user: null,
  profile: null,
  mode: "login",

  async init() {
    const { data } = await db.auth.getSession();
    this.user = data?.session?.user || null;
    db.auth.onAuthStateChange((_event, session) => {
      this.user = session?.user || null;
      window.App.route();
    });
  },

  async signInGoogle() {
    await db.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + window.location.pathname,
        queryParams: { prompt: "select_account" }
      }
    });
  },

  async submitAuth(email, password) {
    if (this.mode === "login") {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.message.includes("Failed to fetch")) {
          throw new Error("Internet yoki Supabase ulanishida muammo. Qayta urinib ko‘ring.");
        }
        throw new Error(t("err_login"));
      }
    } else {
      const { error } = await db.auth.signUp({ email, password });
      if (error) {
        if (error.message.includes("already registered")) throw new Error(t("err_exists"));
        throw new Error(error.message);
      }
    }
  },

  async loadProfile() {
    if (!this.user) return null;
    const { data } = await db.from("profiles").select("*").eq("id", this.user.id).maybeSingle();
    this.profile = data;
    return data;
  },

  async saveProfile({ first_name, last_name, birth_date, gender, avatar_url }) {
    const payload = {
      id: this.user.id, first_name, last_name, birth_date, gender,
      avatar_url: avatar_url || "🧑",
      language: localStorage.getItem("eslatma_lang") || "uz",
      theme: localStorage.getItem("eslatma_theme") || "dark"
    };
    const { error } = await db.from("profiles").upsert(payload);
    if (error) throw error;
    this.profile = payload;
  },

  isBirthdayToday() {
    if (!this.profile?.birth_date) return false;
    const now = new Date();
    const [, m, d] = this.profile.birth_date.split("-").map(Number);
    return now.getMonth() + 1 === m && now.getDate() === d;
  },

  async signOut() {
    await db.auth.signOut();
    this.user = null;
    this.profile = null;
    window.App.route();
  }
};