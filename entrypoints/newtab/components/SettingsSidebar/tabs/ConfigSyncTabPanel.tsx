import { useRef, useState, type ChangeEvent } from "react";
import { Button, Typewriter } from "animal-island-ui";
import { validCustomIcon } from "../../BookMark/iconImage";
import { Download, Upload } from "lucide-react";
import {
  migrateConfig,
  useNewtabStore,
  type NewtabConfig,
} from "../../../store";
import { useI18n } from "../../../i18n";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function ConfigSyncTabPanel() {
  const { t } = useI18n();
  const { config, setBigLoading } = useNewtabStore();
  const updateConfig = useNewtabStore((state) => state.updateConfig);
  const [syncMessage, setSyncMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportConfig = () => {
    const json = JSON.stringify(config, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `animal-cross-newtab-config-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setSyncMessage(t("syncExported"));
  };

  const handleImportConfig = () => {
    fileInputRef.current?.click();
  };

  const handleConfigFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    try {
      const content = await file.text();
      const parsedConfig = JSON.parse(content) as unknown;

      if (!isRecord(parsedConfig)) {
        setSyncMessage(t("syncInvalidJson"));
        return;
      }

      const items = parsedConfig.bookmarkItems;
      if (
        items !== undefined &&
        (!Array.isArray(items) ||
          items.some(
            (item) =>
              !isRecord(item) ||
              typeof item.url !== "string" ||
              typeof item.title !== "string" ||
              (item.icon !== undefined && !validCustomIcon(item.icon)),
          ))
      ) {
        setSyncMessage(t("syncInvalidJson"));
        return;
      }
      const imported = parsedConfig as Partial<NewtabConfig>;
      // Partial imports only update the fields supplied by the user.
      const saved = updateConfig(
        "clockFormat" in imported && "bookmarkItems" in imported
          ? migrateConfig(imported)
          : imported,
      );
      setSyncMessage(t(saved ? "syncImported" : "configStorageError"));
      if (!saved) return;
      setBigLoading(true);
      setTimeout(() => {
        setBigLoading(false);
      }, 3000);
    } catch {
      setSyncMessage(t("syncParseFailed"));
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleConfigFileChange}
      />
      <div className="flex flex-col gap-4">
        <Button
          block
          type="primary"
          icon={<Download className="h-5 w-5" />}
          onClick={handleExportConfig}
        >
          {t("syncExportJson")}
        </Button>
        <Button
          block
          type="primary"
          icon={<Upload className="h-5 w-5" />}
          onClick={handleImportConfig}
        >
          {t("syncImportConfig")}
        </Button>
      </div>
      {syncMessage ? (
        <Typewriter>
          <div className="rounded-xl bg-[#f4efe3] px-3 py-2 text-[#725d42]">
            {syncMessage}
          </div>
        </Typewriter>
      ) : null}
    </div>
  );
}

export default ConfigSyncTabPanel;
