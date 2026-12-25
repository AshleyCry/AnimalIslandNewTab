import { create } from "zustand";
import { canUseBrowserDefaultSearch } from "./utils/browserSearch";
import { browserLocale, defaultDateInfo, regions } from "./utils/region";

export type ClockFormat = "auto" | "12h" | "24h";
export type TemperatureUnit = "C" | "F";
export type WeatherLocationMode = "auto" | "manual";
export type BackgroundType = "color" | "image";
export type AppLanguage = "auto" | "zh" | "en" | "ja";

export type BookmarkItem = {
  title: string;
  url: string;
  backgroundColor?: string;
  icon?: string;
};

type ManualWeatherLocation = {
  name: string;
  latitude: number;
  longitude: number;
};

export type SearchEngine =
  | "google"
  | "bing"
  | "duckduckgo"
  | "baidu"
  | "default";

export type NewtabConfig = {
  language: AppLanguage;
  backgroundType: BackgroundType;
  backgroundColor: string;
  backgroundPresetImage: string;
  enableBackgroundDots: boolean;
  enableChristmas: boolean;
  enableClock: boolean;
  region: (typeof regions)[number];
  showSeconds: boolean;
  dateFormat: "auto" | "ymd" | "mdy" | "dmy";
  dateInfo: "lunar" | "week" | "day" | "none";
  clockFormat: ClockFormat;
  enableDate: boolean;
  enableWeather: boolean;
  temperatureUnit: TemperatureUnit | "auto";
  windUnit: "auto" | "km/h" | "mph" | "m/s";
  pressureUnit: "auto" | "hPa" | "inHg";
  weatherLocationMode: WeatherLocationMode;
  manualWeatherLocation: ManualWeatherLocation;
  enableSearch: boolean;
  searchEngine: SearchEngine;
  enableSearchSuggestions: boolean;
  enableDailyQuote: boolean;
  customDailyQuote: boolean;
  customDailyQuoteText: string;
  enableFavoriteManager: boolean;
  enableHistory: boolean;
  showBookmarks: boolean;
  bookmarkItems: BookmarkItem[];
};

type NewtabStore = {
  config: NewtabConfig;
  bigLoading: boolean;
  backgroundCustomImageUpdatedAt: number;
  updateConfig: (config: Partial<NewtabConfig>) => boolean;
  setBigLoading: (bigLoading: boolean) => void;
  touchCustomBackgroundImage: () => void;
};

const CONFIG_STORAGE_KEY = "animal-cross-newtab-config";
const APP_LANGUAGES: AppLanguage[] = ["auto", "zh", "en", "ja"];
const SEARCH_ENGINES: SearchEngine[] = [
  "google",
  "bing",
  "duckduckgo",
  "baidu",
  "default",
];

const DEFAULT_CONFIG: NewtabConfig = {
  language: "auto",
  backgroundType: "color",
  backgroundColor: "#f8efbc",
  backgroundPresetImage: "0.jpg",
  enableBackgroundDots: true,
  enableChristmas: true,
  enableClock: true,
  region: "auto",
  clockFormat: "auto",
  showSeconds: true,
  dateFormat: "auto",
  dateInfo: defaultDateInfo(browserLocale()),
  enableDate: true,
  enableWeather: true,
  temperatureUnit: "auto",
  windUnit: "auto",
  pressureUnit: "auto",
  weatherLocationMode: "auto",
  manualWeatherLocation: {
    name: "Shanghai",
    latitude: 31.2304,
    longitude: 121.4737,
  },
  enableSearch: true,
  searchEngine: canUseBrowserDefaultSearch() ? "default" : "google",
  enableSearchSuggestions: true,
  enableDailyQuote: false,
  customDailyQuote: false,
  customDailyQuoteText: "",
  enableFavoriteManager: false,
  enableHistory: false,
  showBookmarks: true,
  bookmarkItems: [
    {
      title: "Google",
      url: "https://www.google.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "Bing",
      url: "https://www.bing.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "DuckDuckGo",
      url: "https://www.duckduckgo.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "Dogfight360",
      url: "https://www.dogfight360.com/blog/",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "GitHub",
      url: "https://www.github.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "Twitter",
      url: "https://www.twitter.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "Facebook",
      url: "https://www.facebook.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "YouTube",
      url: "https://www.youtube.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "Instagram",
      url: "https://www.instagram.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "LinkedIn",
      url: "https://www.linkedin.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "Pinterest",
      url: "https://www.pinterest.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "Reddit",
      url: "https://www.reddit.com",
      backgroundColor: "#fdf8e4",
    },
    {
      title: "Stack Overflow",
      url: "https://www.stackoverflow.com",
      backgroundColor: "#fdf8e4",
    },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeSearchEngine(value: unknown): SearchEngine {
  if (!SEARCH_ENGINES.includes(value as SearchEngine)) {
    return DEFAULT_CONFIG.searchEngine;
  }

  if (value === "default" && !canUseBrowserDefaultSearch()) {
    return "google";
  }

  return value as SearchEngine;
}

function normalizeLanguage(value: unknown): AppLanguage {
  return APP_LANGUAGES.includes(value as AppLanguage)
    ? (value as AppLanguage)
    : DEFAULT_CONFIG.language;
}

// Older saves used the UI language for dates and fixed metric units.
export function migrateConfig(
  config: Partial<NewtabConfig>,
): Partial<NewtabConfig> {
  if ("region" in config) return config;
  const language =
    config.language === "auto"
      ? navigator.language.split("-")[0]
      : config.language;
  return {
    region: language === "zh" ? "zh-CN" : language === "ja" ? "ja-JP" : "en-US",
    clockFormat: "12h",
    dateInfo: "lunar",
    showSeconds: true,
    dateFormat: "auto",
    temperatureUnit: "C",
    windUnit: "km/h",
    pressureUnit: "hPa",
    ...config,
  };
}

function validOption<T extends string>(
  value: T | undefined,
  options: readonly T[],
  fallback: T,
): T {
  return value && options.includes(value) ? value : fallback;
}

// Drop the retired snowfall preference from older saves and imports.
function mergeConfig({
  enableSnowfall: _legacySnowfall,
  ...config
}: Partial<NewtabConfig> & { enableSnowfall?: unknown }): NewtabConfig {
  return {
    ...DEFAULT_CONFIG,
    ...config,
    region: validOption(config.region, regions, "auto"),
    clockFormat: validOption(
      config.clockFormat,
      ["auto", "12h", "24h"],
      "auto",
    ),
    showSeconds: config.showSeconds !== false,
    enableChristmas: config.enableChristmas !== false,
    dateFormat: validOption(
      config.dateFormat,
      ["auto", "ymd", "mdy", "dmy"],
      "auto",
    ),
    dateInfo: validOption(
      config.dateInfo,
      ["lunar", "week", "day", "none"],
      DEFAULT_CONFIG.dateInfo,
    ),
    temperatureUnit: validOption(
      config.temperatureUnit,
      ["auto", "C", "F"],
      "auto",
    ),
    windUnit: validOption(
      config.windUnit,
      ["auto", "km/h", "mph", "m/s"],
      "auto",
    ),
    pressureUnit: validOption(
      config.pressureUnit,
      ["auto", "inHg", "hPa"],
      "auto",
    ),
    language: normalizeLanguage(config.language),
    searchEngine: normalizeSearchEngine(config.searchEngine),
    manualWeatherLocation: {
      ...DEFAULT_CONFIG.manualWeatherLocation,
      ...(isRecord(config.manualWeatherLocation)
        ? config.manualWeatherLocation
        : {}),
    },
  };
}

function loadConfigFromLocalStorage() {
  try {
    const storedConfig = localStorage.getItem(CONFIG_STORAGE_KEY);

    if (!storedConfig) {
      return DEFAULT_CONFIG;
    }

    const parsedConfig = JSON.parse(storedConfig);

    if (!isRecord(parsedConfig)) {
      return DEFAULT_CONFIG;
    }

    return mergeConfig(migrateConfig(parsedConfig));
  } catch {
    return DEFAULT_CONFIG;
  }
}

function saveConfigToLocalStorage(config: NewtabConfig) {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

export const useNewtabStore = create<NewtabStore>((set, get) => ({
  config: loadConfigFromLocalStorage(),
  bigLoading: false, // 控制全局loading画面
  backgroundCustomImageUpdatedAt: 0,
  updateConfig: (changes) => {
    const config = mergeConfig({ ...get().config, ...changes });
    const saved = saveConfigToLocalStorage(config);
    // Let an editor report a rejected write instead of pretending an upload persisted.
    if (saved || !changes.bookmarkItems) set({ config });
    return saved;
  },
  setBigLoading: (bigLoading) => set({ bigLoading }),
  touchCustomBackgroundImage: () =>
    set({ backgroundCustomImageUpdatedAt: Date.now() }),
}));
