import { Sprout } from "lucide-react";
import { useEffect, useState } from "react";
import { dateNumber, formatDate, resolveRegion } from "../../utils/region";
import { useNewtabStore } from "../../store";
import CardWithTitle from "../CardWithTitle";
import { useI18n, type Language } from "../../i18n";

const dateLocales = {
  zh: "zh-CN",
  en: "en-US",
  ja: "ja-JP",
} as const;

const lunarDays = [
  "",
  "初一",
  "初二",
  "初三",
  "初四",
  "初五",
  "初六",
  "初七",
  "初八",
  "初九",
  "初十",
  "十一",
  "十二",
  "十三",
  "十四",
  "十五",
  "十六",
  "十七",
  "十八",
  "十九",
  "二十",
  "廿一",
  "廿二",
  "廿三",
  "廿四",
  "廿五",
  "廿六",
  "廿七",
  "廿八",
  "廿九",
  "三十",
] as const;

function formatLunarDate(
  date: Date,
  locale: string,
  language: Language,
  prefix: string,
) {
  const lunarFormatter = new Intl.DateTimeFormat(`${locale}-u-ca-chinese`, {
    month: "long",
    day: "numeric",
  });

  if (language === "zh" || language === "ja") {
    const parts = lunarFormatter.formatToParts(date);
    const month = parts.find((part) => part.type === "month")?.value ?? "";
    const day = Number(parts.find((part) => part.type === "day")?.value);

    return `${prefix} ${month}${lunarDays[day] ?? ""}`;
  }

  return `${prefix} ${lunarFormatter.format(date)}`;
}

export function CalendarContent({ preview = false }: { preview?: boolean }) {
  const { language, t } = useI18n();
  const config = useNewtabStore((state) => state.config);
  const [now, setNow] = useState(() => new Date());
  const { locale } = resolveRegion(config);
  const { dateInfo, dateFormat } = config;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const weekday = new Intl.DateTimeFormat(dateLocales[language], {
    weekday: "long",
  }).format(now);
  const info =
    dateInfo === "none"
      ? null
      : dateInfo === "lunar"
        ? formatLunarDate(
            now,
            dateLocales[language],
            language,
            t("lunarPrefix"),
          )
        : t(dateInfo === "week" ? "dateWeek" : "dateDay", {
            number: dateNumber(now, dateInfo),
          });

  const date = formatDate(now, locale, dateFormat);
  if (preview) {
    return (
      <>
        <div className="text-sm font-bold">{date}</div>
        <div className="text-xl font-black tracking-widest text-[#3f8f46]">
          {weekday}
        </div>
        {info && (
          <div className="rounded-full bg-[#eadfcb] px-4 py-1.5 text-sm font-bold">
            {info}
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <div className="paper-note__main flex-col">
        <div className="text-lg font-bold leading-tight">{date}</div>
        <div
          className={`paper-note__weekday ${language === "en" ? "text-3xl" : "text-5xl"}`}
        >
          {weekday}
        </div>
      </div>
      {info && (
        <div className="paper-note__footer">
          <Sprout
            size={18}
            strokeWidth={2.6}
            className="shrink-0 text-[#62a975]"
            aria-hidden="true"
          />
          {info}
        </div>
      )}
    </>
  );
}

function Calendar() {
  const { t } = useI18n();
  return (
    <CardWithTitle pattern="meadow" title={t("calendarTitle")}>
      <CalendarContent />
    </CardWithTitle>
  );
}

export default Calendar;
