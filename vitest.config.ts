import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The same import aliases as `tsconfig.json`, so tests can load the project data and the code it imports.
export default defineConfig({
  resolve: {
    alias: {
      "@content": fileURLToPath(new URL("./content", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
