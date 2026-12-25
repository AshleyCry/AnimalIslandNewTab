import {
  createContext,
  lazy,
  Suspense,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Switch } from "animal-island-ui";
import { useI18n } from "../../i18n";
import { useNewtabStore } from "../../store";
import type { DecorationPart } from "./Decorations";

const Decorations = lazy(() => import("./Decorations"));

function localDay(date: Date) {
  return (
    date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
  );
}

const ChristmasContext = createContext({ day: 0, inSeason: false });

export function useChristmas() {
  return useContext(ChristmasContext);
}

export function ChristmasProvider({ children }: { children: ReactNode }) {
  const enabled = useNewtabStore((state) => state.config.enableChristmas);
  const [today, setToday] = useState(() => localDay(new Date()));
  const inSeason = today % 10000 >= 1220 && today % 10000 <= 1226;
  const day = inSeason && enabled ? today : 0;

  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const now = new Date();
      setToday(localDay(now));
      const midnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
      );
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime());
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <ChristmasContext.Provider value={{ day, inSeason }}>
      {children}
    </ChristmasContext.Provider>
  );
}

export function ChristmasSwitch() {
  const { day, inSeason } = useChristmas();
  const updateConfig = useNewtabStore((state) => state.updateConfig);
  const { t } = useI18n();
  if (!inSeason) return null;

  const label = t("christmasEnabled");
  return (
    <label
      className="christmas-switch pointer-events-auto flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#faf7ee] px-3 shadow-[0_5px_0_#bdaea0]"
      title={label}
    >
      <svg aria-hidden="true" width="26" height="32" viewBox="0 0 26 32">
        <rect x="10" y="23" width="6" height="8" rx="2" fill="#976743" />
        <path
          fill="#20896a"
          stroke="#20896a"
          strokeWidth="2.5"
          strokeLinejoin="round"
          d="M13 5 5 15H9L3 21H7L2 26H24L19 21H23L17 15H21Z"
        />
        <path
          fill="#ffcd52"
          stroke="#ffcd52"
          strokeLinejoin="round"
          strokeWidth="1.5"
          d="M13 1 14.5 4 18 4.5 15.5 7 16 10 13 8.5 10 10 10.5 7 8 4.5 11.5 4Z"
        />
        <circle cx="12" cy="14" r="1.8" fill="#ffec96" />
        <circle cx="17" cy="19" r="2" fill="#ff8b78" />
        <circle cx="9" cy="22" r="2" fill="#ffec96" />
      </svg>
      <Switch
        aria-label={label}
        checked={Boolean(day)}
        onChange={(checked) => updateConfig({ enableChristmas: checked })}
      />
    </label>
  );
}

export function ChristmasDecoration({ part }: { part: DecorationPart }) {
  const { day } = useChristmas();
  if (!day) return null;
  return (
    <Suspense fallback={null}>
      <Decorations part={part} day={day} />
    </Suspense>
  );
}
