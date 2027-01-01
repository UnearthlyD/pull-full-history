import { ceciliaPlugin } from "@acidify/cecilia-plugin-sdk/vite";
import { defaultClientConditions, defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
    build: {
        sourcemap: "inline",
        minify: mode !== "development",
        rolldownOptions: {
            onLog: (level, log, next) => {
                if (log.code === "MODULE_LEVEL_DIRECTIVE" && log.message.includes("use client")) return;
                next(level, log);
            },
        },
    },
    resolve: { conditions: ["cecilia-source", ...defaultClientConditions] },
    plugins: [ceciliaPlugin({ entry: "src/renderer.tsx", zip: mode !== "development" ? "dist/nr.pull-full-history.zip" : false })],
}));
