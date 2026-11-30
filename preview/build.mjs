import { build } from "esbuild";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "preview/dist");
mkdirSync(dist, { recursive: true });
const r = await build({
  entryPoints: [path.join(root, "preview/main.tsx")],
  bundle: true, minify: true, write: false, format: "iife", jsx: "automatic", target: "es2020",
  alias: {
    "@": path.join(root, "src"),
    "next/link": path.join(root, "preview/shims/link.tsx"),
    "next/navigation": path.join(root, "preview/shims/navigation.ts"),
  },
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_CMS_URL": '""', "process.env.CMS_TOKEN": '""',
    "process.env.NEXT_PUBLIC_AUTH_API_URL": '""', "process.env.NEXT_PUBLIC_PAYMENTS_API_URL": '""',
    "process.env.NEXT_PUBLIC_DISCORD_URL": '"https://discord.gg/"',
  },
  loader: { ".json": "json" },
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
execSync(`npx tailwindcss -i src/app/globals.css -o preview/dist/style.css --minify`, { cwd: root, stdio: "inherit" });
const noise = "data:image/svg+xml;base64," + readFileSync(path.join(root, "public/noise.svg")).toString("base64");
const css = readFileSync(path.join(dist, "style.css"), "utf8").replaceAll('url("/noise.svg")', `url("${noise}")`).replaceAll("url(/noise.svg)", `url("${noise}")`);
const html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DAYZHAM — DayZ сервера</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Oswald:wght@500;700&display=swap" rel="stylesheet">
<style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
writeFileSync(path.join(dist, "index.html"), html);
console.log("preview:", (html.length / 1024).toFixed(0), "KB");
