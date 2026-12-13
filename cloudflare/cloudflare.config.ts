import { defineConfig, defineWorker } from "cf/config";
export default defineConfig({
  worker: defineWorker({
    name: "yash-instagram-api",
    entrypoint: "./worker.js",
    compatibilityDate: "2026-12-13"
  })
});
