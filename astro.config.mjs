import { defineConfig } from "astro/config";
import react from "@astrojs/react";

// User site on GitHub Pages: served from the domain root.
export default defineConfig({
  site: "https://myrtg.github.io",
  integrations: [react()],
  devToolbar: { enabled: false },
});
