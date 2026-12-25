import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "animal-island-ui";
import { Leaf, Snowflake, Star } from "lucide-react";
import { useI18n } from "../../i18n";
import { greetings } from "./greetings";
import WinterVillage from "./WinterVillage";
import "./gift.css";

const GIFT_KEY = "animal-cross-newtab-christmas-gift";

function readGift(): { day: number; index: number } | null {
  try {
    const gift = JSON.parse(localStorage.getItem(GIFT_KEY) ?? "null");
    if (
      Number.isInteger(gift?.day) &&
      Number.isInteger(gift.index) &&
      greetings[gift.index]
    ) {
      return gift;
    }
  } catch {
    // A blocked or invalid local record shouldn't prevent opening the gift.
  }
  return null;
}

function Present() {
  return (
    <svg
      className="present"
      viewBox="0 0 72 72"
      aria-hidden="true"
      strokeLinejoin="round"
    >
      <ellipse cx="36" cy="66" rx="28" ry="4" fill="#835227" opacity=".19" />
      <g stroke="#934333" strokeWidth="3">
        <rect x="11" y="30" width="50" height="35" rx="6" fill="#f36659" />
        <rect x="11" y="29" width="50" height="9" rx="4" fill="#a03d34" />
        <path fill="#ffd558" d="M29 36H43V65H29Z" />
      </g>
      <path
        stroke="#ffa68a"
        strokeLinecap="round"
        strokeWidth="3"
        d="M17 44V55"
      />
      <path
        fill="#fff1ad"
        d="m51 45 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z"
      />
      <g className="present-lid" stroke="#954638" strokeWidth="3">
        <path
          fill="#ffcf4d"
          fillRule="evenodd"
          d="M36 22C21-15-7 23 36 26C79 23 51-15 36 22ZM29 21C21 8 13 21 29 21ZM43 21C51 8 59 21 43 21Z"
        />
        <circle cx="36" cy="20" r="6" fill="#ffeb90" />
        <rect x="6" y="22" width="60" height="15" rx="5" fill="#ff7969" />
        <path fill="#ffdf68" d="M28 22H44V37H28Z" />
        <path stroke="#ffb39c" strokeLinecap="round" d="M12 27H20" />
      </g>
    </svg>
  );
}

export default function Gift({
  day,
  preview,
}: {
  day: number;
  preview: boolean;
}) {
  const { t, language } = useI18n();
  const [index, setIndex] = useState(() => {
    const gift = preview ? null : readGift();
    return gift?.day === day ? gift.index : null;
  });
  const [card, setCard] = useState<"opening" | "reading" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = t(index === null ? "christmasOpen" : "christmasRead");

  useEffect(() => {
    if (preview) return;
    function sync(event: StorageEvent) {
      if (event.key !== GIFT_KEY) return;
      const gift = readGift();
      if (gift?.day === day) setIndex(gift.index);
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [day, preview]);

  useEffect(() => {
    if (card) dialog.current?.showModal();
  }, [card]);

  function open() {
    if (index === null) {
      // Skip the last greeting so two consecutive gifts always differ.
      const last = preview ? null : readGift();
      const count = greetings.length - (last ? 1 : 0);
      const pick = Math.floor(Math.random() * count);
      const next = last && pick >= last.index ? pick + 1 : pick;
      setIndex(next);
      setCard("opening");
      if (!preview) {
        try {
          localStorage.setItem(GIFT_KEY, JSON.stringify({ day, index: next }));
        } catch {
          // Keep this tab's card available even when storage is full.
        }
      }
    } else {
      setCard("reading");
    }
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        title={label}
        className="christmas-gift"
        data-open={index !== null}
        data-unwrapping={card === "opening"}
        onClick={open}
      >
        <Present />
        {card === "opening" && (
          <span className="gift-sparks" aria-hidden="true">
            <Star />
            <Snowflake />
            <Star />
            <Snowflake />
            <Star />
          </span>
        )}
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          className="christmas-card"
          data-unwrapping={card === "opening"}
          aria-labelledby="christmas-title"
          aria-describedby="christmas-greeting"
          onClick={(event) => {
            if (event.target === event.currentTarget)
              event.currentTarget.close();
          }}
          onClose={() => {
            setCard(null);
            trigger.current?.focus({ preventScroll: true });
          }}
        >
          {card && index !== null && (
            <article>
              <WinterVillage />
              <div className="christmas-message">
                <h2 id="christmas-title">{t("christmasTitle")}</h2>
                <p id="christmas-greeting">{greetings[index][language]}</p>
                <div className="christmas-signature">
                  <Leaf size={18} strokeWidth={3} /> Nook Inc.
                </div>
                <Button type="primary" onClick={() => dialog.current?.close()}>
                  {t("christmasClose")}
                </Button>
              </div>
            </article>
          )}
        </dialog>,
        document.body,
      )}
    </>
  );
}
