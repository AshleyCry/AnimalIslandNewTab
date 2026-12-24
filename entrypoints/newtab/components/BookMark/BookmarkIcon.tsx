import type { BookmarkItem } from "../../store";
import { builtinIcon } from "./builtin";
import { validCustomIcon } from "./iconImage";
import { useBookmarkFavicon } from "./useBookmarkFavicon";

function getHost(url: string) {
  try {
    return new URL(url).hostname.replace(/\.$/, "");
  } catch {
    return "";
  }
}

function RemoteIcon({
  url,
  title,
  preview,
}: BookmarkItem & { preview: boolean }) {
  const src = useBookmarkFavicon(url, preview);
  if (src)
    return (
      <img alt="" className="size-full rounded-lg object-contain" src={src} />
    );
  const letter =
    Array.from(title.trim() || getHost(url))[0]?.toUpperCase() || "?";
  return (
    <span className="text-3xl font-black leading-none text-[#80654a]">
      {letter}
    </span>
  );
}

export function BookmarkIcon({
  item,
  preview = false,
}: {
  item: BookmarkItem;
  preview?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center [&>svg]:size-full ${preview ? "size-9" : "size-10 max-[350px]:size-9"}`}
    >
      {validCustomIcon(item.icon) ? (
        <img
          alt=""
          className="size-full rounded-lg object-contain"
          src={item.icon}
        />
      ) : (
        (builtinIcon(getHost(item.url)) ?? (
          <RemoteIcon
            key={item.url}
            title={item.title}
            url={item.url}
            preview={preview}
          />
        ))
      )}
    </span>
  );
}
