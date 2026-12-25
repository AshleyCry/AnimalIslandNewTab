# Animal Island New Tab

[简体中文](README.md)

A browser new tab extension inspired by Animal Crossing, built with WXT, React, and animal-island-ui.

Chrome Web Store: https://chromewebstore.google.com/detail/animal-island-new-tab/fbjccmnikphgnefincllnfhkjkcndjia

Preview: https://ashleycry.github.io/AnimalIslandNewTab

## Features

- New tab replacement: shows a custom page whenever you open a browser new tab.
- Multilingual support: currently supports Chinese, English, and Japanese.
- Clock widget: supports 12-hour and 24-hour formats.
- Date widget: displays the current date, weekday, and lunar date.
- Weather widget: fetches weather, temperature, humidity, location, and air quality data from Open-Meteo.
- Weather details sidebar: click the weather card to view current weather, next 24 hours, next 15 days, UV index, feels-like temperature, wind, sunrise and sunset, pressure, and more.
- Background settings: supports solid colors, preset images, and local custom background images.
- From December 20 to 26, the island has Christmas decorations and a daily gift. Use the tree switch at the bottom right of the new tab page to turn the festivities on or off. Go to Settings → Appearance → Holiday surprises to preview them outside the season or disable just the snowfall.
- Shortcuts: supports custom shortcuts, pagination, editing, and deletion.
- Shortcut favicon cache: fetched favicons are cached in IndexedDB and reused locally on later visits.
- Settings sidebar: supports page configuration, config import, and JSON export.

## Tech Stack

- WXT
- React
- TypeScript
- Tailwind CSS
- Zustand
- animal-island-ui
- lucide-react
- dnd-kit

## Development

Install dependencies:

```bash
pnpm install
```

Start Chrome development mode:

```bash
pnpm dev
```

Start Firefox development mode:

```bash
pnpm dev:firefox
```

Type check:

```bash
pnpm compile
```

## Browser Debugging

Chrome / Chromium:

1. Run `pnpm dev`
2. Open `chrome://extensions`
3. Enable Developer mode
4. Click "Load unpacked"
5. Select `.output/chrome-mv3-dev`
6. Open a new tab to debug

Firefox:

1. Run `pnpm dev:firefox`
2. Open `about:debugging#/runtime/this-firefox`
3. Load the generated development extension

## Build

Build the Chrome version:

```bash
pnpm build
```

Build the Firefox version:

```bash
pnpm build:firefox
```

Package the Chrome version:

```bash
pnpm zip
```

Package the Firefox version:

```bash
pnpm zip:firefox
```

## Configuration

The current configuration is stored in `localStorage` under this key:

```text
animal-cross-newtab-config
```

Main configuration fields include:

- `backgroundType`: background type, supports `color` and `image`
- `backgroundColor`: page background color
- `backgroundPresetImage`: selected preset background image ID; `custom` is used for custom images
- `region`: regional format, defaults to the browser locale (`auto`) independently of the interface language
- `clockFormat`: `auto`, `12h` or `24h` for both the clock and weather details
- `showSeconds`: show seconds on the clock
- `dateFormat`: date order, either `auto`, `ymd`, `mdy` or `dmy`
- `dateInfo`: lunar date (`lunar`), ISO week number (`week`), day of year (`day`) or hidden (`none`)
- `enableDate`: whether to show the date widget
- `enableWeather`: whether to show the weather widget
- `temperatureUnit`: regional default (`auto`), Celsius (`C`) or Fahrenheit (`F`)
- `windUnit`: `auto`, `km/h`, `mph` or `m/s` for wind speed and gusts
- `pressureUnit`: `auto`, `hPa` or `inHg`
- `weatherLocationMode`: weather location mode, supports `manual` and `auto`
- `manualWeatherLocation`: manual weather location
- `searchEngine`: default search engine
- `bookmarkItems`: shortcut list

You can change part of the configuration from the settings button in the lower-right corner, or use Config Sync to import or export JSON configuration.

Custom background images are not written into the JSON configuration file. They are stored in IndexedDB. Importing or exporting configuration only syncs the background type and image selection state, not the locally uploaded image file.

## Local Cache

The project uses IndexedDB to store runtime binary data:

- `animal-cross-newtab-background`: custom background images uploaded by the user
- `animal-cross-newtab-favicons`: shortcut favicon cache

These caches are not included in exported configuration files. Clearing browser site data or extension data will remove these local caches.

## Weather Data

Weather data is provided by Open-Meteo:

- `https://api.open-meteo.com/*`
- `https://air-quality-api.open-meteo.com/*`
- `https://geocoding-api.open-meteo.com/*`

Auto location mode requests browser geolocation permission. Manual location mode uses the configured city name, latitude, and longitude.

The weather card and weather details share the same data load.

### Shortcut icons

- In Settings → Shortcuts, add or edit a shortcut to upload a PNG, JPEG, WebP or SVG up to 5 MB. Images are fitted into a 128 × 128 square locally and included in exported JSON. Choose Automatic and save to remove an uploaded icon.
- Custom icons take precedence over built-in vectors (including [Simple Icons](https://simpleicons.org/)). All 13 default shortcuts have offline icons.
- Other shortcuts display a cached image or the first character of their title. High-resolution icons are checked after seven days, small ones after a day, and failures after 15 minutes. Smaller results never replace sharper cached images.
- Icon providers receive only the hostname, without the shortcut title, path or query. Requests to `a.favicon.im`, Google S2 and DuckDuckGo are ranked locally by latency, failures and image size. The site’s own icon files are fallback sources. IP addresses, single-label names, common internal suffixes and nonstandard ports are excluded. For private services on public domains, choose a custom image before saving the shortcut.

## Project Structure

```text
entrypoints/
  newtab/
    App.tsx
    backgroundPresets.ts
    customBackgroundImage.ts
    store.ts
    components/
      BookMark/
        favicon.ts
        useBookmarkFavicon.ts
      Calendar/
      CardWithTitle/
      Clock/
      SearchBar/
      SettingsSidebar/
      Sidebar/
      Weather/
        WeatherDetailSidebar.tsx
        weatherIcons.ts
    hooks/
      useOpenWeather.ts
```

## Notes

- New tab replacement is enabled through `chrome_url_overrides.newtab`.
- If you change permissions or host permissions in `wxt.config.ts`, reload the extension.
- When old configuration exists in `localStorage`, new fields fall back to the default configuration.
- Preset background images are bundled with the extension. Adding large images will noticeably increase build output size.

## Copyright Notice

This project is an unofficial fan-made new tab extension for learning and personal use only. The Animal Crossing-inspired style, names, graphic elements, character imagery, asset inspiration, and related trademarks and copyrights belong to Nintendo and their respective rights holders. This project is not affiliated with, sponsored by, authorized by, or endorsed by Nintendo.
