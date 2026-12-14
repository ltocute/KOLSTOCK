#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');
const ssrDir = path.join(projectRoot, 'dist-ssr');
const dataDir = path.join(projectRoot, 'public', 'data');

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.warn(`[prerender] 無法讀取 ${filePath}:`, err.message);
    return fallback;
  }
}

function serializeInitialData(data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script>window.__INITIAL_DATA__=${json};</script>`;
}

async function main() {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('找不到 dist/index.html，請先執行 vite build');
  }

  const ssrEntryPath = path.join(ssrDir, 'entry-server.js');
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error('找不到 dist-ssr/entry-server.js，請先執行 vite build --ssr');
  }

  const template = fs.readFileSync(templatePath, 'utf-8');
  const { render } = await import(pathToFileURL(ssrEntryPath).href);

  const kols = readJsonSafe(path.join(dataDir, 'kols.json'), []);
  const history = readJsonSafe(path.join(dataDir, 'history.json'), []);
  const dailyReport = readJsonSafe(path.join(dataDir, 'daily_report.json'), null);
  const hotStocks = readJsonSafe(path.join(dataDir, 'hot_stocks.json'), []);

  const initialData = { kols, history, dailyReport, hotStocks };
  const serializedDataTag = serializeInitialData(initialData);

  const staticRoutes = ['/', '/methodology', '/about', '/privacy', '/disclaimer', '/contact'];
  const kolRoutes = Array.isArray(kols)
    ? kols
        .map((k) => (k?.id ? `/kol/${k.id}` : null))
        .filter(Boolean)
    : [];
  const stockRoutes = Array.isArray(hotStocks)
    ? hotStocks
        .map((s) => (s?.slug ? `/stock/${s.slug}` : null))
        .filter(Boolean)
    : [];

  const allRoutes = [...new Set([...staticRoutes, ...kolRoutes, ...stockRoutes])];

  for (const route of allRoutes) {
    let { appHtml, headTags } = render(route, initialData);

    // React 19 renderToString 會將 <title>/<meta>/<link> 提前輸出於 appHtml 開頭，
    // 將這些標籤安全抽離並搬移至 <head>，避免 <title> 留在 <body> 中或與預設標籤重複。
    const hoistedHeadTags = [];
    const leadingTagRegex = /^(<(?:title>[\s\S]*?<\/title>|(?:meta|link)\b[^>]*\/?>)\s*)+/i;
    const match = appHtml.match(leadingTagRegex);
    if (match) {
      hoistedHeadTags.push(match[0].trim());
      appHtml = appHtml.slice(match[0].length);
    }

    const combinedHead = [headTags, ...hoistedHeadTags].filter(Boolean).join('\n    ');

    let html = template;
    if (combinedHead) {
      html = html.replace(
        /<!--app-head-start-->[\s\S]*?<!--app-head-end-->/,
        `<!--app-head-start-->\n    ${combinedHead}\n    <!--app-head-end-->`
      );
    }

    html = html
      .replace('<!--app-html-->', appHtml)
      .replace('<!--app-data-->', serializedDataTag);

    const outputPath =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.replace(/^\//, ''), 'index.html');

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, html, 'utf-8');
  }

  // 清理暫存 SSR 編譯目錄
  fs.rmSync(ssrDir, { recursive: true, force: true });

  console.log(`[prerender] 成功預渲染 ${allRoutes.length} 個靜態 HTML 頁面：`);
  for (const r of allRoutes) {
    console.log(`  ✓ ${r}`);
  }
}

main().catch((err) => {
  console.error('[prerender] 預渲染失敗：', err);
  process.exit(1);
});
