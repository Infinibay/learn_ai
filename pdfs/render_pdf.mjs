#!/usr/bin/env node
/**
 * Render printable HTML sheets in pdfs/src/*.html to crisp A4 PDFs in pdfs/*.pdf
 * using the cached chrome-headless-shell via native WebSocket CDP (zero dependencies).
 *
 * Usage:
 *   node pdfs/render_pdf.mjs parte-01-calculo [--preview]
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

function findChromium() {
  const cacheRoot = "/home/andres/.cache/ms-playwright";
  if (fs.existsSync(cacheRoot)) {
    const dirs = fs.readdirSync(cacheRoot).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse();
    for (const d of dirs) {
      const cand = path.join(cacheRoot, d, "chrome-headless-shell-linux64", "chrome-headless-shell");
      if (fs.existsSync(cand)) return cand;
    }
  }
  throw new Error("chrome-headless-shell not found under /home/andres/.cache/ms-playwright");
}

class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener("open", () => resolve());
      this.ws.addEventListener("error", (e) => reject(new Error(e?.message || "WS error")));
      this.ws.addEventListener("message", (evt) => {
        const msg = JSON.parse(String(evt.data));
        if (msg.id !== undefined && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          else resolve(msg.result);
        }
      });
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function waitForJson(url, timeoutMs = 10000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  const args = process.argv.slice(2);
  const preview = args.includes("--preview");
  const names = args.filter((a) => !a.startsWith("--"));
  if (names.length === 0) {
    console.error("Usage: node pdfs/render_pdf.mjs <name> [--preview]");
    process.exit(1);
  }

  const chromeBin = findChromium();
  const port = 9333 + Math.floor(Math.random() * 500);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "aimaths-pdf-"));

  const proc = spawn(chromeBin, [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${tmpDir}`,
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--headless=new",
    "about:blank",
  ], { stdio: "ignore" });

  try {
    const targets = await waitForJson(`http://127.0.0.1:${port}/json/list`);
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    const cdp = new CDP(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 794,
      height: 1123,
      deviceScaleFactor: 2,
      mobile: false,
    });

    for (const name of names) {
      const htmlPath = path.join(ROOT_DIR, "pdfs", "src", `${name}.html`);
      if (!fs.existsSync(htmlPath)) throw new Error(`Missing ${htmlPath}`);
      const url = `http://localhost:8000/pdfs/src/${name}.html`;
      await cdp.send("Page.navigate", { url });
      // Wait for KaTeX + fonts
      await new Promise((r) => setTimeout(r, 900));

      const pdfRes = await cdp.send("Page.printToPDF", {
        printBackground: true,
        preferCSSPageSize: true,
        marginTop: 0,
        marginBottom: 0,
        marginLeft: 0,
        marginRight: 0,
      });
      const outPdf = path.join(ROOT_DIR, "pdfs", `${name}.pdf`);
      fs.writeFileSync(outPdf, Buffer.from(pdfRes.data, "base64"));
      console.log(`Generated ${outPdf} (${(fs.statSync(outPdf).size / 1024).toFixed(1)} KB)`);

      if (preview) {
        await cdp.send("Emulation.setEmulatedMedia", { media: "print" });
        for (let p = 1; p <= 2; p++) {
          await cdp.send("Runtime.evaluate", {
            expression: `document.querySelector('#page-${p}')?.scrollIntoView({behavior:'instant'})`,
          });
          await new Promise((r) => setTimeout(r, 200));
          const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
          const outPng = path.join(tmpDir, `${name}-p${p}.png`);
          fs.writeFileSync(outPng, Buffer.from(shot.data, "base64"));
          console.log(`Preview: ${outPng}`);
        }
      }
    }

    cdp.close();
  } finally {
    proc.kill("SIGKILL");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
