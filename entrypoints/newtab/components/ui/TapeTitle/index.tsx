import { useId, type ReactNode } from "react";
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

  return (
    <div className="note-tape">
      <svg viewBox="0 0 156 40" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern
            id={id}
            patternUnits="userSpaceOnUse"
            width={meadow ? 120 : 32}
            height={meadow ? 40 : 16}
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
              <g
                fill="none"
                stroke="#fffef0"
                strokeWidth="2.1"
                strokeLinecap="round"
              >
                <path d="M-8 6 Q0 -2 8 6 T24 6 T40 6" />
                <path
                  stroke="#428db3"
                  strokeOpacity=".65"
                  d="M4 13 Q9 8 14 13"
                />
                <circle cx="24" cy="3" r="1" />
              </g>
            )}
          </pattern>
          <path
            id={id + "-cut"}
            d="M3 2 L51 1 78 1.6 152 1 150 5 155 9 151 13 154 17 150 22 155 26 151 30 153 34 150 38 100 39 56 38 2 39 5 34 1 30 4 25 1 21 5 16 2 13 5 9 1 6Z"
          />
          <linearGradient id={id + "-edges"}>
            <stop offset="10%" stopColor="white" />
            <stop offset="22%" stopColor="white" stopOpacity="0" />
            <stop offset="78%" stopColor="white" stopOpacity="0" />
            <stop offset="90%" stopColor="white" />
          </linearGradient>
          <mask id={id + "-mask"}>
            <rect width="156" height="40" fill={`url(#${id}-edges)`} />
          </mask>
        </defs>
        <use
          href={"#" + id + "-cut"}
          fill={meadow ? "#7ed1ae" : "#84c9e5"}
          fillOpacity=".88"
        />
        <use
          href={"#" + id + "-cut"}
          fill={`url(#${id})`}
          mask={meadow ? undefined : `url(#${id}-mask)`}
          opacity=".9"
        />
        <path d="M6 3L149 2M6 37L149 36" stroke="#fff" strokeOpacity=".28" />
      </svg>
      <span className="note-caption">{children}</span>
    </div>
  );
}
