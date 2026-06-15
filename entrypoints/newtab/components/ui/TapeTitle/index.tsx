import { CSSProperties, ReactNode } from "react";
import "./index.css";

export type TapeColor = "yellow" | "pink" | "green" | "blue" | "purple";

interface TapeTitleProps {
  children: ReactNode;
  color?: TapeColor;

  /** 胶带宽度 */
  width?: number | string;

  /** 胶带高度；不传时按胶带比例自适应 */
  height?: number | string;

  /** 顺时针旋转角度 */
  rotate?: number;

  /** 左右对齐时距离卡片边缘的距离 */
  offset?: number;

  className?: string;
  style?: CSSProperties;
}

const palette: Record<
  TapeColor,
  {
    background: string;
    border: string;
    text: string;
    crease: string;
    shadow: string;
  }
> = {
  yellow: {
    background: "#ffe4a5",
    border: "#efbf65",
    text: "#794013",
    crease: "#c99549",
    shadow: "rgba(184, 119, 31, 0.2)",
  },
  pink: {
    background: "#ffcfd2",
    border: "#efa6ac",
    text: "#a82430",
    crease: "#d98c94",
    shadow: "rgba(181, 73, 85, 0.18)",
  },
  green: {
    background: "#ccebcf",
    border: "#9ed1aa",
    text: "#14693f",
    crease: "#7fbd91",
    shadow: "rgba(55, 135, 82, 0.18)",
  },
  blue: {
    background: "#c6e8fb",
    border: "#91c9eb",
    text: "#0874b5",
    crease: "#79b6dc",
    shadow: "rgba(43, 126, 179, 0.18)",
  },
  purple: {
    background: "#e4ceef",
    border: "#c9a9db",
    text: "#6c3e82",
    crease: "#b58acb",
    shadow: "rgba(115, 72, 139, 0.18)",
  },
};

/**
 * 将 width 同时支持 number 和字符串：
 * width={240}
 * width="15rem"
 * width="70%"
 */
function toCssSize(value: number | string) {
  return typeof value === "number" ? `${value}px` : value;
}

export function TapeTitle({
  children,
  color = "green",
  width = "clamp(10rem, 85%, 13.75rem)",
  height,
  rotate = -2,
  offset = 30,
  className = "",
  style,
}: TapeTitleProps) {
  const currentPalette = palette[color];

  const componentStyle = {
    "--tape-width": toCssSize(width),
    ...(height === undefined ? {} : { "--tape-height": toCssSize(height) }),
    "--tape-rotate": `${rotate}deg`,
    "--tape-offset": `${offset}px`,
    "--tape-text-color": currentPalette.text,
    "--tape-shadow": currentPalette.shadow,
    ...style,
  } as CSSProperties;

  return (
    <div
      className={["tape-title-anchor", className].filter(Boolean).join(" ")}
      style={componentStyle}
    >
      <div className="tape-title">
        <svg
          className="tape-title__surface"
          viewBox="0 0 300 80"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* 不规则胶带轮廓 */}
          <path
            className="tape-title__shape"
            d="
              M 8 7
              L 54 5
              L 102 6
              L 151 3
              L 202 5
              L 247 3
              L 291 6

              L 286 12
              L 296 18
              L 289 25
              L 297 32
              L 290 39
              L 298 47
              L 289 54
              L 296 61
              L 288 68
              L 293 75

              L 247 73
              L 198 76
              L 151 74
              L 103 77
              L 56 74
              L 7 76

              L 11 68
              L 3 61
              L 10 54
              L 2 47
              L 9 39
              L 3 31
              L 11 24
              L 4 16
              Z
            "
            fill={currentPalette.background}
            stroke={currentPalette.border}
            strokeWidth="0.9"
          />

          {/* 横向压痕 */}
          <path
            className="tape-title__crease tape-title__crease--soft"
            d="M 13 23 C 74 20, 124 25, 183 21 S 257 24, 289 20"
            stroke={currentPalette.crease}
          />

          {/* 胶带上的细小划痕 */}
          <g className="tape-title__scratches">
            <path d="M78 14 l12 5" />
            {/* <path d="M92 65 l16 -4" /> */}
            {/* <path d="M174 13 l9 4" /> */}
            <path d="M195 63 l13 -5" />
            <path d="M263 28 l12 3" />
            <path d="M24 41 l13 -2" />
          </g>
        </svg>

        <div className="tape-title__text">{children}</div>
      </div>
    </div>
  );
}
