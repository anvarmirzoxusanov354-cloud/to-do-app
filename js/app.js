const ADMIN_EMAIL = "anvarmirzoxusanov354@gmail.com";

window.App = {
  page: "tasks",

  async start() {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
    this.applyTheme(localStorage.getItem("eslatma_theme") || "dark");
    await AuthModule.init();
    if (window.NotifyModule) await NotifyModule.init();
    this.route();
  },

  applyTheme(theme) {
    document.body.classList.toggle("light", theme === "light");
    localStorage.setItem("eslatma_theme", theme);
    document.querySelectorAll(".theme-toggle button").forEach((b) => {
      b.classList.toggle("active", b.dataset.theme === theme);
    });
  },

  setLang(lang) {
    localStorage.setItem("eslatma_lang", lang);
    document.querySelectorAll(".lang-switch button").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === lang);
    });
    this.render();
  },

  async route() {
    const authEl = document.getElementById("auth-view");
    const setupEl = document.getElementById("profile-setup-view");
    const appEl = document.getElementById("app-view");

    if (!AuthModule.user) {
      authEl.classList.remove("hidden"); setupEl.classList.add("hidden"); appEl.classList.add("hidden");
      this.applyTranslations();
      return;
    }

    await AuthModule.loadProfile();
    if (!AuthModule.profile) {
      authEl.classList.add("hidden"); setupEl.classList.remove("hidden"); appEl.classList.add("hidden");
      return;
    }

    // Bloklangan foydalanuvchini tekshirish
    if (AuthModule.profile.blocked_until) {
      const blockedUntil = new Date(AuthModule.profile.blocked_until);
      if (blockedUntil > new Date()) {
        const untilStr = blockedUntil.toLocaleString();
        const reason = AuthModule.profile.block_reason ? `\nSabab: ${AuthModule.profile.block_reason}` : "";
        alert(`⛔ Sizning profilingiz ${untilStr} gacha bloklangan.${reason}`);
        await AuthModule.signOut();
        authEl.classList.remove("hidden"); setupEl.classList.add("hidden"); appEl.classList.add("hidden");
        return;
      }
    }

    // Oxirgi kirgan vaqtni bazada yangilash
    sb.from("profiles").update({ last_seen: new Date().toISOString() }).eq("id", AuthModule.user.id).then(() => {});

    authEl.classList.add("hidden"); setupEl.classList.add("hidden"); appEl.classList.remove("hidden");
    await Promise.all([TasksModule.load(), CalendarModule.loadBirthdays(), HabitsModule.load()]);
    this.setLang(localStorage.getItem("eslatma_lang") || "uz");

    if (AuthModule.isBirthdayToday() && !sessionStorage.getItem("bday_shown")) {
      sessionStorage.setItem("bday_shown", "1");
      alert(`🎉 ${t("birthday_msg")} ${AuthModule.profile.first_name}!`);
    }
  },

  applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    const searchEl = document.getElementById("search-input");
    if (searchEl) searchEl.placeholder = t("search_ph");
    const taskInput = document.getElementById("task-input");
    if (taskInput) taskInput.placeholder = t("task_ph");
  },

  render() {
    const p = AuthModule.profile;
    if (!p) return;

    this.applyTranslations();
    document.getElementById("user-name").textContent = `${p.first_name} ${p.last_name || ""}`.trim();
    document.getElementById("greeting-text").textContent = `${t("greeting")}, ${p.first_name}!`;

    // Admin Panel tugmasini faqat egasiga ko‘rsatish (kompyuter + telefon/APK)
    const adminBtn = document.getElementById("admin-nav-btn");
    const adminMobileBtn = document.getElementById("admin-mobile-btn");
    const isAdmin = AuthModule.user && AuthModule.user.email === ADMIN_EMAIL;
    if (adminBtn) adminBtn.classList.toggle("hidden", !isAdmin);
    if (adminMobileBtn) adminMobileBtn.classList.toggle("hidden", !isAdmin);

    const av = document.getElementById("user-avatar");
    if (p.avatar_url && (p.avatar_url.startsWith("data:") || p.avatar_url.startsWith("http"))) {
      av.innerHTML = `<img src="${p.avatar_url}" class="avatar" alt="avatar" />`;
    } else {
      av.textContent = p.avatar_url || (p.first_name[0] || "E").toUpperCase();
    }

    this.renderTasks();
    this.renderRightPanel();
    this.renderHabits();
    this.renderStats();
  },

  renderTasks() {
    const list = TasksModule.getFiltered();
    const done = TasksModule.items.filter((x) => x.done).length;
    const total = TasksModule.items.length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    document.getElementById("progress-pct").textContent = `${pct}%`;
    document.getElementById("progress-fill").style.width = `${pct}%`;
    document.getElementById("progress-count").textContent = `${done}/${total}`;

    document.getElementById("task-list").innerHTML = list.map((item) => {
      const rep = TasksModule.repeatLabel(item.repeat_rule);
      const timeStr = item.remind_at ? `⏰ ${new Date(item.remind_at).toLocaleString()}` : "";
      const safeText = item.text.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
      return `
        <div class="task-item ${item.done ? "done" : ""}">
          <input type="checkbox" ${item.done ? "checked" : ""} onchange="TasksModule.toggle('${item.id}', ${item.done}).then(()=>App.render())" />
          <div style="flex:1">
            <div class="task-title">${item.text}</div>
            <div class="task-meta">
              <span class="badge">#${item.tag || "shaxsiy"}</span>
              <span class="badge">${item.priority}</span>
              ${rep ? `<span class="badge repeat">${rep}</span>` : ""}
              ${timeStr ? `<span class="badge">${timeStr}</span>` : ""}
            </div>
          </div>
          <button onclick="const next=prompt('Vazifani tahrirlash:', '${safeText}'); if(next!==null) TasksModule.update('${item.id}', next).then(()=>App.render())" style="color:var(--accent);font-size:1rem;margin-right:6px" title="Tahrirlash">✏️</button>
          <button onclick="TasksModule.remove('${item.id}').then(()=>App.render())" style="color:var(--rose);font-size:1.1rem" title="O‘chirish">✕</button>
        </div>`;
    }).join("") || `<p style="color:var(--muted);padding:16px 0">—</p>`;

    // Android APK bildirishnomalarini yangilash
    if (window.NotifyModule) NotifyModule.syncTasks(TasksModule.items);
  },

  renderRightPanel() {
    const lang = localStorage.getItem("eslatma_lang") || "uz";
    document.getElementById("holiday-list").innerHTML = CalendarModule.holidays.slice(0, 6).map((h) =>
      `<div style="padding:6px 0;border-bottom:1px solid var(--line);font-size:0.88rem"><strong>${h.md}</strong> — ${h[lang] || h.uz}</div>`
    ).join("");

    document.getElementById("birthday-list").innerHTML = CalendarModule.birthdays.map((b) =>
      `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:0.88rem">
        <span>🎂 ${b.full_name} (${b.birth_date})</span>
        <button onclick="CalendarModule.removeBirthday('${b.id}').then(()=>App.render())" style="color:var(--rose)">✕</button>
      </div>`
    ).join("") || `<p style="color:var(--muted);font-size:0.85rem">—</p>`;
  },

  renderHabits() {
    document.getElementById("habit-list").innerHTML = HabitsModule.items.map((h) =>
      `<div class="task-item">
        <div style="flex:1">
          <div class="task-title">${h.title}</div>
          <div class="task-meta"><span class="badge repeat">🔥 ${h.streak}</span></div>
        </div>
        <button class="pill active" onclick="HabitsModule.completeToday(HabitsModule.items.find(x=>x.id==='${h.id}')).then(()=>App.render())">✓</button>
        <button onclick="HabitsModule.remove('${h.id}').then(()=>App.render())" style="color:var(--rose)">✕</button>
      </div>`
    ).join("") || `<p style="color:var(--muted)">—</p>`;
  },

  renderStats() {
    document.getElementById("stat-total").textContent = TasksModule.items.length;
    document.getElementById("stat-done").textContent = TasksModule.items.filter((x) => x.done).length;
    document.getElementById("stat-habits").textContent = HabitsModule.items.length;
  },

  switchPage(page) {
    this.page = page;
    ["tasks", "calendar", "habits", "stats"].forEach((id) => {
      document.getElementById(`page-${id}`).classList.toggle("hidden", id !== page);
    });
    document.querySelectorAll("[data-page]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.page === page);
    });
  }
};

window.addEventListener("DOMContentLoaded", () => App.start());