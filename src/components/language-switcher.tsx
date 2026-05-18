import { useI18n } from "@/i18n/i18n-context";
import type { Locale } from "@/i18n/dictionaries";

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();

  return (
    <select
      aria-label="Language"
      className="rounded-full border border-emerald-400/20 bg-emerald-950/40 px-2 py-1.5 text-xs text-emerald-100 outline-none"
      value={locale}
      onChange={(e) => setLocale(e.target.value as Locale)}
    >
      <option value="en">EN</option>
      <option value="ru">RU</option>
    </select>
  );
}
