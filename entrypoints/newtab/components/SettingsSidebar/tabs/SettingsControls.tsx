import { Select, Switch } from "animal-island-ui";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { useI18n } from "../../../i18n";
import { useNewtabStore, type NewtabConfig } from "../../../store";

export function SettingsActionButton({
  icon: Icon,
  onClick,
  children,
}: {
  icon: LucideIcon;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#d8f0e5] px-3 text-xs font-black text-[#296d56] transition-colors hover:bg-[#bfe7dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39866d]"
    >
      <Icon size={16} strokeWidth={3} aria-hidden="true" />
      {children}
    </button>
  );
}

export function BackButton({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  return (
    <SettingsActionButton icon={ArrowLeft} onClick={onBack}>
      {t("bookmarkBack")}
    </SettingsActionButton>
  );
}

type FieldsOfType<T> = {
  [K in keyof NewtabConfig]: NewtabConfig[K] extends T ? K : never;
}[keyof NewtabConfig];

// Select 1.2 positions its popup against the viewport, but the submenu
// scrolls independently. Keep the original listbox inside its visible area.
function useSelectBounds() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    const panel = host?.closest<HTMLElement>(".settings-scroll-area");
    if (!host || !panel) return;

    const position = () => {
      const list = host.querySelector<HTMLElement>('[role="listbox"]');
      if (!list) return;
      const bounds = panel.getBoundingClientRect();
      const trigger = host.getBoundingClientRect();
      const height = Math.max(0, panel.clientHeight - 16);
      const scrollable = list.scrollHeight > height;
      Object.assign(list.style, {
        maxHeight: height + "px",
        overflowY: scrollable ? "auto" : "visible",
        scrollbarWidth: "thin",
        margin: "0",
        bottom: "auto",
        transform: "none",
      });
      const fitsLeft = trigger.left - bounds.left >= list.offsetWidth + 22;
      const preferred = fitsLeft
        ? trigger.top + (trigger.height - list.offsetHeight) / 2
        : trigger.bottom + 6;
      const top = Math.max(
        bounds.top + 8,
        Math.min(
          preferred,
          bounds.top + panel.clientHeight - list.offsetHeight - 8,
        ),
      );
      list.style.right = fitsLeft ? "calc(100% + 6px)" : "0";
      list.style.left = "auto";
      list.style.top = top - trigger.top + "px";
    };

    const observer = new MutationObserver(() => {
      position();
      const activeId = host
        .querySelector('[role="combobox"]')
        ?.getAttribute("aria-activedescendant");
      if (activeId) {
        const option = document.getElementById(activeId);
        const list = option?.parentElement;
        if (option && list && list.scrollHeight > list.clientHeight) {
          option.scrollIntoView({ block: "nearest" });
        }
      }
    });
    observer.observe(host, {
      childList: true,
      subtree: true,
      attributeFilter: ["aria-activedescendant"],
    });
    const resize = new ResizeObserver(position);
    resize.observe(panel);
    return () => {
      observer.disconnect();
      resize.disconnect();
    };
  }, []);
  return ref;
}

export function Choice<K extends FieldsOfType<string>>({
  field,
  label,
  options,
  describe,
}: {
  field: K;
  label: string;
  options: readonly NewtabConfig[K][];
  describe?: (value: NewtabConfig[K]) => string;
}) {
  const { config, updateConfig } = useNewtabStore();
  const ref = useSelectBounds();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-[#725d42]">
      <span className="font-black">{label}</span>
      <div ref={ref} className="ml-auto max-w-full">
        <Select
          aria-label={label}
          options={options.map((key) => ({
            key,
            label: describe ? describe(key) : key,
          }))}
          value={config[field]}
          onChange={(key) => {
            const value = options.find((option) => option === key);
            if (value !== undefined) updateConfig({ [field]: value });
          }}
        />
      </div>
    </div>
  );
}

export function Toggle({
  field,
  label,
}: {
  field: FieldsOfType<boolean>;
  label: string;
}) {
  const { config, updateConfig } = useNewtabStore();
  return (
    <div className="flex items-center justify-between gap-3 font-black text-[#725d42]">
      {label}
      <Switch
        aria-label={label}
        checked={config[field]}
        onChange={(checked) => updateConfig({ [field]: checked })}
      />
    </div>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h4 className="flex items-center gap-3 font-black text-[#39866d] after:flex-1 after:border-b-2 after:border-dashed after:border-[#dcd1b8]">
        {title}
      </h4>
      {children}
    </section>
  );
}
