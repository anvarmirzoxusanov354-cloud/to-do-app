window.CalendarModule = {
  birthdays: [],
  holidays: [
    { md: "01-01", uz: "Yangi yil", ru: "Новый год", en: "New Year" },
    { md: "01-14", uz: "Vatan himoyachilari kuni", ru: "День защитников Родины", en: "Defenders' Day" },
    { md: "03-08", uz: "Xalqaro xotin-qizlar kuni", ru: "Международный женский день", en: "Women's Day" },
    { md: "03-21", uz: "Navro‘z bayrami", ru: "Навруз", en: "Navruz" },
    { md: "05-09", uz: "Xotira va qadrlash kuni", ru: "День памяти и почестей", en: "Remembrance Day" },
    { md: "09-01", uz: "Mustaqillik kuni", ru: "День независимости", en: "Independence Day" },
    { md: "10-01", uz: "O‘qituvchi va murabbiylar kuni", ru: "День учителей и наставников", en: "Teachers' Day" },
    { md: "12-08", uz: "Konstitutsiya kuni", ru: "День Конституции", en: "Constitution Day" }
  ],

  async loadBirthdays() {
    const { data, error } = await db
      .from("birthdays")
      .select("*")
      .eq("user_id", AuthModule.user.id)
      .order("birth_date", { ascending: true });
    if (!error) this.birthdays = data || [];
    return this.birthdays;
  },

  async addBirthday({ full_name, birth_date, note }) {
    const { data, error } = await db
      .from("birthdays")
      .insert([{ user_id: AuthModule.user.id, full_name, birth_date, note: note || "" }])
      .select()
      .single();
    if (!error && data) this.birthdays.push(data);
  },

  async removeBirthday(id) {
    const { error } = await db.from("birthdays").delete().eq("id", id);
    if (!error) this.birthdays = this.birthdays.filter((b) => b.id !== id);
  }
};