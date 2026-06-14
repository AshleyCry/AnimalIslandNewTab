import { useState } from "react";
import { Droplet } from "lucide-react";
import { useOpenWeather } from "../../hooks/useOpenWeather";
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
        <CardWithTitle
          className="flex h-56 w-60 flex-col items-center justify-center gap-3 p-5 text-[#5f432d] shadow-[0_8px_18px_rgba(114,93,66,0.22)]"
          title={title}
        >
          <div className="grid grid-cols-[64px_1fr] items-center gap-3">
            <div className="flex justify-center">
              <WeatherIcon
                className={`h-16 w-16 ${weatherIconColor}`}
                strokeWidth={2.4}
              />
            </div>

            <div className="flex flex-col items-center gap-1 text-center">
              <div className="text-lg font-semibold">{condition}</div>
              <div className="text-5xl font-black leading-none">
                {currentTemperature ?? "--"}
                <span className="align-top text-3xl font-bold">℃</span>
              </div>
              <div className="text-base font-semibold">
                {lowTemperature ?? "--"}℃ ~ {highTemperature ?? "--"}℃
              </div>
            </div>
          </div>

          <div className="mx-auto flex w-fit items-center gap-2 rounded-full bg-[#eadfcb] px-3 py-1.5 text-base font-bold">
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
