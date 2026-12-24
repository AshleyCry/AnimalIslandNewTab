import { useEffect, useMemo, useState } from "react";
import { resolveRegion } from "../../utils/region";
import { useNewtabStore } from "../../store";
import { Card } from "animal-island-ui";

function MiniClock({ now, showSeconds }: { now: Date; showSeconds: boolean }) {
  const seconds = showSeconds ? now.getSeconds() : 0;
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      color="#e7a831"
      fill="currentColor"
      className="mr-1.5 size-7 shrink-0 min-[380px]:mr-2 min-[380px]:size-9 sm:mr-3 sm:size-12 lg:mr-4 lg:size-16"
      strokeLinecap="round"
    >
      <circle
        cx="32"
        cy="32"
        r="28"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        opacity="0.78"
      />
      <g transform="translate(32 32)">
        {Array.from({ length: 12 }, (_, index) => (
          <circle
            key={index}
            cx="0"
            cy="-21"
            r={index % 3 === 0 ? 1.9 : 1}
            opacity={index % 3 === 0 ? 0.75 : 0.4}
            transform={`rotate(${index * 30})`}
          />
        ))}
        <path
          d="M0 0V-11"
          stroke="currentColor"
          strokeWidth="5"
          transform={`rotate(${hours * 30})`}
        />
        <path
          d="M0 0V-17"
          stroke="currentColor"
          strokeWidth="3.5"
          transform={`rotate(${minutes * 6})`}
        />
        {showSeconds && (
          <path
            d="M0 4V-18"
            stroke="currentColor"
            strokeWidth="1.75"
            opacity="0.6"
            transform={`rotate(${seconds * 6})`}
          />
        )}
        <circle r="3.2" />
      </g>
    </svg>
  );
}

function getTimeParts(date: Date, use12Hour: boolean) {
  const hours = date.getHours();
  const displayHours = use12Hour ? hours % 12 || 12 : hours;
  const period = hours < 12 ? "AM" : "PM";

  return {
    hours: String(displayHours).padStart(2, "0"),
    minutes: String(date.getMinutes()).padStart(2, "0"),
    seconds: String(date.getSeconds()).padStart(2, "0"),
    period,
  };
}

function Clock() {
  const config = useNewtabStore((state) => state.config);
  const { showSeconds } = config;
  const use12Hour = useMemo(() => resolveRegion(config).hour12, [config]);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = showSeconds ? 1000 : 60000;
    let timer: number;
    function tick() {
      setNow(new Date());
      timer = window.setTimeout(tick, interval - (Date.now() % interval));
    }
    tick();
    return () => window.clearTimeout(timer);
  }, [showSeconds]);

  const time = useMemo(() => getTimeParts(now, use12Hour), [now, use12Hour]);

  return (
    <Card
      style={{
        boxShadow: "inset 0 -6px #b78051, inset 0 3px #f5cea0",
      }}
      className="relative -mb-[6px] flex items-center justify-center rounded-[1.8rem]! border-4 border-[#725d42] bg-[#dfb07c]! p-0! pb-[6px]! text-[#725d42] sm:rounded-[2.5rem]!"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bottom-[6px] m-2 grid grid-cols-[auto_auto] content-between justify-between sm:m-3"
      >
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className="size-2 rounded-full bg-[#b77b47] shadow-[inset_0_2px_#955e34,0_1px_#f8d5aa] sm:size-3"
          />
        ))}
      </div>
      <div className="m-3 flex w-full items-center justify-center rounded-[1.15rem] border-4 border-[#725d42] bg-[#fff8e5] px-2 py-5 min-[380px]:px-4 shadow-[inset_0_3px_0_#f0e2c1] sm:m-5 sm:rounded-[1.65rem] sm:px-6 sm:py-8">
        <MiniClock now={now} showSeconds={showSeconds} />
        <div className="flex items-center gap-3 sm:gap-5 lg:gap-6">
          <div className="text-5xl font-black leading-none tracking-tight sm:text-7xl lg:text-8xl">
            {time.hours}:{time.minutes}
          </div>
          {(use12Hour || showSeconds) && (
            <div className="flex flex-col items-center justify-end gap-1 sm:gap-2">
              {use12Hour ? (
                <span className="text-xl font-semibold leading-none sm:text-2xl lg:text-3xl">
                  {time.period}
                </span>
              ) : null}
              {showSeconds && (
                <span className="text-3xl font-bold leading-none sm:text-4xl lg:text-5xl">
                  {time.seconds}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export default Clock;
