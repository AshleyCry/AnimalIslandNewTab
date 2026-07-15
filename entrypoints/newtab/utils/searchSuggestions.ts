const SUGGESTION_ENDPOINT =
  // "https://suggestion.baidu.com/su?action=opensearch&ie=utf-8&wd=";
  "https://suggestqueries.google.com/complete/search?client=chrome&q=";

function parseSuggestions(payload: unknown) {
  if (!Array.isArray(payload) || !Array.isArray(payload[1])) {
    return [];
  }

  const suggestions = payload[1].filter(
    (value): value is string => typeof value === "string" && Boolean(value),
  );

  return [...new Set(suggestions)].slice(0, 8);
}

export async function fetchSearchSuggestions(
  query: string,
  signal: AbortSignal,
) {
  const response = await fetch(
    SUGGESTION_ENDPOINT + encodeURIComponent(query),
    {
      signal,
    },
  );

  if (!response.ok) {
    return [];
  }

  return parseSuggestions((await response.json()) as unknown);
}
