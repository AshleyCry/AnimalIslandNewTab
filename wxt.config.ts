import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";

// See https://wxt.dev/api/config.html
export default defineConfig({
  vite: ({ mode }) => ({
    plugins: [tailwindcss(), svgr()],
    base: mode === "github-pages" ? "/AnimalIslandNewTab/" : "/",
  }),
  manifest: {
    name: "__MSG_extName__",
    description: "__MSG_extDescription__",
    default_locale: "en",
    version: "1.1.0",
    manifest_version: 3,
    permissions: ["geolocation", "search"],
    host_permissions: [
      "https://api.open-meteo.com/*",
      "https://air-quality-api.open-meteo.com/*",
      "https://geocoding-api.open-meteo.com/*",
      "https://favicon.im/*",
      "https://icons.duckduckgo.com/*",
      "https://www.google.com/*",
    ],
    chrome_url_overrides: {
      newtab: "newtab.html",
    },
    icons: {
      16: "icon/16.png",
      32: "icon/32.png",
      48: "icon/48.png",
      128: "icon/128.png",
    },
  },
  modules: ["@wxt-dev/module-react"],
});
