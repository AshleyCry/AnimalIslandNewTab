import { parse } from "tldts";
import { ICON_SIZE, measureIcon } from "./iconImage";
import type { IconImage } from "./faviconCache";

const STATS_KEY = "animal-cross-icon-sources";
const COOLDOWN = 15 * 60_000;
const providers = {
  favicon: (host: string) => `https://a.favicon.im/${host}?larger=true`,
  google: (host: string) =>
    `https://www.google.com/s2/favicons?domain=${host}&sz=${ICON_SIZE}`,
  duck: (host: string) => `https://icons.duckduckgo.com/ip3/${host}.ico`,
};
type Provider = keyof typeof providers;
type Stats = Partial<
  Record<Provider, { cost: number; failures: number; checked: number }>
>;
type Source = { url: string; provider?: Provider };

export function publicSite(raw: string) {
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/\.$/, "");
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.port ||
      url.username ||
      url.password
    )
      return;
    const info = parse(host);
    if (
      !info.isIcann ||
      !info.domain ||
      info.isIp ||
      !/^[a-z0-9.-]+$/.test(host) ||
      /(^|\.)(local|localhost|lan|intranet|internal|home|corp|private|localdomain|arpa|onion)(\.|$)/.test(
        host,
      )
    )
      return;
    return { host, origin: url.origin };
  } catch {
    return;
  }
}

function readStats(): Stats {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

// Keep only aggregate provider costs. No hostname or browsing history in stats.
function record(provider: Provider, elapsed: number, size: number) {
  const stats = readStats();
  const last = stats[provider];
  const cost =
    elapsed + 1200 * (1 - Math.min(1, size / ICON_SIZE)) + (size ? 0 : 1500);
  stats[provider] = {
    cost: last ? last.cost * 0.65 + cost * 0.35 : cost,
    failures: size ? 0 : (last?.failures ?? 0) + 1,
    checked: Date.now(),
  };
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Preferences are optional.
  }
}

function candidates(host: string, origin: string): Source[] {
  const stats = readStats();
  const cost = (provider: Provider) => {
    const last = stats[provider];
    return last && Date.now() - last.checked < COOLDOWN ? last.cost : 750;
  };
  const ranked = (Object.keys(providers) as Provider[])
    .filter((provider) => {
      const last = stats[provider];
      return (
        !last || last.failures < 3 || Date.now() - last.checked >= COOLDOWN
      );
    })
    .sort((a, b) => cost(a) - cost(b));
  return [
    ...ranked.map((provider) => ({ provider, url: providers[provider](host) })),
    { url: origin + "/apple-touch-icon.png" },
    { url: origin + "/apple-touch-icon-precomposed.png" },
    { url: origin + "/favicon.ico" },
  ];
}

async function requestIcon(
  source: Source,
  signal: AbortSignal,
): Promise<IconImage | undefined> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener("abort", abort, { once: true });
  const timer = window.setTimeout(abort, 2000);
  const started = performance.now();
  let size = 0;
  try {
    const response = await fetch(source.url, {
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: source.provider ? "follow" : "error",
    });
    if (
      !response.ok ||
      response.headers.get("x-favicon-source") === "default" ||
      Number(response.headers.get("content-length")) > 2_000_000
    )
      return;
    const blob = await response.blob();
    if (!blob.type.startsWith("image/") || !blob.size || blob.size > 2_000_000)
      return;
    // Cross-origin preview pages may not see custom response headers.
    if (
      source.provider === "favicon" &&
      blob.type.startsWith("image/svg+xml") &&
      blob.size < 1024
    ) {
      const svg = await blob.text();
      if (svg.includes("#808080") && />f<\/text>/i.test(svg)) return;
    }
    const pixels = await measureIcon(blob);
    if (pixels < 8 || controller.signal.aborted) return;
    size = pixels;
    return { blob, size };
  } catch {
    return;
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener("abort", abort);
    if (source.provider && !signal.aborted && navigator.onLine)
      record(source.provider, performance.now() - started, size);
  }
}

// Two workers per host. Give the preferred provider a head start; a slow or
// unreachable service must not serialize every fallback behind its timeout.
export async function findIcon(
  host: string,
  origin: string,
  signal: AbortSignal,
) {
  const queue = candidates(host, origin);
  const group = new AbortController();
  let best: IconImage | undefined;
  const stop = () => group.abort();
  signal.addEventListener("abort", stop, { once: true });
  async function worker() {
    while (!group.signal.aborted) {
      const source = queue.shift();
      if (!source) break;
      const image = await requestIcon(source, group.signal);
      if (image && (!best || image.size > best.size)) {
        best = image;
        if (best.size >= ICON_SIZE) stop();
      }
    }
  }
  let backup: Promise<void> | undefined;
  const timer = window.setTimeout(() => {
    backup = worker();
  }, 500);
  try {
    await worker();
    await backup;
    return best;
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}
