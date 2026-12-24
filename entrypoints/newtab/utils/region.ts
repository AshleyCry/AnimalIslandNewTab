import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import dayOfYear from "dayjs/plugin/dayOfYear";
import type { NewtabConfig } from "../store";

dayjs.extend(isoWeek);
dayjs.extend(dayOfYear);

export const regions = [
  "auto",
  "zh-CN",
  "en-US",
  "en-GB",
  "en-CA",
  "de-DE",
  "fr-FR",
  "ja-JP",
] as const;

export function browserLocale() {
  return Intl.DateTimeFormat().resolvedOptions().locale;
}

export function defaultDateInfo(locale: string) {
  const region = new Intl.Locale(locale).region;
  if (region === "CN") return "lunar";
  if (region === "US" || region === "JP") return "day";
  return "week";
}

type Preferences = Pick<
  NewtabConfig,
  "region" | "clockFormat" | "temperatureUnit" | "windUnit" | "pressureUnit"
>;

export function resolveRegion(config: Preferences) {
  const locale = config.region === "auto" ? browserLocale() : config.region;
  const region = new Intl.Locale(locale).region;
  const us = region === "US";
  const hour12 =
    config.clockFormat === "auto"
      ? !!new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions()
          .hour12
      : config.clockFormat === "12h";
  return {
    locale,
    hour12,
    temperatureUnit:
      config.temperatureUnit === "auto"
        ? us
          ? "F"
          : "C"
        : config.temperatureUnit,
    windUnit:
      config.windUnit === "auto"
        ? us || region === "GB"
          ? "mph"
          : "km/h"
        : config.windUnit,
    pressureUnit:
      config.pressureUnit === "auto"
        ? us
          ? "inHg"
          : "hPa"
        : config.pressureUnit,
  } as const;
}

export function formatDate(
  date: Date,
  locale: string,
  order: NewtabConfig["dateFormat"],
  short = false,
) {
  if (order === "auto") {
    return new Intl.DateTimeFormat(locale, {
      year: short ? undefined : "numeric",
      month: short ? "numeric" : "long",
      day: "numeric",
    }).format(date);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  if (short) return order === "dmy" ? `${day}/${month}` : `${month}/${day}`;
  if (order === "dmy") return `${day}/${month}/${year}`;
  if (order === "mdy") return `${month}/${day}/${year}`;
  return `${year}/${month}/${day}`;
}

export function dateNumber(date: Date, mode: "week" | "day") {
  return mode === "week" ? dayjs(date).isoWeek() : dayjs(date).dayOfYear();
}

export function formatTime(value: string, hour12: boolean) {
  const date = dayjs(value);
  return date.isValid() ? date.format(hour12 ? "h:mm A" : "HH:mm") : "--:--";
}

export function formatWind(
  speed: number,
  { locale, windUnit }: ReturnType<typeof resolveRegion>,
) {
  const divisor = windUnit === "mph" ? 1.609344 : windUnit === "m/s" ? 3.6 : 1;
  return `${(speed / divisor).toLocaleString(locale, { maximumFractionDigits: 1 })} ${windUnit}`;
}

export function formatPressure(
  pressure: number,
  { locale, pressureUnit }: ReturnType<typeof resolveRegion>,
) {
  if (pressureUnit === "hPa") return `${Math.round(pressure)} hPa`;
  return `${(pressure / 33.8638866667).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} inHg`;
}
