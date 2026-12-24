import { useState } from "react";
import { Button } from "animal-island-ui";
import { useI18n } from "../../../i18n";
import { useNewtabStore } from "../../../store";
import { resolveRegion } from "../../../utils/region";
import WeatherLocationModal from "./WeatherLocationModal";
import { Choice, Section, Toggle } from "./SettingsControls";

export default function WeatherSettingsPanel() {
  const { t } = useI18n();
  const config = useNewtabStore((state) => state.config);
  const [open, setOpen] = useState(false);
  const region = resolveRegion({
    ...config,
    temperatureUnit: "auto",
    pressureUnit: "auto",
    windUnit: "auto",
  });
  const regional = (unit: string) => t("settingsRegional") + " · " + unit;
  const temperatures = {
    auto: regional("°" + region.temperatureUnit),
    C: t("settingsCelsius"),
    F: t("settingsFahrenheit"),
  };
  return (
    <div className="space-y-6">
      <Toggle field="enableWeather" label={t("settingsShowWeather")} />
      {config.enableWeather && (
        <>
          <Section title={t("settingsLocation")}>
            <Choice
              field="weatherLocationMode"
              label={t("settingsWeatherLocationMode")}
              options={["auto", "manual"]}
              describe={(key) =>
                t(
                  key === "auto"
                    ? "settingsWeatherLocationAuto"
                    : "settingsWeatherLocationManual",
                )
              }
            />
            {config.weatherLocationMode === "manual" && (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate">
                  {config.manualWeatherLocation.name}
                </span>
                <Button
                  type="primary"
                  size="small"
                  onClick={() => setOpen(true)}
                >
                  {t("settingsOpen")}
                </Button>
              </div>
            )}
          </Section>
          <Section title={t("settingsUnits")}>
            <Choice
              field="temperatureUnit"
              label={t("settingsTemperatureUnit")}
              options={["auto", "C", "F"]}
              describe={(key) => temperatures[key]}
            />
            <Choice
              field="windUnit"
              label={t("settingsWindUnit")}
              options={["auto", "km/h", "mph", "m/s"]}
              describe={(key) =>
                key === "auto" ? regional(region.windUnit) : key
              }
            />
            <Choice
              field="pressureUnit"
              label={t("settingsPressureUnit")}
              options={["auto", "hPa", "inHg"]}
              describe={(key) =>
                key === "auto" ? regional(region.pressureUnit) : key
              }
            />
          </Section>
          <WeatherLocationModal open={open} onClose={() => setOpen(false)} />
        </>
      )}
    </div>
  );
}
