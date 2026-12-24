import { Switch } from "animal-island-ui";
import { useNewtabStore } from "../../../store";
import { getLanguageName, useI18n } from "../../../i18n";
import { regions, browserLocale } from "../../../utils/region";
import { Choice } from "./SettingsControls";

export default function GeneralSettingsPanel() {
  const { language, t } = useI18n();
  const { config, updateConfig } = useNewtabStore();
  const names = new Intl.DisplayNames([language], { type: "region" });
  return (
    <div className="space-y-5">
      <Choice
        field="language"
        label={t("settingsLanguage")}
        options={["auto", "zh", "en", "ja"]}
        describe={(key) =>
          key === "auto" ? t("settingsAuto") : getLanguageName(key)
        }
      />
      <div>
        <Choice
          field="region"
          label={t("settingsRegion")}
          options={regions}
          describe={(key) =>
            key === "auto"
              ? t("settingsSystem") + " · " + browserLocale()
              : (names.of(key.split("-")[1]) ?? key)
          }
        />
        <p className="mt-2 text-xs leading-relaxed">
          {t("settingsRegionHint")}
        </p>
      </div>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-sm font-black text-[#725d42]">
            {t("settingsShowSearchSuggestions")}
          </span>
          {import.meta.env.MODE === "github-pages" ? (
            <span className="text-xs text-[#8a7966]">
              {t("settingsSearchSuggestionsExtensionOnly")}
            </span>
          ) : null}
          {import.meta.env.MODE !== "github-pages" && language === "zh" ? (
            <span className="text-xs text-[#8a7966]">需科学上网</span>
          ) : null}
        </div>
        <Switch
          checked={config.enableSearchSuggestions}
          onChange={(checked) =>
            updateConfig({ enableSearchSuggestions: checked })
          }
        />
      </div>
    </div>
  );
}
