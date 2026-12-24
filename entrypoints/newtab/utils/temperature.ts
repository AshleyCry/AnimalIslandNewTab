import type { TemperatureUnit } from "../store";

export function formatTemperature(
  celsius: number | null | undefined,
  unit: TemperatureUnit,
  includeUnit = true,
) {
  const value =
    celsius == null || !Number.isFinite(celsius)
      ? "--"
      : Math.round(unit === "F" ? (celsius * 9) / 5 + 32 : celsius);

  return includeUnit ? `${value}°${unit}` : String(value);
}
