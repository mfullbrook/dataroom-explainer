// QA: load the page once in still mode, render chosen times, save PNGs. Also dumps console errors, boot time and sound cues.
import puppeteer from "/Users/mark/.npm/_npx/8003d8991b0d346b/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js";
import fs from "fs"; import path from "path";
const [,, outDir, timesArg, extra] = process.argv;
const times = timesArg.split(",").map(Number);
fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--window-size=1920,1080", "--hide-scrollbars", "--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
const errs = [];
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errs.push(m.type() + ": " + m.text()); });
page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
const url = "file://" + path.resolve("index.html") + "?still=1" + (extra || "");
await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
await page.waitForFunction("window.__ready === true", { timeout: 60000 }).catch(() => errs.push("never ready"));
const info = await page.evaluate(() => ({ boot: window.DR && DR.bootMs, cues: window.DR_CUES || [], tweens: DR && DR.tl ? DR.tl.getChildren(true, true, false).length : 0 }));
fs.writeFileSync(path.join(outDir, "cues.json"), JSON.stringify(info.cues, null, 1));
for (const t of times) {
  await page.evaluate((t) => { DR.render(t, true); }, t);
  await new Promise((r) => setTimeout(r, 60));
  await page.screenshot({ path: path.join(outDir, `t${t.toFixed(2).padStart(6, "0")}.png`) });
}
console.log(JSON.stringify({ boot: info.boot, tweens: info.tweens, cues: info.cues.length, errs: errs.slice(0, 20) }, null, 1));
await browser.close();
