import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

const require = createRequire(import.meta.url);
const plantumlPackage = require.resolve("@plantuml/core/package.json");
const vizScript = readFileSync(
  resolve(dirname(plantumlPackage), "viz-global.js"),
);

const plantumlVizAsset: Plugin = {
  name: "plantuml-viz-asset",
  configureServer(server) {
    server.middlewares.use("/viz-global.js", (_request, response) => {
      response.setHeader("Content-Type", "text/javascript");
      response.end(vizScript);
    });
  },
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "viz-global.js",
      source: vizScript,
    });
  },
};

export default defineConfig({
  base: "./",
  plugins: [plantumlVizAsset],
});
