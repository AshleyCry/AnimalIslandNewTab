import { readIcon, saveIcon, nextCheck, type IconImage } from "./faviconCache";
import { findIcon, publicSite } from "./faviconSources";

const jobs = new Map<string, Job>();
const waiting = new Set<Job>();
let active = 0;

type Listener = (blob: Blob) => void;
type Job = {
  host: string;
  origin: string;
  cached?: IconImage;
  listeners: Set<Listener>;
  controller: AbortController;
};

async function refresh(job: Job) {
  const { host, origin, controller } = job;
  const result = await findIcon(host, origin, controller.signal);
  if (controller.signal.aborted || !navigator.onLine) return;
  const cached = job.cached;
  const improved = result && result.size >= (cached?.size ?? 0);
  const best = improved ? result : cached;
  if (improved) job.listeners.forEach((show) => show(result.blob));
  await saveIcon(host, best, nextCheck(best));
}

// At most two hosts (four in-flight requests) per tab.
function drain() {
  for (const job of waiting) {
    if (active >= 2) break;
    waiting.delete(job);
    active++;
    void refresh(job).finally(() => {
      active--;
      if (jobs.get(job.host) === job) jobs.delete(job.host);
      drain();
    });
  }
}

export function watchFavicon(url: string, show: Listener, cacheOnly: boolean) {
  const site = publicSite(url);
  if (!url) return;
  let cancelled = false;
  let subscription: Job | undefined;
  void readIcon(site?.host, url).then((entry) => {
    if (cancelled) return;
    const cached =
      entry?.blob && entry.size
        ? { blob: entry.blob, size: entry.size }
        : undefined;
    if (cached) show(cached.blob);
    if (
      !site ||
      cacheOnly ||
      !navigator.onLine ||
      (entry?.retryAt ?? 0) > Date.now()
    )
      return;
    const { host, origin } = site;
    let job = jobs.get(host);
    if (!job) {
      job = {
        host,
        origin,
        cached,
        listeners: new Set(),
        controller: new AbortController(),
      };
      jobs.set(host, job);
      waiting.add(job);
    } else if (cached && cached.size > (job.cached?.size ?? 0)) {
      job.cached = cached;
    }
    subscription = job;
    job.listeners.add(show);
    drain();
  });
  return () => {
    cancelled = true;
    if (!subscription) return;
    subscription.listeners.delete(show);
    if (!subscription.listeners.size) {
      subscription.controller.abort();
      waiting.delete(subscription);
      if (jobs.get(subscription.host) === subscription)
        jobs.delete(subscription.host);
    }
  };
}
