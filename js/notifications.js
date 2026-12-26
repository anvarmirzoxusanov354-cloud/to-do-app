window.NotifyModule = {
  isNative() {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  },

  async init() {
    if (!this.isNative()) return;
    const { LocalNotifications } = window.Capacitor.Plugins;
    if (!LocalNotifications) return;

    try {
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display !== "granted") {
        console.log("Bildirishnoma ruxsati berilmadi");
      }
    } catch (e) {
      console.error("Notify init error:", e);
    }
  },

  async syncTasks(tasks) {
    if (!this.isNative()) return;
    const { LocalNotifications } = window.Capacitor.Plugins;
    if (!LocalNotifications) return;

    try {
      // Avvalgi rejalashtirilgan bildirishnomalarni tozalash
      const pending = await LocalNotifications.getPending();
      if (pending.notifications && pending.notifications.length) {
        await LocalNotifications.cancel({ notifications: pending.notifications });
      }

      const now = Date.now();
      const notifications = (tasks || [])
        .filter((t) => !t.done && t.remind_at && new Date(t.remind_at).getTime() > now)
        .map((t, index) => ({
          id: index + 1,
          title: "Eslatma",
          body: t.text,
          schedule: { at: new Date(t.remind_at) },
          sound: null,
          smallIcon: "ic_stat_icon_config_sample"
        }));

      if (notifications.length) {
        await LocalNotifications.schedule({ notifications });
      }
    } catch (e) {
      console.error("Notify sync error:", e);
    }
  }
};