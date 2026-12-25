window.I18N = {
  uz: {
    greeting: "Salom", active_today: "Bugun faol",
    nav_tasks: "Vazifalar", nav_calendar: "Kalendar", nav_habits: "Odatlar", nav_stats: "Statistika",
    search_ph: "Vazifalarni qidirish...", add_task: "+ Qo‘shish", task_ph: "Yangi vazifa yozing...",
    repeat_none: "Takrorlanmaydi", repeat_daily: "Har kuni", repeat_weekly: "Har hafta", repeat_monthly: "Har oy",
    prio_high: "Yuqori", prio_mid: "O‘rta", prio_low: "Past",
    filter_all: "Barchasi", filter_active: "Bajarilmagan", filter_done: "Bajarilgan", filter_recurring: "🔁 Takrorlanuvchi",
    holidays_title: "O‘zbekiston bayramlari", birthdays_title: "Tug‘ilgan kunlar",
    birthday_msg: "Tug‘ilgan kuningiz muborak!",
    logout: "Chiqish", login: "Kirish", signup: "Ro‘yxatdan o‘tish", google_btn: "Google orqali kirish",
    err_login: "Email yoki parol noto‘g‘ri!", err_exists: "Bu email allaqachon ro‘yxatdan o‘tgan."
  },
  ru: {
    greeting: "Привет", active_today: "Сегодня активен",
    nav_tasks: "Задачи", nav_calendar: "Календарь", nav_habits: "Привычки", nav_stats: "Статистика",
    search_ph: "Поиск задач...", add_task: "+ Добавить", task_ph: "Напишите новую задачу...",
    repeat_none: "Не повторять", repeat_daily: "Каждый день", repeat_weekly: "Каждую неделю", repeat_monthly: "Каждый месяц",
    prio_high: "Высокий", prio_mid: "Средний", prio_low: "Низкий",
    filter_all: "Все", filter_active: "Активные", filter_done: "Выполненные", filter_recurring: "🔁 Повторяющиеся",
    holidays_title: "Праздники Узбекистана", birthdays_title: "Дни рождения",
    birthday_msg: "С днём рождения!",
    logout: "Выйти", login: "Войти", signup: "Регистрация", google_btn: "Войти через Google",
    err_login: "Неверный email или пароль!", err_exists: "Этот email уже зарегистрирован."
  },
  en: {
    greeting: "Hello", active_today: "Active today",
    nav_tasks: "Tasks", nav_calendar: "Calendar", nav_habits: "Habits", nav_stats: "Stats",
    search_ph: "Search tasks...", add_task: "+ Add", task_ph: "Write a new task...",
    repeat_none: "No repeat", repeat_daily: "Daily", repeat_weekly: "Weekly", repeat_monthly: "Monthly",
    prio_high: "High", prio_mid: "Medium", prio_low: "Low",
    filter_all: "All", filter_active: "Active", filter_done: "Done", filter_recurring: "🔁 Recurring",
    holidays_title: "Uzbekistan Holidays", birthdays_title: "Birthdays",
    birthday_msg: "Happy Birthday!",
    logout: "Log out", login: "Log in", signup: "Sign up", google_btn: "Continue with Google",
    err_login: "Invalid email or password!", err_exists: "This email is already registered."
  }
};

window.t = function (key) {
  const lang = localStorage.getItem("eslatma_lang") || "uz";
  return (window.I18N[lang] && window.I18N[lang][key]) || window.I18N.uz[key] || key;
};