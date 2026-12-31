import fs from "node:fs";
import { chromium } from "playwright";

const videoDirectory = "docs/video-output";
const testOutput = fs.readFileSync("docs/test-output.txt", "utf8")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;");

fs.mkdirSync(videoDirectory, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: {
    dir: videoDirectory,
    size: { width: 1280, height: 720 }
  }
});
const page = await context.newPage();
let demoIncidentId;

async function caption(text, seconds = 5) {
  await page.evaluate((value) => {
    let banner = document.getElementById("demo-caption");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "demo-caption";
      banner.style.cssText = [
        "position:fixed",
        "left:4%",
        "right:4%",
        "bottom:18px",
        "z-index:999999",
        "padding:14px 20px",
        "border:1px solid #4b6090",
        "border-radius:12px",
        "background:rgba(8,15,26,.96)",
        "color:#eef4ff",
        "font:600 18px/1.45 system-ui,sans-serif",
        "box-shadow:0 8px 32px rgba(0,0,0,.35)"
      ].join(";");
      document.body.appendChild(banner);
    }
    banner.textContent = value;
  }, text);
  await page.waitForTimeout(seconds * 1000);
}

try {
  await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
  await page.getByText("Checkout API elevated 5xx responses", { exact: true }).waitFor();
  await caption("IncidentPulse — a lightweight incident and postmortem tracker for engineering teams.", 6);
  await caption("The dashboard reads incident counts and average resolution time from MongoDB metrics.", 6);

  await page.getByRole("button", { name: "+ New incident" }).click();
  await caption("Create an incident with a clear title, impact description, service, and severity.", 4);
  await page.getByLabel("Title").fill("Demo: payment API latency");
  await page.getByLabel("Description").fill("Payment requests are timing out for a subset of customers.");
  await page.getByPlaceholder("checkout-api").fill("payments-api");
  await page.getByRole("button", { name: "Create incident" }).click();
  await page.getByText("Demo: payment API latency", { exact: true }).waitFor();
  const createdResponse = await fetch("http://localhost:5000/api/incidents?search=Demo%3A%20payment%20API%20latency&limit=100");
  const createdBody = await createdResponse.json();
  demoIncidentId = createdBody.data.find((incident) => incident.service === "payments-api")?._id;
  if (!demoIncidentId) {
    throw new Error("Could not locate the newly created demo incident.");
  }
  await caption("The new incident is saved and appears at the top of the list.", 6);

  await page.getByRole("row").filter({ hasText: "Demo: payment API latency" }).first().click();
  await page.getByRole("dialog", { name: "Incident detail" }).waitFor();
  await page.getByRole("button", { name: "→ Investigating" }).click();
  await caption("Status changes follow the server-side state machine.", 6);

  const incidentId = await page.locator(".drawer").getAttribute("data-incident-id");
  const currentId = incidentId || await page.evaluate(async () => {
    const response = await fetch("/api/incidents?search=Demo%3A%20payment%20API%20latency");
    const body = await response.json();
    return body.data[0]._id;
  });
  const transitionResponse = await page.evaluate(async (id) => {
    const response = await fetch(`/api/incidents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "open" })
    });
    return { status: response.status, body: await response.json() };
  }, currentId);
  await page.evaluate((result) => {
    const notice = document.createElement("div");
    notice.style.cssText = "position:fixed;top:20px;right:20px;z-index:999999;max-width:520px;padding:16px;border:1px solid #a74458;border-radius:10px;background:#28131c;color:#ffe2e8;font:14px/1.5 ui-monospace,monospace;white-space:pre-wrap;pointer-events:none";
    notice.textContent = `Actual API response: HTTP ${result.status}\\n${result.body.error.code}: ${result.body.error.message}`;
    document.body.appendChild(notice);
  }, transitionResponse);
  if (transitionResponse.status !== 409) {
    throw new Error(`Expected invalid transition to return 409, received ${transitionResponse.status}`);
  }
  await caption("An invalid transition is rejected by the API with HTTP 409 Conflict.", 8);

  await page.getByRole("button", { name: "→ Resolved" }).click();
  await page.getByRole("button", { name: "Resolve incident" }).click();
  await page.getByText("A rootCause summary of at least 10 characters is required.").waitFor();
  await caption("Resolution requires a root-cause summary; the UI blocks an empty submission.", 6);

  await page.locator(".resolve-panel textarea").fill("A connection pool timeout caused payment API latency.");
  await page.getByRole("button", { name: "Resolve incident" }).click();
  await page.getByText("Incident moved to Resolved.").waitFor();
  await caption("With a root cause, the server records resolution time and duration.", 7);

  await page.getByRole("button", { name: "Close" }).click();
  await page.getByText("Avg MTTR", { exact: true }).waitFor();
  await caption("The dashboard refreshes: open count drops and the average MTTR recalculates.", 7);

  await page.getByRole("row").filter({ hasText: "Demo: payment API latency" }).first().click();
  await page.locator('input[placeholder="Timeline update"]').fill("Payment latency returned to normal.");
  await page.locator('input[placeholder="Author name"]').fill("IncidentPulse Demo");
  await page.getByRole("button", { name: "Add update" }).click();
  await page.getByText("Payment latency returned to normal.").waitFor();
  await caption("Timeline entries retain their author and timestamp for incident context.", 6);

  await page.setContent(`
    <!doctype html><html><head><meta charset="utf-8"><title>IncidentPulse Tests</title>
    <style>
      body{margin:0;background:#080f1a;color:#dce7f5;font:16px ui-monospace,monospace}
      main{max-width:1000px;margin:56px auto;padding:32px;border:1px solid #26364a;border-radius:14px;background:#0d1623}
      h1{font:700 30px system-ui,sans-serif;margin:0 0 24px}pre{white-space:pre-wrap;line-height:1.7}
    </style></head><body><main><h1>Automated API verification</h1><pre>${testOutput}</pre></main></body></html>
  `);
  await caption("The backend integration suite covers nine API and business-rule scenarios.", 7);
  await caption("IncidentPulse — incidents, ownership context, and measurable reliability.", 14);
} finally {
  await context.close();
  await browser.close();
  if (demoIncidentId) {
    await fetch(`http://localhost:5000/api/incidents/${demoIncidentId}`, { method: "DELETE" });
  }
}

const videos = fs.readdirSync(videoDirectory).filter((name) => name.endsWith(".webm"));
const latestVideo = videos.map((name) => ({
  name,
  modified: fs.statSync(`${videoDirectory}/${name}`).mtimeMs
})).sort((left, right) => right.modified - left.modified)[0];

if (!latestVideo) {
  throw new Error("The browser recording was not generated.");
}

const target = "docs/incidentpulse-demo.webm";
fs.copyFileSync(`${videoDirectory}/${latestVideo.name}`, target);
for (const name of videos) {
  fs.unlinkSync(`${videoDirectory}/${name}`);
}
fs.rmdirSync(videoDirectory);
console.log(`Demo video saved to ${target}`);
