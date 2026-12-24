import { useEffect, useState } from "react";
import { watchFavicon } from "./favicon";

export function useBookmarkFavicon(url: string, cacheOnly: boolean) {
  const [image, setImage] = useState<{ url: string; src: string }>();
  useEffect(() => {
    let src = "";
    const stop = watchFavicon(
      url,
      (blob) => {
        if (src) URL.revokeObjectURL(src);
        src = URL.createObjectURL(blob);
        setImage({ url, src });
      },
      cacheOnly,
    );
    return () => {
      stop?.();
      if (src) URL.revokeObjectURL(src);
    };
  }, [url, cacheOnly]);

  return image?.url === url ? image.src : undefined;
}
