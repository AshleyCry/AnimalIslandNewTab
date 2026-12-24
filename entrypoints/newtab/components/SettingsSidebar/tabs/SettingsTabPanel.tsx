import { Button } from "animal-island-ui";
import { useState, useRef } from "react";
import {
  ChevronRight,
  Earth,
  Palette,
  Clock3,
  CloudSun,
  Bookmark,
} from "lucide-react";
import { getLanguageName, useI18n } from "../../../i18n";
import { BackButton } from "./SettingsControls";
import { useNewtabStore } from "../../../store";
import { resolveRegion } from "../../../utils/region";
import AppearanceSettingsPanel from "./AppearanceSettingsPanel";
import { backgroundColorPresets } from "./BackgroundColorPalette";
import GeneralSettingsPanel from "./GeneralSettingsPanel";
import DateTimeSettingsPanel, { dateInfoLabels } from "./DateTimeSettingsPanel";
import WeatherSettingsPanel from "./WeatherSettingsPanel";
import BookmarkSettingsPanel from "./BookmarkSettingsPanel";

const categories = {
  general: {
    title: "settingsGeneral",
    Icon: Earth,
    style: "bg-[#d8f0e5] text-[#359373]",
  },
  appearance: {
    title: "settingsAppearance",
    Icon: Palette,
    style: "bg-[#f9dfdf] text-[#cd727c]",
  },
  date: {
    title: "settingsDateTime",
    Icon: Clock3,
    style: "bg-[#ffedbb] text-[#b88025]",
  },
  weather: {
    title: "settingsWeather",
    Icon: CloudSun,
    style: "bg-[#dceff3] text-[#418bac]",
  },
  shortcuts: {
    title: "settingsShortcuts",
    Icon: Bookmark,
    style: "bg-[#e8e0f0] text-[#9875b0]",
  },
} as const;
type Page = keyof typeof categories;

export default function SettingsTabPanel() {
  const { language, t } = useI18n();
  const config = useNewtabStore((state) => state.config);
  const [page, setPage] = useState<Page | null>(null);
  const region = resolveRegion(config);
  const color = backgroundColorPresets.find(
    (preset) => preset.value === config.backgroundColor,
  );
  const summaries: Record<Page, string> = {
    general: getLanguageName(language) + " · " + region.locale,
    appearance:
      config.backgroundType === "image"
        ? t("settingsBackgroundTypeImage")
        : t("settingsBackgroundTypeColor") +
          " · " +
          t(color?.labelKey ?? "settingsCustom"),
    date: [
      t(region.hour12 ? "settingsClock12h" : "settingsClock24h"),
      config.enableDate &&
        config.dateInfo !== "none" &&
        t(dateInfoLabels[config.dateInfo]),
    ]
      .filter(Boolean)
      .join(" · "),
    weather: config.enableWeather
      ? [
          config.weatherLocationMode === "auto"
            ? t("settingsWeatherLocationAuto")
            : config.manualWeatherLocation.name,
          "°" + region.temperatureUnit,
          region.windUnit,
        ].join(" · ")
      : t("settingsOff"),
    shortcuts: t("settingsBookmarksCount", {
      count: config.bookmarkItems.length,
    }),
  };
  const container = useRef<HTMLDivElement>(null);
  function navigate(target: Page | null) {
    container.current?.closest('[role="tabpanel"]')?.scrollTo(0, 0);
    setPage(target);
  }
  if (page === "shortcuts")
    return (
      <div ref={container}>
        <BookmarkSettingsPanel onBack={() => navigate(null)} />
      </div>
    );
  if (page) {
    return (
      <div ref={container}>
        <div className="mb-2 flex shrink-0 items-center gap-3 py-2">
          <BackButton onBack={() => navigate(null)} />
          <h3 className="text-lg font-black text-[#725d42]">
            {t(categories[page].title)}
          </h3>
        </div>
        <div className="settings-scroll-area -mx-4 px-4 pt-2 pb-1">
          {page === "general" && <GeneralSettingsPanel />}
          {page === "appearance" && <AppearanceSettingsPanel />}
          {page === "date" && <DateTimeSettingsPanel />}
          {page === "weather" && <WeatherSettingsPanel />}
        </div>
      </div>
    );
  }
  return (
    <div ref={container} className="space-y-3.5 pb-1 [@media(max-height:800px)]:-my-2">
      {(Object.keys(categories) as Page[]).map((key) => {
        const { title, Icon, style } = categories[key];
        return (
          <Button
            key={key}
            block
            onClick={() => navigate(key)}
            className="group h-auto! rounded-[22px]! border-[#eee2c9]! bg-[#fffaf0]! px-3! py-2.5! text-left shadow-[0_3px_0_#e7d9bc]! hover:border-[#75c9ab]! [&>span]:flex [&>span]:w-full [&>span]:min-w-0 [&>span]:items-center [&>span]:gap-3"
          >
            <span
              className={
                "grid size-11 shrink-0 place-items-center rounded-full " + style
              }
            >
              <Icon size={24} strokeWidth={2.5} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-black text-[#725d42]">
                {t(title)}
              </span>
              <span className="block truncate text-xs font-bold text-[#8a7966]">
                {summaries[key]}
              </span>
            </span>
            <ChevronRight
              className="size-5 shrink-0 text-[#b99f7b] group-hover:text-[#39866d]"
              strokeWidth={3}
            />
          </Button>
        );
      })}
    </div>
  );
}
