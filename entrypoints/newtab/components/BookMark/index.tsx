import { useEffect, useMemo, useRef, useState, type WheelEvent } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { useNewtabStore } from "../../store";
import { BookmarkIcon } from "./BookmarkIcon";
import { useI18n } from "../../i18n";

const PAGE_SIZE = 8;
const SWIPE_THRESHOLD = 50;
const TOUCHPAD_HORIZONTAL_THRESHOLD = 20;
const MOUSE_WHEEL_THRESHOLD = 80;
const WHEEL_AXIS_NOISE_THRESHOLD = 1;
const WHEEL_COOLDOWN = 450;
const DEFAULT_BOOKMARK_BACKGROUND = "#fdf8e4";
type PageDirection = "next" | "previous";

function clampPage(page: number, pageCount: number) {
  return Math.min(Math.max(page, 0), pageCount - 1);
}

export function Bookmarks() {
  const { t } = useI18n();
  const bookmarkItems = useNewtabStore((state) => state.config.bookmarkItems);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageDirection, setPageDirection] = useState<PageDirection>("next");
  const touchStartX = useRef<number | null>(null);
  const lastWheelTime = useRef(0);

  const pageCount = Math.max(1, Math.ceil(bookmarkItems.length / PAGE_SIZE));
  const currentPageItems = useMemo(() => {
    const start = pageIndex * PAGE_SIZE;

    return bookmarkItems.slice(start, start + PAGE_SIZE);
  }, [bookmarkItems, pageIndex]);
  const canGoPrevious = pageIndex > 0;
  const canGoNext = pageIndex < pageCount - 1;

  useEffect(() => {
    setPageIndex((currentPage) => clampPage(currentPage, pageCount));
  }, [pageCount]);

  const goToPage = (page: number) => {
    const nextPage = clampPage(page, pageCount);

    if (nextPage === pageIndex) {
      return;
    }

    setPageDirection(nextPage > pageIndex ? "next" : "previous");
    setPageIndex(nextPage);
  };

  const goToNextPage = () => {
    setPageDirection("next");
    setPageIndex((currentPage) => clampPage(currentPage + 1, pageCount));
  };

  const goToPreviousPage = () => {
    setPageDirection("previous");
    setPageIndex((currentPage) => clampPage(currentPage - 1, pageCount));
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (pageCount <= 1) {
      return;
    }

    const absDeltaX = Math.abs(event.deltaX);
    const absDeltaY = Math.abs(event.deltaY);
    const isHorizontalTouchpadScroll = absDeltaX > absDeltaY;
    const isMouseWheelScroll =
      absDeltaY >= MOUSE_WHEEL_THRESHOLD &&
      absDeltaX <= WHEEL_AXIS_NOISE_THRESHOLD;

    if (
      !isMouseWheelScroll &&
      (!isHorizontalTouchpadScroll || absDeltaX < TOUCHPAD_HORIZONTAL_THRESHOLD)
    ) {
      return;
    }

    event.preventDefault();

    const delta = isHorizontalTouchpadScroll ? event.deltaX : event.deltaY;

    const now = Date.now();

    if (now - lastWheelTime.current < WHEEL_COOLDOWN) {
      return;
    }

    lastWheelTime.current = now;

    if (delta > 0) {
      goToNextPage();
    } else {
      goToPreviousPage();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || pageCount <= 1) {
      return;
    }

    const deltaX = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD) {
      return;
    }

    if (deltaX < 0) {
      goToNextPage();
    } else {
      goToPreviousPage();
    }
  };

  return (
    <div
      className="bookmarks relative mt-5 w-full max-w-md min-h-66 sm:mt-8 min-[53rem]:max-w-[min(50rem,100%-2rem)] min-[53rem]:min-h-0"
      onTouchEnd={handleTouchEnd}
      onTouchStart={handleTouchStart}
      onWheel={handleWheel}
    >
      {pageCount > 1 ? (
        <>
          <button
            type="button"
            aria-label={t("bookmarksPreviousPage")}
            disabled={!canGoPrevious}
            className={[
              "absolute left-0 top-1/2 min-[53rem]:top-11 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-3 border-white bg-[#FDF4E6] text-[#8A7966] shadow-[0_4px_0_#bdaea0] transition-all min-[53rem]:-translate-x-full",
              canGoPrevious
                ? "hover:-translate-y-[calc(50%+2px)] hover:bg-[var(--action-green)] hover:text-white active:translate-y-[calc(-50%+2px)] active:shadow-[0_2px_0_#bdaea0]"
                : "cursor-not-allowed opacity-45 shadow-[0_2px_0_#d7cbbf]",
            ].join(" ")}
            onClick={goToPreviousPage}
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={3} />
          </button>
          <button
            type="button"
            aria-label={t("bookmarksNextPage")}
            disabled={!canGoNext}
            className={[
              "absolute right-0 top-1/2 min-[53rem]:top-11 z-10 flex h-8 w-8 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-3 border-white bg-[#FDF4E6] text-[#8A7966] shadow-[0_4px_0_#bdaea0] transition-all min-[53rem]:translate-x-full",
              canGoNext
                ? "hover:-translate-y-[calc(50%+2px)] hover:bg-[var(--action-green)] hover:text-white active:translate-y-[calc(-50%+2px)] active:shadow-[0_2px_0_#bdaea0]"
                : "cursor-not-allowed opacity-45 shadow-[0_2px_0_#d7cbbf]",
            ].join(" ")}
            onClick={goToNextPage}
          >
            <ChevronRight className="h-5 w-5" strokeWidth={3} />
          </button>
        </>
      ) : null}
      <div
        key={pageIndex}
        className={[
          "grid grid-cols-4 gap-y-6 px-2 min-[53rem]:grid-cols-8 min-[53rem]:px-0",
          pageDirection === "next"
            ? "animate-[bookmark-slide-next_260ms_ease-out]"
            : "animate-[bookmark-slide-previous_260ms_ease-out]",
        ].join(" ")}
      >
        {currentPageItems.map((bookmarkItem, index) => (
          <a
            key={`${index}-${bookmarkItem.url}-${bookmarkItem.title}`}
            href={bookmarkItem.url}
            className="bookmark flex min-w-0 flex-col items-center gap-2.5"
            rel="noreferrer"
          >
            <div
              className="bookmark-icon grid size-16 place-items-center rounded-[37.5%] border-3 border-white bg-[#fdf8e4] shadow-[0_4px_0_#ddcaab] max-[350px]:size-14 min-[53rem]:size-20"
              style={{
                backgroundColor:
                  String(bookmarkItem.backgroundColor).toLowerCase() ===
                  DEFAULT_BOOKMARK_BACKGROUND
                    ? undefined
                    : bookmarkItem.backgroundColor,
              }}
            >
              <BookmarkIcon item={bookmarkItem} />
            </div>
            <div
              className="bookmark-title max-w-[calc(100%-4px)] truncate px-1 py-1 text-xs font-black text-[#694d34] max-[440px]:text-[0.6875rem] max-[440px]:tracking-tight min-[53rem]:text-[0.8125rem]"
              title={bookmarkItem.title}
            >
              {bookmarkItem.title}
            </div>
          </a>
        ))}
        {bookmarkItems.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center gap-2 rounded-[28px] border-4 border-dashed border-[#E5D9B4] bg-white/50 px-6 py-8 text-center text-[#8A7966]">
            <ExternalLink className="h-8 w-8" />
            <span className="font-bold">{t("bookmarksEmpty")}</span>
          </div>
        ) : null}
      </div>
      {pageCount > 1 ? (
        <div className="page-dots">
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={t("bookmarksGoToPage", { page: index + 1 })}
              aria-current={index === pageIndex ? "page" : undefined}
              onClick={() => goToPage(index)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
