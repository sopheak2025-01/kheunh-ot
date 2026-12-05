import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000, open: true },
  build: {
    rolldownOptions: {
      output: {
        // Vendor code changes rarely, so give it separate long-cached chunks
        codeSplitting: {
          groups: [
            { name: "firebase", test: /node_modules[\\/](@firebase|firebase)[\\/]/, priority: 20 },
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/, priority: 10 }
          ]
        }
      }
    },
    // The Firebase SDK alone is ~600 kB minified; it is split out above
    chunkSizeWarningLimit: 700
  },
  // Keep the snapshot of the old multi-page site out of the dev server's file watcher
  optimizeDeps: { entries: ["index.html"] }
});
