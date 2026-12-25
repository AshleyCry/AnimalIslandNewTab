import { useId, type ReactNode } from "react";
import { ChristmasDecoration, useChristmas } from "../../Christmas";
import "./index.css";

export type TapePattern = "meadow" | "sea";

export function TapeTitle({
  children,
  pattern,
}: {
  children: ReactNode;
  pattern: TapePattern;
}) {
  const id = useId();
  const meadow = pattern === "meadow";
  const { day } = useChristmas();
  const color = day
    ? meadow
      ? "#c94d48"
      : "#26806b"
    : meadow
      ? "#7ed1ae"
      : "#84c9e5";

  return (
    <div className="note-tape" style={day ? { color: "#fffbea" } : undefined}>
      <svg viewBox="0 0 156 40" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern
            id={id}
            patternUnits="userSpaceOnUse"
            width="120"
            height="40"
          >
            {meadow ? (
              <g transform="translate(18 15)" fill="#fffeec">
                <path
                  fill="#478f70"
                  d="M0 16Q-10 16 -10 7Q0 7 0 16M0 16Q10 16 10 7Q0 7 0 16"
                />
                <path d="M0 6V15" stroke="#478f70" strokeWidth="1.5" />
                <g>
                  {[0, 72, 144, 216, 288].map((angle) => (
                    <ellipse
                      key={angle}
                      cy="-4.3"
                      rx="3"
                      ry="4"
                      transform={`rotate(${angle})`}
                    />
                  ))}
                  <circle r="2.9" fill="#ffcf63" />
                </g>
              </g>
            ) : (
              <g transform="translate(18 20)">
                <g transform="translate(-3 -3.5)" fill="#ffcf57">
                  <circle r="5" />
                  <path
                    d="M0-9V-7.5M-6.4-6.4l1.1 1.1M-9 0h1.5M6.4-6.4 5.3-5.3"
                    stroke="#ffcf57"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </g>
                <path
                  fill="#fffef0"
                  d="M-5 8a4 4 0 1 1 0-8 6.3 6.3 0 0 1 12 1 3.5 3.5 0 0 1 0 7Z"
                />
              </g>
            )}
          </pattern>
          <path
            id={id + "-cut"}
            d="M3 2 L51 1 78 1.6 152 1 150 5 155 9 151 13 154 17 150 22 155 26 151 30 153 34 150 38 100 39 56 38 2 39 5 34 1 30 4 25 1 21 5 16 2 13 5 9 1 6Z"
          />
        </defs>
        <use
          href={"#" + id + "-cut"}
          fill={color}
          fillOpacity={day ? 1 : 0.88}
        />
        {day ? (
          <ChristmasDecoration part={pattern} />
        ) : (
          <use href={"#" + id + "-cut"} fill={`url(#${id})`} opacity=".9" />
        )}
        <path d="M6 3L149 2M6 37L149 36" stroke="#fff" strokeOpacity=".28" />
      </svg>
      <span className="note-caption">{children}</span>
    </div>
  );
}
