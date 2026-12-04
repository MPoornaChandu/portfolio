import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import ts from "typescript";

// Reuse the portfolio's project metadata on Node versions that lack native TypeScript imports.
const dataSource = await readFile(new URL("../data/projects.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(dataSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { projects } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
const output = fileURLToPath(new URL("../public/projects/", import.meta.url));
const viewport = { width: 1440, height: 900 };

async function launch() {
  if (process.env.PLAYWRIGHT_CHANNEL) return chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
  try {
    return await chromium.launch();
  } catch (error) {
    if (!String(error).includes("Executable doesn't exist")) throw error;
    return chromium.launch({ channel: "chrome" });
  }
}

async function openDemo(page, project) {
  const timeout = 60_000;
  const response = await page.goto(project.liveUrl, { waitUntil: "domcontentloaded", timeout });
  if (!response?.ok()) throw new Error(`HTTP ${response?.status() ?? "unavailable"}`);

  if (project.slug === "trademind-ai") {
    await page.getByText(/TradeMind AI/i).first().waitFor({ state: "visible", timeout });
    const market = page.getByText("Market summary", { exact: true });
    const error = page.getByText(/could not load analysis/i).first();
    const result = market.or(error).first();
    await result.waitFor({ state: "visible", timeout }).catch(() => {});

    if (await error.isVisible()) {
      const example = page.getByRole("button", { name: "TCS.NS", exact: true }).first();
      if (await example.isVisible()) {
        await example.click();
        await result.waitFor({ state: "visible", timeout }).catch(() => {});
      }
    }

    if (await market.isVisible()) {
      await page.evaluate(() => window.scrollTo(0, 70));
    } else {
      process.stdout.write("TradeMind market data is unavailable; using the dashboard landing view.\n");
    }
  } else if (project.slug === "eagle-box-cricket") {
    const publicUrl = new URL("/live-score", project.liveUrl);
    try {
      const publicPage = await page.goto(publicUrl.href, { waitUntil: "domcontentloaded", timeout: 20_000 });
      if (!publicPage?.ok()) throw new Error("The public scoreboard is unavailable");
      const standings = page.getByRole("link", { name: "Points Table", exact: true }).first();
      await standings.click({ timeout: 10_000 });
      await page.waitForURL((url) => url.pathname !== publicUrl.pathname, { timeout: 10_000 });
    } catch {
      await page.goto(project.liveUrl, { waitUntil: "domcontentloaded", timeout });
    }
  } else {
    await page.getByRole("heading").first().waitFor({ state: "visible", timeout: 12_000 }).catch(() => {});
  }

  await page.waitForLoadState("load", { timeout: 10_000 }).catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 4_000 }).catch(() => {});
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 4_000))]));
  const visibleText = (await page.locator("body").innerText()).trim();
  if (visibleText.length < 65 || /deployment_not_found|this deployment is paused|application error: a client-side exception/i.test(visibleText)) {
    throw new Error("The public demo did not render usable content");
  }
}

async function openTerminal(page) {
  await page.setContent(`<!doctype html>
    <html lang="en"><meta charset="utf-8"><title>Jarvis-X terminal illustration</title>
    <style>
      *{box-sizing:border-box} body{margin:0;display:grid;place-items:center;min-height:100vh;color:#ededf0;background:radial-gradient(ellipse at 52% 38%,#26282a 0%,#141517 45%,#09090a 78%);font-family:Consolas,'Courier New',monospace}
      main{width:1040px;border:1px solid #3c3f3c;background:#101113;box-shadow:0 40px 105px #000a}
      header{display:flex;justify-content:space-between;padding:24px 34px;border-bottom:1px solid #303230;background:#191a1b;font-size:16px;color:#a9aca5;letter-spacing:.09em}
      header span:first-child{color:#c8ff3d} .panel{display:grid;gap:24px;padding:48px 56px 54px}
      h1{margin:0;font-size:94px;line-height:1;letter-spacing:-.085em;color:#f3f3f4} p{margin:0;color:#a9aca5;font-size:20px}
      .console{margin-top:8px;padding:25px 30px 30px;border:1px solid #303230;background:#0a0a0b;font-size:19px;line-height:1.8}
      .prompt,.ok{color:#c8ff3d} .status{display:grid;grid-template-columns:148px 1fr;color:#bfc5bc} .command{padding-bottom:12px;color:#f0f0ee}
      footer{margin-top:4px;color:#a9aca5;font-size:14px;letter-spacing:.08em;text-transform:uppercase}
    </style><main>
      <header><span>● &nbsp; LOCAL TERMINAL</span><span>BROWSER AUTOMATION</span></header>
      <div class="panel"><h1>Jarvis-X<span class="prompt">_</span></h1><p>Python · Playwright · Chromium</p>
      <div class="console"><div class="command"><span class="prompt">jarvis-x ❯</span> test https://example.com</div>
        <div class="status"><span class="ok">[browser]</span><span>Open page and capture title and URL</span></div>
        <div class="status"><span class="ok">[inspect]</span><span>Read visible text, links, and buttons</span></div>
        <div class="status"><span class="ok">[outputs]</span><span>Screenshot · Markdown report · JSON report</span></div>
      </div><footer>Illustrative terminal preview</footer></div>
    </main></html>`);
}

async function capture(browser, project) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: "reduce" });
  try {
    if (project.liveUrl) await openDemo(page, project);
    else await openTerminal(page);

    const buffer = await page.screenshot({ animations: "disabled", scale: "css", timeout: 15_000 });
    await sharp(buffer).webp({ quality: 86 }).toFile(join(output, `${project.slug}.webp`));
    process.stdout.write(`Captured ${project.slug}${project.liveUrl ? ` from ${page.url()}` : " (terminal illustration)"}\n`);
  } finally {
    await page.close();
  }
}

const requested = process.argv.slice(2);
const queue = requested.length ? projects.filter(({ slug }) => requested.includes(slug)) : projects;
if (requested.some((slug) => !queue.some((project) => project.slug === slug))) throw new Error("Unknown project slug");

await mkdir(output, { recursive: true });
const browser = await launch();
try {
  for (let index = 0; index < queue.length; index += 3) {
    const batch = queue.slice(index, index + 3);
    const results = await Promise.allSettled(batch.map((project) => capture(browser, project)));
    for (const [i, result] of results.entries()) {
      if (result.status === "rejected") {
        process.stderr.write(`${batch[i].slug}: ${result.reason.message}\n`);
        process.exitCode = 1;
      }
    }
  }
} finally {
  await browser.close();
}
