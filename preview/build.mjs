import { build } from "esbuild";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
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
    "process.env.NEXT_PUBLIC_AUTH_API_URL": '""',
    "process.env.NEXT_PUBLIC_DISCORD_URL": '"https://discord.gg/7sAgTFTTa"',
    "process.env.NEXT_PUBLIC_LAUNCHER_URL": "\"\"",
    "process.env.NEXT_PUBLIC_PREVIEW": "\"1\"",
    "process.env.NEXT_PUBLIC_BASE_PATH": "\".\"",
  },
  loader: { ".json": "json" },
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
execSync(`npx tailwindcss -i src/app/globals.css -o preview/dist/style.css --minify`, { cwd: root, stdio: "inherit" });
const css = readFileSync(path.join(dist, "style.css"), "utf8");
const html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DAYZHAM — DayZ сервера</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Unbounded:wght@500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
writeFileSync(path.join(dist, "index.html"), html);
cpSync(path.join(root, "public/news"), path.join(dist, "news"), { recursive: true });
for (const f of ["logo.png", "favicon-32.png", "icon-192.png", "apple-touch-icon.png"]) cpSync(path.join(root, "public", f), path.join(dist, f));
console.log("preview:", (html.length / 1024).toFixed(0), "KB");
