import preact from "@preact/preset-vite";
import tailwindcss from "@tailwindcss/vite";
import hotReloadExtension from "hot-reload-extension-vite";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig(() => {
	return {
		plugins: [
			preact(),
			tailwindcss(),
			hotReloadExtension({
				log: true,
				backgroundPath: "src/pages/background/index.ts",
			}),
			viteStaticCopy({
				targets: [
					{
						src: "manifest.json",
						dest: ".",
					},
					{
						src: "src/style.css",
						dest: "./",
					},
				],
			}),
		],
		build: {
			rollupOptions: {
				input: {
					popup: resolve(__dirname, "src/pages/popup/index.html"),
					content: resolve(__dirname, "src/pages/content/index.ts"),
					background: resolve(__dirname, "src/pages/background/index.ts"),
					// 'dev-tools': resolve(__dirname, 'src/pages/dev-tools/index.html'),
					// panel: resolve(__dirname, 'src/pages/panel/index.html')
				},
				output: {
					dir: "dist",
					entryFileNames: "src/[name]/index.js",
					chunkFileNames: "assets/js/[name].js",
				},
			},
		},
	};
});
