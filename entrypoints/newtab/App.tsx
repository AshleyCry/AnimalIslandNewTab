import { useEffect, useState } from "react";
import { Button, Cursor } from "animal-island-ui";
import "animal-island-ui/dist/index.css";
import "./App.css";
import { useNewtabStore } from "./store";
import {
  ChristmasDecoration,
  ChristmasProvider,
  ChristmasSwitch,
} from "./components/Christmas";
import Calendar from "./components/Calendar";
import Clock from "./components/Clock";
import Weather from "./components/Weather";
import LeafIcon from "../../assets/Animal_Crossing_Leaf.svg?react";
import GithubIcon from "../../assets/github.svg?react";
import { SearchBar } from "./components/SearchBar";
import { Bookmarks } from "./components/BookMark";
import SettingsSidebar from "./components/SettingsSidebar";
import { Settings, Store } from "lucide-react";
import { getBackgroundPresetSrc } from "./backgroundPresets";
import {
  CUSTOM_BACKGROUND_IMAGE_ID,
  getCustomBackgroundImage,
} from "./customBackgroundImage";
import { useI18n } from "./i18n";

const GITHUB_REPOSITORY_URL = "https://github.com/AshleyCry/AnimalIslandNewTab";
const CHROME_WEB_STORE_URL =
  "https://chromewebstore.google.com/detail/animal-island-new-tab/fbjccmnikphgnefincllnfhkjkcndjia";
const IS_GITHUB_PAGES_BUILD = import.meta.env.MODE === "github-pages";
const LIGHT_BACKGROUND_DOT_COLOR = "rgba(114, 93, 66, 0.22)";
const DARK_BACKGROUND_DOT_COLOR = "rgba(255, 249, 218, 0.28)";

function getHexChannel(hex: string, start: number, length: number) {
  const value = hex.slice(start, start + length);
  const normalizedValue = length === 1 ? value + value : value;

  return Number.parseInt(normalizedValue, 16);
}

function getBackgroundLuminance(color: string) {
  const hex = color.trim();
  const hexColor = hex.startsWith("#") ? hex.slice(1) : hex;

  if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(hexColor)) {
    return 1;
  }

  const channelLength = hexColor.length === 3 ? 1 : 2;
  const red = getHexChannel(hexColor, 0, channelLength);
  const green = getHexChannel(hexColor, channelLength, channelLength);
  const blue = getHexChannel(hexColor, channelLength * 2, channelLength);

  return (red * 299 + green * 587 + blue * 114) / 255000;
}

function App() {
  const { t } = useI18n();
  const config = useNewtabStore((state) => state.config);
  const backgroundCustomImageUpdatedAt = useNewtabStore(
    (state) => state.backgroundCustomImageUpdatedAt,
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [customBackgroundImageSrc, setCustomBackgroundImageSrc] = useState("");
  const isCustomBackgroundImage =
    config.backgroundPresetImage === CUSTOM_BACKGROUND_IMAGE_ID;
  const backgroundImageSrc = isCustomBackgroundImage
    ? customBackgroundImageSrc
    : getBackgroundPresetSrc(config.backgroundPresetImage);
  const isImageBackground =
    config.backgroundType === "image" && Boolean(backgroundImageSrc);
  const lightBackground = getBackgroundLuminance(config.backgroundColor) >= 0.55;
  const backgroundDotColor = lightBackground
    ? LIGHT_BACKGROUND_DOT_COLOR
    : DARK_BACKGROUND_DOT_COLOR;

  useEffect(() => {
    if (
      config.backgroundType !== "image" ||
      config.backgroundPresetImage !== CUSTOM_BACKGROUND_IMAGE_ID
    ) {
      setCustomBackgroundImageSrc("");
      return;
    }

    let objectUrl = "";
    let isCancelled = false;

    getCustomBackgroundImage().then((blob) => {
      if (isCancelled || !blob) {
        return;
      }

      objectUrl = URL.createObjectURL(blob);
      setCustomBackgroundImageSrc(objectUrl);
    });

    return () => {
      isCancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [
    backgroundCustomImageUpdatedAt,
    config.backgroundPresetImage,
    config.backgroundType,
  ]);

  return (
    <ChristmasProvider onPreview={() => setIsSettingsOpen(false)}>
      <Cursor
        className="newtab-page relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden overflow-y-auto p-5"
        style={{
          backgroundColor: isImageBackground
            ? undefined
            : config.backgroundColor,
          backgroundImage: isImageBackground
            ? `url(${backgroundImageSrc})`
            : undefined,
          backgroundPosition: isImageBackground ? "center" : undefined,
          backgroundSize: isImageBackground ? "cover" : undefined,
        }}
      >
        {IS_GITHUB_PAGES_BUILD ? (
          <div className="fixed top-4 right-4 z-40 sm:top-8 sm:right-8">
            <Button
              type="primary"
              size="large"
              className="px-4! text-sm sm:text-base"
              icon={<Store className="h-5 w-5 shrink-0" />}
              onClick={() =>
                window.open(
                  CHROME_WEB_STORE_URL,
                  "_blank",
                  "noopener,noreferrer",
                )
              }
            >
              {t("appInstallCta")}
            </Button>
          </div>
        ) : null}
        {config.backgroundType === "color" && config.enableBackgroundDots ? (
          <div
            className="pointer-events-none absolute inset-0 z-0 opacity-55"
            style={{
              backgroundImage: `radial-gradient(circle, ${backgroundDotColor} 2px, transparent 2.5px)`,
              backgroundSize: "44px 44px",
            }}
          />
        ) : null}
        <ChristmasDecoration part="snow" />
        <div className="nook-badge">
          <LeafIcon aria-hidden="true" />
          Nook Inc.
          <ChristmasDecoration part="hat" />
        </div>
        <main
          className={`relative z-10 flex w-full max-w-5xl flex-col items-center gap-7 sm:gap-10 lg:gap-12 ${config.enableDate || config.enableWeather ? "lg:mt-8 lg:mb-3" : ""}`}
        >
          <section className="relative flex w-full justify-center">
            {config.enableDate ? (
              <div className="absolute -left-3 top-1/2 z-10 hidden -translate-y-1/2 -rotate-7 scale-[0.82] lg:block min-[67.5rem]:-left-6 min-[67.5rem]:scale-90 min-[72rem]:-left-10 min-[72rem]:scale-100">
                <Calendar />
              </div>
            ) : null}
            <div className="relative z-20">
              <Clock />
              <ChristmasDecoration part="holly" />
            </div>
            {config.enableWeather ? (
              <div className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 rotate-3 scale-[0.82] lg:block min-[67.5rem]:-right-6 min-[67.5rem]:scale-90 min-[72rem]:-right-10 min-[72rem]:scale-100">
                <Weather />
              </div>
            ) : null}
          </section>
          <SearchBar />
          <Bookmarks />
        </main>
        <SettingsSidebar
          open={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
      </Cursor>
      <Cursor className="newtab-actions pointer-events-none fixed bottom-4 z-40 w-screen sm:bottom-8 [&_button]:pointer-events-auto">
        <div className="flex justify-between px-4 sm:px-8">
          <div className="flex gap-4">
            <Button
              type="primary"
              size="large"
              icon={<GithubIcon className="h-5 w-5" />}
              onClick={() => window.open(GITHUB_REPOSITORY_URL, "_blank")}
            />
          </div>
          <div className="flex items-center gap-4">
            <ChristmasDecoration part="gift" />
            <ChristmasSwitch />
            <Button
              type="primary"
              size="large"
              icon={<Settings className="h-5 w-5" />}
              onClick={() => setIsSettingsOpen(true)}
            />
          </div>
        </div>
      </Cursor>
    </ChristmasProvider>
  );
}

export default App;
