"use client";

import { Filters } from "@/types/domain";
import { useI18n } from "@/i18n/i18n-context";

type Props = {
  filters: Filters;
  stationSource?: "default" | "mixed" | "ocm";
  liveRefresh?: boolean;
  onChange: (value: Filters) => void;
  onStationSourceChange?: (source: "default" | "mixed" | "ocm") => void;
  onLiveRefreshChange?: (enabled: boolean) => void;
};

export function StationFilters({
  filters,
  stationSource = "default",
  liveRefresh = true,
  onChange,
  onStationSourceChange,
  onLiveRefreshChange
}: Props) {
  const { t } = useI18n();
  const pillClass = "rounded-full border border-emerald-400/20 bg-emerald-950/30 px-4 py-2 text-xs text-emerald-100 outline-none transition focus:border-emerald-300/50";

  return (
    <div className="glass-card grid gap-3 rounded-3xl p-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      <select className={pillClass} onChange={(e) => onChange({ ...filters, connectorType: e.target.value || undefined })}>
        <option value="">All Connectors</option>
        <option value="CCS">CCS</option>
        <option value="CHADEMO">CHAdeMO</option>
        <option value="TYPE2">Type 2</option>
        <option value="TESLA_NACS">Tesla NACS</option>
      </select>
      <select className={pillClass} onChange={(e) => onChange({ ...filters, speed: e.target.value || undefined })}>
        <option value="">All Speeds</option>
        <option value="LEVEL2">Level 2</option>
        <option value="DC_FAST">DC Fast</option>
        <option value="ULTRA_FAST">Ultra Fast</option>
      </select>
      <input
        className={pillClass}
        placeholder="Operator"
        value={filters.operator ?? ""}
        onChange={(e) => onChange({ ...filters, operator: e.target.value || undefined })}
      />
      <select className={pillClass} value={filters.radiusKm} onChange={(e) => onChange({ ...filters, radiusKm: Number(e.target.value) })}>
        {[5, 10, 25, 50].map((radius) => (
          <option key={radius} value={radius}>
            {radius} km
          </option>
        ))}
      </select>
      <label className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-950/30 px-4 py-2 text-xs text-emerald-100">
        <input type="checkbox" checked={Boolean(filters.availableOnly)} onChange={(e) => onChange({ ...filters, availableOnly: e.target.checked })} />
        Available only
      </label>
      <select
        className={pillClass}
        value={stationSource}
        onChange={(e) => onStationSourceChange?.(e.target.value as "default" | "mixed" | "ocm")}
      >
        <option value="default">Local DB / demo</option>
        <option value="mixed">{t("header.ocmMix")}</option>
        <option value="ocm">OpenChargeMap only</option>
      </select>
      <label className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-950/30 px-4 py-2 text-xs text-emerald-100 md:col-span-2">
        <input type="checkbox" checked={liveRefresh} onChange={(e) => onLiveRefreshChange?.(e.target.checked)} />
        {t("header.liveRefresh")}
      </label>
    </div>
  );
}
