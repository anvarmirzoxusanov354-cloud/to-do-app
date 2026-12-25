window.TasksModule = {
  items: [],
  filter: "all",
  tagFilter: "all",
  search: "",

  async load() {
    const uid = AuthModule.user.id;
    const { data, error } = await db
      .from("tasks")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });
    if (!error) this.items = data || [];
    return this.items;
  },



async update(id, newText) {
    const clean = (newText || "").trim();
    if (!clean) return;
    const { error } = await db
      .from("tasks")
      .update({ text: clean })
      .eq("id", id);
    if (!error) {
      this.items = this.items.map((x) => (x.id === id ? { ...x, text: clean } : x));
    }
  },

  
  async add({ text, priority, tag, remind_at, repeat_rule }) {
    const uid = AuthModule.user.id;
    const { data, error } = await db
      .from("tasks")
      .insert([{
        user_id: uid,
        text,
        priority: priority || "mid",
        tag: tag || "shaxsiy",
        remind_at: remind_at || null,
        repeat_rule: repeat_rule || "none",
        done: false,
        reminded: false
      }])
      .select()
      .single();
    if (!error && data) this.items.unshift(data);
  },

  async toggle(id, done) {
    const { error } = await db
      .from("tasks")
      .update({ done: !done, completed_at: !done ? new Date().toISOString() : null })
      .eq("id", id);
    if (!error) {
      this.items = this.items.map((x) => (x.id === id ? { ...x, done: !done } : x));
    }
  },

  async remove(id) {
    const { error } = await db.from("tasks").delete().eq("id", id);
    if (!error) this.items = this.items.filter((x) => x.id !== id);
  },

  getFiltered() {
    return this.items.filter((item) => {
      if (this.filter === "active" && item.done) return false;
      if (this.filter === "done" && !item.done) return false;
      if (this.filter === "recurring" && (!item.repeat_rule || item.repeat_rule === "none")) return false;
      if (this.tagFilter !== "all" && item.tag !== this.tagFilter) return false;
      if (this.search && !item.text.toLowerCase().includes(this.search.toLowerCase())) return false;
      return true;
    });
  },

  repeatLabel(rule) {
    if (rule === "daily") return "🔁 " + t("repeat_daily");
    if (rule === "weekly") return "🔁 " + t("repeat_weekly");
    if (rule === "monthly") return "🔁 " + t("repeat_monthly");
    return "";
  }
};
