import { useState } from "react";
import { Tabs } from "animal-island-ui";
import Sidebar from "../Sidebar";
import SettingsTabPanel from "./tabs/SettingsTabPanel";
import ConfigSyncTabPanel from "./tabs/ConfigSyncTabPanel";
import { useI18n } from "../../i18n";

type SettingsTab = "settings" | "sync";

type SettingsSidebarProps = {
  open: boolean;
  onClose: () => void;
};

const TAB_PANEL_CLASS_NAME =
  "bg-[#f4efe3] p-4 text-sm font-bold text-[#8a7966]";

function isSettingsTab(value: string): value is SettingsTab {
  return value === "settings" || value === "sync";
}

function SettingsSidebar({ open, onClose }: SettingsSidebarProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<SettingsTab>("settings");

  const handleTabChange = (key: string) => {
    if (!isSettingsTab(key)) {
      return;
    }

    setActiveTab(key);
  };

  const tabItems = [
    {
      key: "settings",
      label: t("settingsTabSettings"),
      children: (
        <div className={TAB_PANEL_CLASS_NAME}>
          <SettingsTabPanel />
        </div>
      ),
    },
    {
      key: "sync",
      label: t("settingsTabSync"),
      children: (
        <div className={TAB_PANEL_CLASS_NAME}>
          <ConfigSyncTabPanel />
        </div>
      ),
    },
  ];

  return (
    <Sidebar
      open={open}
      title={t("settingsTitle")}
      onClose={onClose}
      contentClassName="grow max-sm:p-3 max-sm:gap-3"
      ariaLabel={t("settingsCloseSidebar")}
    >
      <Tabs
        className="settings-tabs bg-[#f4efe3]!"
        items={tabItems}
        activeKey={activeTab}
        onChange={handleTabChange}
      />
    </Sidebar>
  );
}

export default SettingsSidebar;
