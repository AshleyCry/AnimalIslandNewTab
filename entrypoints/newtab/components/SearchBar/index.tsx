import { useEffect, useId, useState } from "react";
import { Select } from "animal-island-ui";
import { Search } from "lucide-react";
import { useNewtabStore, type SearchEngine } from "../../store";
import {
  canUseBrowserDefaultSearch,
  getBrowserDefaultSearchApi,
} from "../../utils/browserSearch";
import { useI18n } from "../../i18n";
import { fetchSearchSuggestions } from "../../utils/searchSuggestions";
import "./style.css";

const BROWSER_DEFAULT_ENGINE = {
  id: "default",
  name: "Browser default",
} as const;

const URL_ENGINES = [
  {
    id: "google" as const,
    name: "Google",
    url: "https://www.google.com/search?q=",
  },
  {
    id: "bing" as const,
    name: "Bing",
    url: "https://www.bing.com/search?q=",
  },
  {
    id: "baidu" as const,
    name: "Baidu",
    url: "https://www.baidu.com/s?wd=",
  },
  {
    id: "duckduckgo" as const,
    name: "DuckDuckGo",
    url: "https://duckduckgo.com/?q=",
  },
];

function getEngines() {
  return canUseBrowserDefaultSearch()
    ? [BROWSER_DEFAULT_ENGINE, ...URL_ENGINES]
    : URL_ENGINES;
}

export function SearchBar() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const suggestionListId = useId();
  const engineId = useNewtabStore((state) => state.config.searchEngine);
  const enableSearchSuggestions = useNewtabStore(
    (state) => state.config.enableSearchSuggestions,
  );
  const updateConfig = useNewtabStore((state) => state.updateConfig);

  const engines = getEngines();
  const engineOptions = engines.map((item) => ({
    key: item.id,
    label:
      item.id === BROWSER_DEFAULT_ENGINE.id
        ? t("searchBrowserDefault")
        : item.name,
  }));

  const performSearch = (value: string) => {
    const searchText = value.trim();

    if (!searchText) {
      return;
    }

    setSuggestions([]);
    setActiveSuggestionIndex(-1);

    if (engineId === "default") {
      void getBrowserDefaultSearchApi()?.query?.({
        text: searchText,
        disposition: "CURRENT_TAB",
      });
      return;
    }

    const engine =
      URL_ENGINES.find((item) => item.id === engineId) ?? URL_ENGINES[0];

    window.location.href = engine.url + encodeURIComponent(searchText);
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const activeSuggestion = suggestions[activeSuggestionIndex];

    performSearch(activeSuggestion ?? query);
  };

  const handleEngineChange = (value: string) => {
    if (!engines.some((engine) => engine.id === value)) {
      return;
    }

    updateConfig({ searchEngine: value as SearchEngine });
    setSuggestions([]);
    setActiveSuggestionIndex(-1);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions.length) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestionIndex((currentIndex) =>
        currentIndex >= suggestions.length - 1 ? 0 : currentIndex + 1,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestionIndex((currentIndex) =>
        currentIndex <= 0 ? suggestions.length - 1 : currentIndex - 1,
      );
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setSuggestions([]);
      setActiveSuggestionIndex(-1);
    }
  };

  useEffect(() => {
    const searchText = query.trim();

    if (
      !enableSearchSuggestions ||
      !isInputFocused ||
      !searchText
    ) {
      setSuggestions([]);
      setActiveSuggestionIndex(-1);
      return;
    }

    const abortController = new AbortController();
    let isCancelled = false;
    const timeoutId = window.setTimeout(() => {
      fetchSearchSuggestions(searchText, abortController.signal)
        .then((nextSuggestions) => {
          if (isCancelled) {
            return;
          }

          setSuggestions(nextSuggestions);
          setActiveSuggestionIndex(-1);
        })
        .catch((error: unknown) => {
          if (
            !isCancelled &&
            !(error instanceof DOMException && error.name === "AbortError")
          ) {
            setSuggestions([]);
            setActiveSuggestionIndex(-1);
          }
        });
    }, 250);

    return () => {
      isCancelled = true;
      window.clearTimeout(timeoutId);
      abortController.abort();
    };
  }, [enableSearchSuggestions, engineId, isInputFocused, query]);

  const isSuggestionListOpen =
    enableSearchSuggestions && isInputFocused && suggestions.length > 0;

  return (
    <div className="relative mt-2 w-full max-w-2xl sm:mt-4">
      <form
        onSubmit={handleSearch}
        className="flex items-center rounded-3xl border-4 border-[#c4b89e] bg-white p-2 shadow-[0_5px_0_#d4c9b4] transition-all hover:border-[#59C19D] hover:shadow-[0_5px_0_#8dccb6] focus-within:border-[#59C19D] focus-within:shadow-[0_5px_0_#8dccb6] max-[520px]:flex-wrap max-[520px]:gap-2"
      >
        <div className="search-engine-select">
          <Select
            options={engineOptions}
            value={engineId}
            onChange={handleEngineChange}
          />
        </div>

        <input
          type="text"
          value={query}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={suggestionListId}
          aria-expanded={isSuggestionListOpen}
          aria-activedescendant={
            activeSuggestionIndex >= 0
              ? `${suggestionListId}-${activeSuggestionIndex}`
              : undefined
          }
          onChange={(event) => {
            setQuery(event.target.value);
            setSuggestions([]);
            setActiveSuggestionIndex(-1);
          }}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
          onKeyDown={handleInputKeyDown}
          placeholder={t("searchPlaceholder")}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base font-bold text-[#6B5A49] outline-none placeholder:text-[#C5B7A3] sm:px-4 sm:text-lg max-[520px]:order-3 max-[520px]:basis-full"
        />

        <button
          type="submit"
          className="bg-[#59C19D] text-white p-3 rounded-full hover:bg-[#43A081] transition-colors shadow-sm"
        >
          <Search size={24} className="stroke-3" />
        </button>
      </form>

      {isSuggestionListOpen ? (
        <ul
          id={suggestionListId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-3 overflow-hidden rounded-3xl border-4 border-[#c4b89e] bg-white py-2 shadow-[0_5px_0_#d4c9b4]"
        >
          {suggestions.map((suggestion, index) => {
            const isActive = index === activeSuggestionIndex;

            return (
              <li
                id={`${suggestionListId}-${index}`}
                key={suggestion}
                role="option"
                aria-selected={isActive}
                className={[
                  "flex w-full cursor-pointer items-center gap-3 px-5 py-2.5 text-left text-base font-bold text-[#6B5A49] transition-colors",
                  isActive ? "bg-[#e4f4ec]" : "hover:bg-[#f7f3df]",
                ].join(" ")}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveSuggestionIndex(index)}
                onClick={() => {
                  setQuery(suggestion);
                  performSearch(suggestion);
                }}
              >
                <Search className="h-4 w-4 shrink-0 text-[#8A7966]" />
                <span className="truncate">{suggestion}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
