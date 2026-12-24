import { useEffect, useRef, useState } from "react";
import { Input, Tooltip } from "animal-island-ui";
import { Check, Pipette } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { useI18n } from "../../../i18n";
import { useNewtabStore } from "../../../store";

export const backgroundColorPresets = [
  { labelKey: "colorSunlitWheat", value: "#f8efbc" },
  { labelKey: "colorCreamAlmond", value: "#f7f3df" },
  { labelKey: "colorTenderLeaf", value: "#dceecf" },
  { labelKey: "colorMintMorning", value: "#d8f0e5" },
  { labelKey: "colorLakeBlue", value: "#dceff3" },
  { labelKey: "colorSakuraPink", value: "#f6dfe2" },
  { labelKey: "colorMushroomTaupe", value: "#eadfcb" },
  { labelKey: "colorLavenderMist", value: "#e8e0f0" },
  { labelKey: "colorPeachCream", value: "#f5e2d3" },
] as const;

function normalizeHex(input: string) {
  const hex = input.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return "#" + hex;
  if (/^[0-9a-f]{3}$/.test(hex)) {
    return "#" + [...hex].map((digit) => digit.repeat(2)).join("");
  }
  return null;
}

export default function BackgroundColorPalette() {
  const { t } = useI18n();
  const background = useNewtabStore((state) => state.config.backgroundColor);
  const updateConfig = useNewtabStore((state) => state.updateConfig);
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const color = normalizeHex(background) ?? backgroundColorPresets[0].value;
  const preset = backgroundColorPresets.find((item) => item.value === color);

  useEffect(() => {
    if (open) picker.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const applyColor = (value: string) => {
    setDraft(null);
    if (value !== background) updateConfig({ backgroundColor: value });
  };

  return (
    <section className="space-y-3 text-[#725d42]">
      <h4 className="text-sm font-black">{t("settingsBackgroundColor")}</h4>
      <div className="space-y-4 rounded-3xl bg-[#fffaf0] p-4">
        <div className="grid grid-cols-5 place-items-center gap-y-3">
          {backgroundColorPresets.map(({ labelKey, value }, index) => (
            <Tooltip
              key={value}
              title={t(labelKey)}
              placement={
                index % 5 === 0
                  ? "top-start"
                  : index % 5 === 4
                    ? "top-end"
                    : "top"
              }
            >
              <button
                type="button"
                aria-label={t("settingsUseColorBackground", {
                  label: t(labelKey),
                })}
                aria-pressed={value === color}
                className="grid size-9 cursor-pointer place-items-center rounded-full border-3 border-white shadow-[0_3px_0_#dfd3bd] transition-transform hover:-translate-y-0.5 focus-visible:outline-offset-4 aria-pressed:outline-3 aria-pressed:outline-[#59c19d] sm:size-10"
                style={{ backgroundColor: value }}
                onClick={() => {
                  setOpen(false);
                  applyColor(value);
                }}
              >
                {value === color && (
                  <Check size={18} strokeWidth={3} aria-hidden="true" />
                )}
              </button>
            </Tooltip>
          ))}
          <Tooltip title={t("settingsCustom")} placement="top-end">
            <button
              type="button"
              aria-label={t("settingsCustomBackgroundColor")}
              aria-expanded={open}
              className="grid size-9 cursor-pointer place-items-center rounded-full border-3 border-white bg-[conic-gradient(#ffadad,#ffdf87,#9ce1ad,#8fd8f7,#cba8fa,#ffadad)] shadow-[0_3px_0_#dfd3bd] transition-transform hover:-translate-y-0.5 focus-visible:outline-offset-4 aria-expanded:outline-3 aria-expanded:outline-[#59c19d] sm:size-10"
              onClick={() => setOpen(!open)}
            >
              <Pipette
                className="size-6 rounded-full bg-[#fffaf0] p-1"
                aria-hidden="true"
              />
            </button>
          </Tooltip>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-[#ede2cc] pt-3">
          <span className="flex items-center gap-2 text-sm font-black">
            <span
              className="size-5 rounded-full border-2 border-white shadow-sm"
              style={{ backgroundColor: color }}
            />
            {preset ? t(preset.labelKey) : t("settingsCustom")}
          </span>
          <div className="w-28">
            <Input
              size="small"
              aria-label={t("settingsBackgroundColor") + " (HEX)"}
              value={draft ?? color}
              spellCheck={false}
              onChange={(event) => {
                const text = event.target.value;
                setDraft(text);
                const hex = normalizeHex(text);
                if (hex && text.trim().replace(/^#/, "").length === 6)
                  updateConfig({ backgroundColor: hex });
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
                if (event.key === "Escape") setDraft(null);
              }}
              onBlur={() => {
                const hex = draft && normalizeHex(draft);
                if (hex) applyColor(hex);
                else setDraft(null);
              }}
            />
          </div>
        </div>
        {open && (
          <div ref={picker} className="scroll-my-3">
            <HexColorPicker
              color={color}
              onChange={applyColor}
              style={{ width: "100%", height: "clamp(110px, 21vh, 176px)" }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
