import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";

const newtabChunkOptions = {
  chunkFileNames: "chunks/[name]-[hash].js",
  codeSplitting: {
    groups: [
      {
        name: "react-vendor",
        test: /node_modules[\\/](?:\.pnpm[\\/])?(?:react|react-dom|scheduler)/,
        priority: 50,
      },
      {
        name: "animal-island-ui",
        test: /node_modules[\\/](?:\.pnpm[\\/])?animal-island-ui/,
        priority: 40,
      },
      {
        name: "icons",
        test: /node_modules[\\/](?:\.pnpm[\\/])?lucide-react/,
        priority: 30,
      },
      {
        name: "dnd",
        test: /node_modules[\\/](?:\.pnpm[\\/])?@dnd-kit/,
        priority: 30,
      },
      {
        name: "utils",
        test: /node_modules[\\/](?:\.pnpm[\\/])?(?:dayjs|zustand)/,
        priority: 20,
      },
      {
        name: "vendor",
        test: /node_modules/,
        priority: 10,
      },
    ],
  },
} as const;

// See https://wxt.dev/api/config.html
export default defineConfig({
  vite: ({ mode }) => ({
    plugins: [tailwindcss(), svgr()],
    base: mode === "github-pages" ? "/AnimalIslandNewTab/" : "/",
  }),
  hooks: {
    "vite:build:extendConfig": (entrypoints, viteConfig) => {
      if (!entrypoints.some((entrypoint) => entrypoint.name === "newtab")) {
        return;
      }

      const existingRolldownOptions = viteConfig.build?.rolldownOptions as
        | Record<string, unknown>
        | undefined;
      const existingOutput =
        existingRolldownOptions?.output &&
        !Array.isArray(existingRolldownOptions.output)
          ? (existingRolldownOptions.output as Record<string, unknown>)
          : {};

      viteConfig.build = {
        ...viteConfig.build,
        chunkSizeWarningLimit: 4500,
        rolldownOptions: {
          ...existingRolldownOptions,
          output: {
            ...existingOutput,
            ...newtabChunkOptions,
          },
        },
      } as unknown as typeof viteConfig.build;
    },
  },
  manifest: {
    name: "Animal Crossing New Tab",
    description: "__MSG_extDescription__",
    default_locale: "en",
    version: "1.3.0",
    manifest_version: 3,
    permissions: ["geolocation", "search"],
    host_permissions: [
      "https://api.open-meteo.com/*",
      "https://air-quality-api.open-meteo.com/*",
      "https://geocoding-api.open-meteo.com/*",
      "https://a.favicon.im/*",
      "https://icons.duckduckgo.com/*",
      "https://www.google.com/*",
      "https://suggestqueries.google.com/*",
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
