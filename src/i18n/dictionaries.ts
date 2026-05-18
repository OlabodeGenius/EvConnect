export type Locale = "en" | "ru";

export const dictionaries: Record<Locale, Record<string, unknown>> = {
  en: {
    nav: {
      explore: "Explore",
      reserved: "Reserved",
      vehicle: "Vehicle",
      profile: "Profile",
      tools: "Tools",
      planner: "Route planner",
      fleet: "Fleet",
      assistant: "AI assistant",
      login: "Sign in"
    },
    header: {
      subtitle: "EV Mobility Dashboard",
      liveRefresh: "Live refresh (45s)",
      ocmMix: "Blend OpenChargeMap"
    },
    tools: {
      title: "Tools & Phase 3",
      subtitle: "Long-distance planning, fleet view, and natural-language reservation help.",
      plannerDesc: "Almaty → Astana corridor with OSRM driving route and charging hints.",
      fleetDesc: "Utilization, CO₂ avoided, and depot readiness (sample fleet metrics).",
      assistantDesc: "Parse simple intents like “reserve tomorrow at 6pm” (demo rules)."
    }
  },
  ru: {
    nav: {
      explore: "Карта",
      reserved: "Бронь",
      vehicle: "Авто",
      profile: "Профиль",
      tools: "Инструменты",
      planner: "Маршрут",
      fleet: "Флот",
      assistant: "Ассистент",
      login: "Вход"
    },
    header: {
      subtitle: "Панель EV",
      liveRefresh: "Обновление (45 с)",
      ocmMix: "С OpenChargeMap"
    },
    tools: {
      title: "Инструменты (фаза 3)",
      subtitle: "Планирование дальних поездок, флот и помощник по бронированию.",
      plannerDesc: "Коридор Алматы — Астана с маршрутом OSRM и подсказками по зарядке.",
      fleetDesc: "Загрузка, CO₂ и готовность депо (демо-метрики).",
      assistantDesc: "Разбор фраз вроде «забронируй завтра в 18:00» (демо-правила)."
    }
  }
};
