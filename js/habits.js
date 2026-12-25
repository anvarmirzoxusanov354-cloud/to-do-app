window.HabitsModule = {
  items: [],

  async load() {
    const { data, error } = await db
      .from("habits")
      .select("*")
      .eq("user_id", AuthModule.user.id)
      .order("created_at", { ascending: false });
    if (!error) this.items = data || [];
    return this.items;
  },

  async add(title) {
    const { data, error } = await db
      .from("habits")
      .insert([{ user_id: AuthModule.user.id, title, streak: 0 }])
      .select()
      .single();
    if (!error && data) this.items.unshift(data);
  },

  async completeToday(habit) {
    const today = new Date().toISOString().slice(0, 10);
    if (habit.last_completed === today) return;
    const newStreak = (habit.streak || 0) + 1;
    const { error } = await db
      .from("habits")
      .update({ streak: newStreak, last_completed: today })
      .eq("id", habit.id);
    if (!error) {
      habit.streak = newStreak;
      habit.last_completed = today;
    }
  },

  async remove(id) {
    const { error } = await db.from("habits").delete().eq("id", id);
    if (!error) this.items = this.items.filter((h) => h.id !== id);
  }
};