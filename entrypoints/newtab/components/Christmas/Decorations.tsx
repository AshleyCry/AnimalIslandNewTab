import { useEffect, useState } from "react";
import { useNewtabStore } from "../../store";
import type { TapePattern } from "../ui/TapeTitle";
import Gift from "./Gift";
import "./decorations.css";

export type DecorationPart =
  | "hat"
  | "snow"
  | "holly"
  | "drifts"
  | "gift"
  | TapePattern;

function Snowflake() {
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d="M0 0V-9 M-2.7-7 0-4.5 2.7-7"
        />
      ))}
    </g>
  );
}

function TapePrint({ pattern }: { pattern: TapePattern }) {
  return [18, 138].map((x, index) => (
    <g key={x} transform={`translate(${x} 20) rotate(${index ? 12 : -12})`}>
      {pattern === "meadow" ? (
        <Snowflake />
      ) : (
        <path
          fill="#ffda77"
          stroke="#ffda77"
          strokeWidth="2.5"
          strokeLinejoin="round"
          d="M0-8 2.7-2.7 8-1.6 4 2.5 5 8 0 5.3-5 8-4 2.5-8-1.6-2.7-2.7Z"
        />
      )}
      <circle cy="-14" r="1.25" fill="#fff8cd" />
      <circle cy="14" r="1.25" fill="#fff8cd" />
    </g>
  ));
}

function Hat() {
  return (
    <span className="santa" aria-hidden="true">
      <svg className="santa-snow" viewBox="0 0 74 14">
        <path
          fill="#fffef7"
          d="M0 12Q3 4 13 6Q21-3 34 4Q41 0 49 5Q66 2 74 11Z"
        />
      </svg>
      <svg
        className="santa-hat"
        viewBox="0 0 78 62"
        strokeWidth="3"
        strokeLinejoin="round"
      >
        <path
          d="M8 42Q17 7 36 6C55 4 63 12 69 30L60 34 48 24 53 43Z"
          fill="#ed625a"
          stroke="#954b3f"
        />
        <path
          d="M18 30Q23 15 35 12"
          fill="none"
          stroke="#ff9682"
          strokeLinecap="round"
        />
        <path d="M32 35Q45 32 45 18L53 40 23 40Z" fill="#c64040" />
        <path d="m49 26-3-8" stroke="#954b3f" strokeLinecap="round" />
        <path
          d="M9 35Q27 32 51 36Q60 37 57 49Q56 55 48 53Q24 49 9 52Q2 53 3 43Q3 37 9 35Z"
          fill="#fffcf0"
          stroke="#987454"
        />
        <path
          d="M10 47Q28 44 50 48"
          fill="none"
          stroke="#f3e5cf"
          strokeLinecap="round"
        />
        <g className="santa-pom">
          <circle cx="66" cy="34" r="10" fill="#fffdf4" stroke="#987454" />
          <path
            d="M61 37q3 5 9 2"
            fill="none"
            stroke="#f3e5cf"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </span>
  );
}

function Holly() {
  return (
    <svg
      className="holly"
      aria-hidden="true"
      viewBox="0 0 94 76"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g stroke="#286853" strokeWidth="3">
        <path
          fill="#59ba83"
          d="M49 44Q27 51 22 38Q16 30 3 31Q11 21 9 13Q22 18 29 8Q32 22 43 20Q52 27 49 44Z"
        />
        <path
          fill="#3b9d72"
          d="M49 47Q51 24 65 24Q78 25 81 13Q83 25 92 29Q80 35 82 46Q69 40 65 52Z"
        />
        <path fill="none" d="M20 23Q35 29 45 41M57 42Q64 35 77 31" />
      </g>
      {[
        [40, 44],
        [59, 42],
        [51, 58],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="10.5" fill="#ed6055" stroke="#953f39" strokeWidth="3" />
          <circle cx="-3" cy="-3" r="3" fill="#ffb7a1" />
        </g>
      ))}
    </svg>
  );
}

function Drifts() {
  return (
    <span className="snow-drifts" aria-hidden="true">
      <svg viewBox="0 0 132 22">
        <path d="M1 15Q6 6 22 8Q33-4 49 5Q56 2 65 8Q83 2 95 11Q101 8 111 14Q127 12 131 16Q119 18 108 17Q97 23 82 17Q67 17 51 16Q39 22 25 17Q-2 20 1 15Z" />
      </svg>
      <svg viewBox="0 0 92 22">
        <path d="M1 16Q6 11 16 13Q22 8 30 11Q40 3 53 7Q69-4 80 10Q93 11 91 17Q78 21 66 17Q56 23 38 17Q26 15 17 18Q1 19 1 16Z" />
      </svg>
    </span>
  );
}

// Negative delays fill the sky on first paint without a frame loop.
const flakes = Array.from({ length: 52 }, (_, i) => {
  const crystal = i % 8 === 0;
  const duration = 13 + ((i * 17) % 15);
  return (
    <span
      key={i}
      style={{
        left: ((i * 61.803 + 3) % 100) + "%",
        width: (crystal ? 15 + (i % 7) : 3 + (i % 6)) + "px",
        opacity: 0.46 + (i % 5) / 9,
        animationDuration: duration + "s",
        animationDelay: -duration * ((i * 0.754877 + 0.13) % 1) + "s",
      }}
    >
      {crystal && (
        <svg viewBox="-11 -11 22 22">
          <Snowflake />
        </svg>
      )}
    </span>
  );
});

function Snowfall() {
  const enabled = useNewtabStore((state) => state.config.enableSnowfall);
  const [paused, setPaused] = useState(document.hidden);
  useEffect(() => {
    function sync() {
      setPaused(document.hidden);
    }
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  if (!enabled) return null;
  return (
    <div className="snowfall" data-paused={paused} aria-hidden="true">
      {flakes}
    </div>
  );
}

export default function Decorations({
  part,
  day,
  preview,
}: {
  part: DecorationPart;
  day: number;
  preview: boolean;
}) {
  switch (part) {
    case "snow":
      return <Snowfall />;
    case "hat":
      return <Hat />;
    case "holly":
      return <Holly />;
    case "drifts":
      return <Drifts />;
    case "gift":
      return <Gift key={day} day={day} preview={preview} />;
    default:
      return <TapePrint pattern={part} />;
  }
}
