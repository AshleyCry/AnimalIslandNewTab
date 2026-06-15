import { useEffect, useMemo, useState } from "react";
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

function Calendar() {
  const { language, t } = useI18n();
  const [now, setNow] = useState(() => new Date());
  const locale = dateLocales[language];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 60 * 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const calendar = useMemo(() => {
    const weekdayFormatter = new Intl.DateTimeFormat(locale, {
      weekday: "long",
    });
    const dateFormatter = new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return {
      date: dateFormatter.format(now),
      weekday: weekdayFormatter.format(now),
      lunarDate: formatLunarDate(now, locale, language, t("lunarPrefix")),
    };
  }, [language, locale, now, t]);

  return (
    <CardWithTitle
      className="flex h-56 w-60 flex-col items-center justify-center gap-3 p-5 text-[#725d42] shadow-[0_8px_18px_rgba(114,93,66,0.22)]"
      title={t("calendarTitle")}
    >
      <div className="text-xl font-bold">{calendar.date}</div>
      <div
        className={[
          "font-black tracking-widest text-[#3f8f46]",
          language === "en" ? "text-3xl" : "text-5xl",
        ].join(" ")}
      >
        {calendar.weekday}
        {/* Wednesday */}
      </div>
      <div className="flex w-fit items-center gap-3 rounded-full bg-[#eadfcb] px-4 py-2 text-base font-semibold">
        {calendar.lunarDate}
      </div>
    </CardWithTitle>
  );
}

export default Calendar;
