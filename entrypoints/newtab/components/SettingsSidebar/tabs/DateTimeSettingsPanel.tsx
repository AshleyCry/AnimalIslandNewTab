import { useI18n, type TranslationKey } from "../../../i18n";
import { useNewtabStore } from "../../../store";
import { resolveRegion, formatDate } from "../../../utils/region";
import { CalendarContent } from "../../Calendar";
import { Choice, Section, Toggle } from "./SettingsControls";

export const dateInfoLabels = {
  lunar: "lunarPrefix",
  week: "settingsWeek",
  day: "settingsDay",
  none: "settingsNone",
} as const satisfies Record<string, TranslationKey>;

export default function DateTimeSettingsPanel() {
  const { t } = useI18n();
  const config = useNewtabStore((state) => state.config);
  const { locale, hour12 } = resolveRegion({ ...config, clockFormat: "auto" });
  const clockLabels = {
    auto: t("settingsRegional") + " · " + (hour12 ? "12h" : "24h"),
    "12h": t("settingsClock12h"),
    "24h": t("settingsClock24h"),
  };
  return (
    <div className="space-y-6">
      <Section title={t("settingsClock")}>
        <Choice
          field="clockFormat"
          label={t("settingsClockFormat")}
          options={["auto", "12h", "24h"]}
          describe={(key) => clockLabels[key]}
        />
        <Toggle field="showSeconds" label={t("settingsSeconds")} />
      </Section>
      <Section title={t("settingsDate")}>
        <Toggle field="enableDate" label={t("settingsShowDate")} />
        <Choice
          field="dateFormat"
          label={t("settingsDateFormat")}
          options={["auto", "ymd", "mdy", "dmy"]}
          describe={(key) =>
            key === "auto"
              ? t("settingsRegional")
              : formatDate(new Date(2026, 11, 24), locale, key)
          }
        />
        {config.enableDate && (
          <>
            <Choice
              field="dateInfo"
              label={t("settingsDateInfo")}
              options={["lunar", "week", "day", "none"]}
              describe={(key) => t(dateInfoLabels[key])}
            />
            <div className="flex flex-col items-center gap-1.5 rounded-3xl border-2 border-dashed border-[#e4d4ae] bg-[#fffaf0] p-3 text-[#725d42]">
              <CalendarContent preview />
            </div>
          </>
        )}
      </Section>
    </div>
  );
}
