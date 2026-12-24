import { Globe } from "lucide-react";
import type { SearchEngine } from "../../store";
// Baidu and DuckDuckGo marks from Simple Icons (CC0).
import Baidu from "../../../../assets/baidu.svg?react";
import DuckDuckGo from "../../../../assets/duckduckgo.svg?react";

export default function EngineIcon({ engine }: { engine: SearchEngine }) {
  switch (engine) {
    case "duckduckgo":
      return <DuckDuckGo fill="#de5833" />;
    case "google":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285f4"
            d="M23.5 12.3q0-1.2-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.9 3c2.3-2.1 3.5-5.2 3.5-8.9"
          />
          <path
            fill="#34a853"
            d="M12 24c3.3 0 6-1.1 8-2.8l-3.9-3c-3.9 2.5-9.3.6-10.8-3.9l-4 3.1A12 12 0 0 0 12 24"
          />
          <path
            fill="#fbbc05"
            d="M5.3 14.3q-.7-2.3 0-4.6l-4-3.1a12 12 0 0 0 0 10.8z"
          />
          <path
            fill="#ea4335"
            d="M12 4.8c2 0 3.6.7 5 1.9l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1C6.2 6.9 8.9 4.8 12 4.8"
          />
        </svg>
      );
    case "bing":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#0ba1cb" d="M4 0l5 2v15l-5 3z" />
          <path fill="#23c4ad" d="M11 7l9 3.6q3 1.5 1 5.4l-5-1.7-3.5-1.6z" />
          <path fill="#147fc0" d="M4 20l12-6q5-2 5 2L9 24z" />
        </svg>
      );
    case "baidu":
      return <Baidu fill="#2932E1" />;
    case "default":
      return <Globe strokeWidth={2.4} color="#319d88" />;
  }
}
