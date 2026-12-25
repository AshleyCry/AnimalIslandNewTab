# Privacy Policy

Effective December 25, 2026

Animal Crossing New Tab is a browser extension that replaces the default new tab page with a cozy personal start page. This privacy policy explains what data the extension uses and how it is handled.

## Information We Collect

Animal Crossing New Tab does not collect, sell, or share personal information for advertising or tracking.

The extension saves the following preferences and data in your browser's localStorage.

- Language and region
- Background color, pattern and selected image ID
- Clock format and seconds display
- Date and weather display preferences
- Selected search engine
- Custom shortcut names, URLs, colors and uploaded icons
- Holiday effects preference, plus the date and greeting number of the last gift you opened
- Weather location settings

The extension stores custom background images in IndexedDB on your device.

## Configuration Exports

When you export your settings, the extension downloads a JSON file that includes your shortcut names, URLs, uploaded icons and manual weather location settings, including coordinates. Custom background image files and cached website icons are excluded. Review the file before sharing it.

## Location Permission

The extension requests your device's location only when the weather widget is enabled and automatic location is selected. Both settings are on by default.

The extension uses your location to show local weather and air quality. It does not use location data for advertising, tracking, analytics, or profiling.

You can prevent device location requests by choosing a location manually or turning off the weather widget.

## Weather Data

The weather widget sends coordinates from your device or your manually selected location to two Open-Meteo services.

- `https://api.open-meteo.com/*` provides current weather and forecasts.
- `https://air-quality-api.open-meteo.com/*` provides the US Air Quality Index, PM2.5 and PM10 levels.

When you search for a location manually, the extension sends the place name you enter and your display language to `https://geocoding-api.open-meteo.com/*` to find matching locations.

## Browsing Data

Animal Crossing New Tab does not read, collect, or transmit your browsing history.

When you submit a search, your query goes to your browser's default search engine or the provider you selected in the new tab page. The extension does not keep a search history.

## Shortcut Icons

Uploaded icons are resized on your device and included in configuration exports. Shortcuts with uploaded or built-in icons require no icon lookup.

For other shortcuts, the extension may send the hostname to favicon.im, Google S2 or DuckDuckGo and request icon files from the destination site. Icon requests omit credentials, shortcut titles, URL paths and query strings from your saved link. IP addresses, single-label names, common internal suffixes and nonstandard ports are excluded. For private sites using public domain names, set a custom icon before saving to prevent lookups.

The browser stores retrieved icons and retry times in IndexedDB. Aggregate icon provider performance statistics are kept locally and are not included in exports.

## Data Sharing

Animal Crossing New Tab does not sell or rent your data.

## Data Deletion

You can delete locally stored extension data by clearing the extension's site data in your browser or removing the extension. Delete any exported files separately.

## Contact

For questions about this privacy policy, please contact the project maintainer through the [GitHub repository](https://github.com/AshleyCry/AnimalIslandNewTab).
