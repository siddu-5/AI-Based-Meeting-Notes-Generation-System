import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { nodePolyfills } from "vite-plugin-node-polyfills";

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills()
  ],
  // server: {
  //   host: true,      // 👈 VERY IMPORTANT
  //   port: 5173       // (optional but good to keep fixed)
  // }
});