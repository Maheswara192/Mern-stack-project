import fs from "node:fs";
import { chromium } from "playwright";

const outputDirectory = "docs/screenshots";
fs.mkdirSync(outputDirectory, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });

await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await page.screenshot({ path: `${outputDirectory}/dashboard.png`, fullPage: true });

await page.getByRole("button", { name: "+ New incident" }).click();
await page.screenshot({ path: `${outputDirectory}/create-modal.png`, fullPage: true });
await page.getByRole("button", { name: "Close" }).click();

await page.getByText("Checkout API elevated 5xx responses", { exact: true }).click();
await page.waitForSelector('[aria-label="Incident detail"]');
await page.screenshot({ path: `${outputDirectory}/incident-detail.png`, fullPage: true });
await page.getByRole("button", { name: "Close" }).click();

const testOutput = fs.readFileSync("docs/test-output.txt", "utf8");
await page.setContent(`
  <!doctype html>
  <html>
    <head>
      <meta charset="utf-8">
      <title>IncidentPulse Test Output</title>
      <style>
        body { margin: 0; background: #080f1a; color: #dce7f5; font-family: ui-monospace, monospace; }
        main { max-width: 1100px; margin: 48px auto; padding: 32px; border: 1px solid #26364a; border-radius: 12px; background: #0d1623; }
        h1 { font-family: Inter, sans-serif; margin-top: 0; }
        pre { white-space: pre-wrap; line-height: 1.7; }
      </style>
    </head>
    <body><main><h1>IncidentPulse Backend Verification</h1><pre>${testOutput.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</pre></main></body>
  </html>
`);
await page.screenshot({ path: `${outputDirectory}/passing-tests.png`, fullPage: true });

await browser.close();
console.log("Captured 4 screenshots in docs/screenshots.");
