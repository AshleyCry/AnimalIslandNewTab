import { useEffect, useState } from "react";
import { Button, Switch } from "animal-island-ui";
import { Eye, EyeOff, ImagePlus } from "lucide-react";
import { useNewtabStore } from "../../../store";
import BackgroundColorPalette from "./BackgroundColorPalette";
import { useChristmas } from "../../Christmas";
import {
  Choice,
  Section,
  SettingsActionButton,
  Toggle,
} from "./SettingsControls";
import { backgroundPresets } from "../../../backgroundPresets";
import {
  CUSTOM_BACKGROUND_IMAGE_ID,
  getCustomBackgroundImage,
  saveCustomBackgroundImage,
} from "../../../customBackgroundImage";
import { useI18n } from "../../../i18n";

const COLLAPSED_BACKGROUND_PRESET_COUNT = 6;

function AppearanceSettingsPanel() {
  const { t } = useI18n();
  const { inSeason, preview, togglePreview } = useChristmas();
  const config = useNewtabStore((state) => state.config);
  const updateConfig = useNewtabStore((state) => state.updateConfig);
  const backgroundCustomImageUpdatedAt = useNewtabStore(
    (state) => state.backgroundCustomImageUpdatedAt,
  );
  const touchCustomBackgroundImage = useNewtabStore(
    (state) => state.touchCustomBackgroundImage,
  );
  const [isBackgroundPresetExpanded, setIsBackgroundPresetExpanded] =
    useState(false);
  const [customBackgroundPreviewSrc, setCustomBackgroundPreviewSrc] =
    useState("");
  const hasHiddenBackgroundPresets =
    backgroundPresets.length + 1 > COLLAPSED_BACKGROUND_PRESET_COUNT;
  const handleCustomBackgroundUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file || !file.type.startsWith("image/")) {
      return;
    }

    await saveCustomBackgroundImage(file);
    updateConfig({
      backgroundType: "image",
      backgroundPresetImage: CUSTOM_BACKGROUND_IMAGE_ID,
    });
    touchCustomBackgroundImage();
    event.target.value = "";
  };

  useEffect(() => {
    let objectUrl = "";
    let isCancelled = false;

    getCustomBackgroundImage().then((blob) => {
      if (isCancelled || !blob) {
        return;
      }

      objectUrl = URL.createObjectURL(blob);
      setCustomBackgroundPreviewSrc(objectUrl);
    });

    return () => {
      isCancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [backgroundCustomImageUpdatedAt]);

  return (
    <div className="space-y-6">
      <Choice
        field="backgroundType"
        label={t("settingsBackgroundType")}
        options={["color", "image"]}
        describe={(key) =>
          t(
            key === "color"
              ? "settingsBackgroundTypeColor"
              : "settingsBackgroundTypeImage",
          )
        }
      />
      {config.backgroundType === "color" ? (
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-black text-[#725d42]">
            {t("settingsEnableBackgroundDots")}
          </span>
          <Switch
            checked={config.enableBackgroundDots}
            onChange={(checked) =>
              updateConfig({ enableBackgroundDots: checked })
            }
          />
        </div>
      ) : null}

      {config.backgroundType === "color" && <BackgroundColorPalette />}

      {config.backgroundType === "image" ? (
        <div className="flex flex-col gap-2">
          <span className="mt-3 text-sm font-black text-[#725d42]">
            {t("settingsBackgroundImage")}
          </span>
          <div className="flex flex-col gap-3 rounded-2xl bg-[#fff9] p-2">
            <div
              className={[
                "grid grid-cols-3 gap-2 overflow-hidden transition-all duration-300 ease-in-out p-1",
                isBackgroundPresetExpanded ? "" : "max-h-32",
              ].join(" ")}
            >
              {backgroundPresets.map((preset, index) => {
                const isSelected = config.backgroundPresetImage === preset.id;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={t("settingsUsePresetBackground", {
                      index: index + 1,
                    })}
                    aria-pressed={isSelected}
                    className={[
                      "h-14 w-full overflow-hidden rounded-lg border-3 bg-[#f7f3df] transition-all",
                      isSelected
                        ? "scale-105 border-[#59C19D] shadow-[0_0_0_3px_rgba(89,193,157,0.22)]"
                        : "border-white shadow-[0_3px_0_#c4b89e] hover:-translate-y-0.5",
                    ].join(" ")}
                    onClick={() =>
                      updateConfig({
                        backgroundType: "image",
                        backgroundPresetImage: preset.id,
                      })
                    }
                  >
                    <img
                      alt=""
                      className="h-full w-full object-cover"
                      src={preset.src}
                    />
                  </button>
                );
              })}
              <label
                className={[
                  "relative flex h-14 w-full cursor-pointer overflow-hidden rounded-lg border-3 bg-[#f7f3df] transition-all",
                  config.backgroundPresetImage === CUSTOM_BACKGROUND_IMAGE_ID
                    ? "scale-105 border-[#59C19D] shadow-[0_0_0_3px_rgba(89,193,157,0.22)]"
                    : "border-white shadow-[0_3px_0_#c4b89e] hover:-translate-y-0.5",
                ].join(" ")}
              >
                {customBackgroundPreviewSrc ? (
                  <>
                    <img
                      alt=""
                      className="h-full w-full object-cover"
                      src={customBackgroundPreviewSrc}
                    />
                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-0.5 bg-[#725d42]/75 py-0.5 text-[9px] font-black text-white">
                      <ImagePlus className="h-2.5 w-2.5" />
                      {t("settingsCustom")}
                    </span>
                  </>
                ) : (
                  <span className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-[10px] font-black text-[#8A7966]">
                    <ImagePlus className="h-4 w-4" />
                    {t("settingsCustom")}
                  </span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  aria-label={t("settingsUploadCustomBackground")}
                  className="hidden"
                  onChange={handleCustomBackgroundUpload}
                />
              </label>
            </div>
            {hasHiddenBackgroundPresets ? (
              <Button
                type="primary"
                size="small"
                onClick={() =>
                  setIsBackgroundPresetExpanded(
                    (currentExpanded) => !currentExpanded,
                  )
                }
              >
                {isBackgroundPresetExpanded
                  ? t("settingsCollapse")
                  : t("settingsExpand")}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
      <Section title={t("holidaySection")}>
        <p className="text-xs">{t("christmasDates")}</p>
        <Toggle field="enableSnowfall" label={t("christmasSnow")} />
        {!inSeason && (
          <SettingsActionButton
            icon={preview ? EyeOff : Eye}
            onClick={togglePreview}
          >
            {t(preview ? "christmasPreviewEnd" : "christmasPreview")}
          </SettingsActionButton>
        )}
      </Section>
    </div>
  );
}
export default AppearanceSettingsPanel;
