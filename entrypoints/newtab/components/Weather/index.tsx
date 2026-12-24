import { resolveRegion } from "../../utils/region";
import { useState } from "react";
import { Droplet } from "lucide-react";
import { useOpenWeather } from "../../hooks/useOpenWeather";
import { useNewtabStore } from "../../store";
import { formatTemperature } from "../../utils/temperature";
import { useI18n } from "../../i18n";
import CardWithTitle from "../CardWithTitle";
import WeatherDetailSidebar from "./WeatherDetailSidebar";
import { getWeatherIcon, getWeatherIconColor } from "./weatherIcons";

function getHumidityDescription(
  value: number,
  t: ReturnType<typeof useI18n>["t"],
) {
  if (value < 40) {
    return t("weatherDry");
  }

  if (value > 70) {
    return t("weatherHumid");
  }

  return t("weatherComfortable");
}

function Weather() {
  const { t, language } = useI18n();
  const config = useNewtabStore((state) => state.config);
  const region = resolveRegion(config);
  const unit = region.temperatureUnit;
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const { data, error, isLoading } = useOpenWeather();
  const condition = isLoading
    ? t("weatherLocatingDots")
    : (data?.condition ?? t("weatherUnknown"));
  const currentTemperature = data?.currentTemperature;
  const lowTemperature = data?.lowTemperature;
  const highTemperature = data?.highTemperature;
  const humidity = data?.humidity;
  const humidityText =
    humidity === undefined
      ? isLoading
        ? t("weatherLocating")
        : t("airQualityUnknown")
      : getHumidityDescription(humidity, t);
  const location = error ?? data?.location ?? "";
  const title = language === "en" ? "Weather" : t("weatherTitle", { location });
  const WeatherIcon = getWeatherIcon(data?.weatherType);
  const weatherIconColor = getWeatherIconColor(data?.weatherType);

  return (
    <>
      <button
        type="button"
        className="block rotate-0 cursor-pointer border-0 bg-transparent p-0 text-left transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#59C19D]"
        aria-label={t("weatherOpenDetails")}
        onClick={() => setIsDetailOpen(true)}
      >
        <CardWithTitle pattern="sea" title={title}>
          <div className="paper-note__main flex-col">
            <div className="flex items-center justify-center gap-3">
              <WeatherIcon
                className={`size-14 shrink-0 ${weatherIconColor}`}
                fill={data?.weatherType === "Clear" ? "#ffdf77" : "none"}
                strokeWidth={2.4}
              />
              <div className="text-5xl font-black leading-none text-[#5f432d]">
                {formatTemperature(currentTemperature, unit, false)}
                <span className="align-top text-2xl font-bold">°{unit}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-2 text-sm font-bold">
              <span className="text-[var(--ink)]">{condition}</span>
              <span>
                {formatTemperature(lowTemperature, unit)} –{" "}
                {formatTemperature(highTemperature, unit)}
              </span>
            </div>
          </div>
          <div className="paper-note__footer">
            <span className="flex items-center gap-1.5">
              <Droplet className="h-4 w-4 text-[#42a5f5]" fill="currentColor" />
              {t("weatherHumidity", { value: humidity ?? "--" })}
            </span>
            <span className="text-[#8a8578]">{humidityText}</span>
          </div>
        </CardWithTitle>
      </button>
      <WeatherDetailSidebar
        open={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        data={data}
        isLoading={isLoading}
        error={error}
      />
    </>
  );
}

export default Weather;
