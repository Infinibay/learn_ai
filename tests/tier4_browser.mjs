#!/usr/bin/env node
/**
 * Tier 2 (Boundary & Interaction Probes) & Tier 4 (Full Browser Walkthrough)
 * Zero-dependency Node CDP driver using native WebSocket + fetch against cached chrome-headless-shell.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT_DIR = path.resolve(__dirname, "..");

const MILESTONE_CHAPTERS = {
  M1: ["01", "02", "03", "04", "05"],
  M2: ["06", "07", "08", "09", "10"],
  M3: ["11", "12", "13", "14"],
  M4: ["15", "16", "17", "18"],
  M5: ["19", "20", "21", "22"],
  M6: ["23", "24", "25", "26", "27", "28"],
};

function parseArgs(argv) {
  const opts = {
    rootDir: DEFAULT_ROOT_DIR,
    mode: "both",
    baseUrl: "http://localhost:8000",
    chapters: [],
    milestone: null,
    jsonOut: null,
    chromiumPath: null,
    tmpDir: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--root" && i + 1 < argv.length) opts.rootDir = path.resolve(argv[++i]);
    else if (a === "--mode" && i + 1 < argv.length) opts.mode = argv[++i];
    else if (a === "--base-url" && i + 1 < argv.length) opts.baseUrl = argv[++i].replace(/\/+$/, "");
    else if (a === "--chapter" && i + 1 < argv.length) opts.chapters.push(String(argv[++i]).padStart(2, "0"));
    else if (a === "--milestone" && i + 1 < argv.length) opts.milestone = argv[++i].toUpperCase();
    else if (a === "--json-out" && i + 1 < argv.length) opts.jsonOut = argv[++i];
    else if (a === "--chromium-path" && i + 1 < argv.length) opts.chromiumPath = argv[++i];
    else if (a === "--tmp-dir" && i + 1 < argv.length) opts.tmpDir = argv[++i];
  }
  return opts;
}

function findChromiumExecutable(explicitPath) {
  if (explicitPath && fs.existsSync(explicitPath)) return explicitPath;
  const fallback = "/home/andres/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell";
  const cacheRoot = "/home/andres/.cache/ms-playwright";
  if (fs.existsSync(cacheRoot)) {
    const dirs = fs.readdirSync(cacheRoot).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse();
    for (const d of dirs) {
      const cand = path.join(cacheRoot, d, "chrome-headless-shell-linux64", "chrome-headless-shell");
      if (fs.existsSync(cand)) return cand;
    }
  }
  if (fs.existsSync(fallback)) return fallback;
  throw new Error("Could not locate chrome-headless-shell binary under /home/andres/.cache/ms-playwright/");
}

function resolveTargetChapters(opts) {
  if (opts.chapters.length > 0) return opts.chapters;
  if (opts.milestone) {
    if (!MILESTONE_CHAPTERS[opts.milestone]) {
      throw new Error(`Unknown milestone: ${opts.milestone}`);
    }
    return MILESTONE_CHAPTERS[opts.milestone];
  }
  return Array.from({ length: 28 }, (_, i) => String(i + 1).padStart(2, "0"));
}

function findChapterFiles(rootDir, targetChapters) {
  const chapDir = path.join(rootDir, "chapters");
  const map = {};
  if (fs.existsSync(chapDir)) {
    const files = fs.readdirSync(chapDir).filter((f) => /^\d{2}-.*\.html$/.test(f)).sort();
    for (const f of files) {
      map[f.slice(0, 2)] = `chapters/${f}`;
    }
  }
  return targetChapters.map((id) => ({ id, file: map[id] || null }));
}

function isExternalFontUrl(url) {
  return url.startsWith("https://fonts.googleapis.com/") || url.startsWith("https://fonts.gstatic.com/");
}

function isLocalUrl(url, baseUrl) {
  return (
    url.startsWith(baseUrl) ||
    url.startsWith("http://localhost:") ||
    url.startsWith("http://127.0.0.1:")
  );
}

class CDPConnection {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.eventListeners = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      ws.addEventListener("open", () => resolve());
      ws.addEventListener("error", (err) => reject(new Error(`WebSocket error: ${err?.message || "unknown"}`)));
      ws.addEventListener("message", (evt) => {
        const msg = JSON.parse(String(evt.data));
        if (msg.id !== undefined) {
          const entry = this.pending.get(msg.id);
          if (entry) {
            this.pending.delete(msg.id);
            if (msg.error) entry.reject(new Error(`CDP ${entry.method}: ${msg.error.message}`));
            else entry.resolve(msg.result || {});
          }
        } else if (msg.method) {
          const key = `${msg.sessionId || ""}:${msg.method}`;
          const handlers = this.eventListeners.get(key) || [];
          for (const fn of handlers) {
            try { fn(msg.params || {}); } catch { /* ignore handler errors */ }
          }
        }
      });
    });
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout waiting for ${method}`));
        }
      }, 20000);
      this.pending.set(id, {
        method,
        resolve: (res) => { clearTimeout(timer); resolve(res); },
        reject: (err) => { clearTimeout(timer); reject(err); },
      });
      this.ws.send(JSON.stringify(payload));
    });
  }

  on(method, fn, sessionId = "") {
    const key = `${sessionId}:${method}`;
    if (!this.eventListeners.has(key)) this.eventListeners.set(key, []);
    this.eventListeners.get(key).push(fn);
  }

  off(method, fn, sessionId = "") {
    const key = `${sessionId}:${method}`;
    const list = this.eventListeners.get(key);
    if (!list) return;
    const filtered = list.filter((h) => h !== fn);
    if (filtered.length) this.eventListeners.set(key, filtered);
    else this.eventListeners.delete(key);
  }

  offAll(sessionId = "") {
    for (const key of Array.from(this.eventListeners.keys())) {
      if (key.startsWith(`${sessionId}:`)) this.eventListeners.delete(key);
    }
  }

  close() {
    for (const [, entry] of this.pending) {
      entry.reject(new Error("CDP connection closed"));
    }
    this.pending.clear();
    if (this.ws && this.ws.readyState <= 1) {
      try { this.ws.close(); } catch { /* ignore */ }
    }
  }
}

async function launchChromium(execPath, tmpBaseDir) {
  const base = tmpBaseDir || os.tmpdir();
  fs.mkdirSync(base, { recursive: true });
  const userDataDir = fs.mkdtempSync(path.join(base, "aimaths-cdp-"));

  const args = [
    "--headless",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-background-networking",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${userDataDir}`,
    "about:blank",
  ];

  const proc = spawn(execPath, args, { stdio: ["ignore", "pipe", "pipe"] });
  let stderrBuf = "";

  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timed out waiting for DevTools wsUrl. stderr=${stderrBuf}`)), 15000);
    const onData = (chunk) => {
      stderrBuf += chunk.toString("utf8");
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    };
    proc.stderr.on("data", onData);
    proc.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chromium exited early (${code}). stderr=${stderrBuf}`));
    });
  });

  const cdp = new CDPConnection(wsUrl);
  await cdp.connect();

  const cleanup = async () => {
    try { await cdp.send("Browser.close"); } catch { /* ignore */ }
    cdp.close();
    if (proc.exitCode === null && proc.signalCode === null) {
      proc.kill("SIGTERM");
      await new Promise((resolve) => {
        const t = setTimeout(() => {
          if (proc.exitCode === null && proc.signalCode === null) {
            try { proc.kill("SIGKILL"); } catch { /* ignore */ }
          }
          resolve();
        }, 2500);
        proc.once("exit", () => { clearTimeout(t); resolve(); });
      });
    }
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch { /* ignore */ }
  };

  return { proc, cdp, userDataDir, cleanup };
}

class PageSession {
  constructor(cdp, baseUrl) {
    this.cdp = cdp;
    this.baseUrl = baseUrl;
    this.sessionId = null;
    this.targetId = null;
    this.resetLogs();
  }

  resetLogs() {
    this.consoleErrors = [];
    this.pageErrors = [];
    this.httpErrors = [];
    this.failedRequests = [];
    this.loadedLocalUrls = new Set();
    this.reqUrls = new Map();
  }

  async init() {
    const { targetId } = await this.cdp.send("Target.createTarget", { url: "about:blank" });
    this.targetId = targetId;
    const { sessionId } = await this.cdp.send("Target.attachToTarget", { targetId, flatten: true });
    this.sessionId = sessionId;

    await this.cdp.send("Page.enable", {}, sessionId);
    await this.cdp.send("Runtime.enable", {}, sessionId);
    await this.cdp.send("Network.enable", {}, sessionId);
    await this.cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false,
    }, sessionId);

    // Offline interception for external Google Fonts
    await this.cdp.send("Fetch.enable", {
      patterns: [
        { urlPattern: "https://fonts.googleapis.com/*" },
        { urlPattern: "https://fonts.gstatic.com/*" },
      ],
    }, sessionId);

    this.cdp.on("Fetch.requestPaused", async (params) => {
      const url = params.request?.url || "";
      try {
        await this.cdp.send("Fetch.fulfillRequest", {
          requestId: params.requestId,
          responseCode: 200,
          responseHeaders: [
            { name: "Content-Type", value: url.includes("googleapis") ? "text/css" : "font/woff2" },
          ],
          body: "",
        }, sessionId);
      } catch {
        // Page may have navigated/closed
      }
    }, sessionId);

    this.cdp.on("Runtime.consoleAPICalled", (p) => {
      if (p.type === "error") {
        const msg = (p.args || []).map((a) => a.value ?? a.description ?? JSON.stringify(a)).join(" ");
        this.consoleErrors.push(msg);
      }
    }, sessionId);

    this.cdp.on("Runtime.exceptionThrown", (p) => {
      const desc = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || "Uncaught exception";
      this.pageErrors.push(desc);
    }, sessionId);

    this.cdp.on("Network.requestWillBeSent", (p) => {
      if (p.requestId && p.request?.url) {
        this.reqUrls.set(p.requestId, p.request.url);
      }
    }, sessionId);

    this.cdp.on("Network.responseReceived", (p) => {
      const url = p.response?.url || "";
      const status = p.response?.status || 0;
      if (isExternalFontUrl(url)) return;
      if (isLocalUrl(url, this.baseUrl)) {
        this.loadedLocalUrls.add(url);
        if (status >= 400 || status === 0) {
          this.httpErrors.push({ url, status });
        }
      }
    }, sessionId);

    this.cdp.on("Network.loadingFailed", (p) => {
      const url = this.reqUrls.get(p.requestId) || "";
      if (isExternalFontUrl(url)) return;
      if (p.canceled) return;
      this.failedRequests.push({ url, errorText: p.errorText || "loadingFailed" });
    }, sessionId);
  }

  async eval(expression) {
    const res = await this.cdp.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    }, this.sessionId);
    if (res.exceptionDetails) {
      throw new Error(`Eval exception: ${res.exceptionDetails.exception?.description || res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }

  async navigate(url, waitForDeck = false) {
    this.resetLogs();
    let loadFired = false;
    const onLoad = () => { loadFired = true; };
    this.cdp.on("Page.loadEventFired", onLoad, this.sessionId);
    try {
      await this.cdp.send("Page.navigate", { url }, this.sessionId);

      const deadline = Date.now() + 15000;
      while (!loadFired && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 25));
      }
      if (!loadFired) throw new Error(`Timed out waiting for Page.loadEventFired on ${url}`);
    } finally {
      this.cdp.off("Page.loadEventFired", onLoad, this.sessionId);
    }

    const mainDocFailed = this.httpErrors.some((e) => e.url === url && e.status >= 400);
    const deckFailed = this.httpErrors.some((e) => /\/js\/deck\.js(?:[?#]|$)/.test(e.url) && e.status >= 400);
    if (waitForDeck && !mainDocFailed && !deckFailed) {
      const readyDeadline = Date.now() + 10000;
      while (Date.now() < readyDeadline) {
        const ok = await this.eval(`Boolean(window.AIMDeck && window.AIMDeck.goTo && document.querySelector("#slide-counter")?.textContent.includes("/"))`);
        if (ok) break;
        await new Promise((r) => setTimeout(r, 25));
      }
    }
    await new Promise((r) => setTimeout(r, 60));
  }

  async keyPress(key, code, windowsVirtualKeyCode) {
    await this.cdp.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key,
      code,
      windowsVirtualKeyCode,
      nativeVirtualKeyCode: windowsVirtualKeyCode,
    }, this.sessionId);
    await this.cdp.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key,
      code,
      windowsVirtualKeyCode,
      nativeVirtualKeyCode: windowsVirtualKeyCode,
    }, this.sessionId);
    await new Promise((r) => setTimeout(r, 20));
  }

  async resize(width, height) {
    await this.cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 500,
    }, this.sessionId);
    await this.eval(`window.dispatchEvent(new Event("resize"))`);
    await new Promise((r) => setTimeout(r, 40));
  }

  async checkMathState(scopeToActiveSlide = true) {
    return await this.eval(`(() => {
      const root = ${scopeToActiveSlide ? '(document.querySelector("section.slide.active") || document.body)' : 'document.body'};
      const katexErrorsSet = new Set();
      for (const e of root.querySelectorAll(".katex-error")) {
        const txt = e.textContent.trim().slice(0, 80);
        if (txt) katexErrorsSet.add(txt);
      }
      for (const e of root.querySelectorAll('.katex [mathcolor="#cc0000"]')) {
        const txt = e.textContent.trim().slice(0, 80);
        if (txt) katexErrorsSet.add(txt);
      }
      for (const e of root.querySelectorAll(".katex .mord.text")) {
        const color = (e.style && e.style.color ? e.style.color : "").replace(/\\s+/g, " ").toLowerCase();
        if (color === "rgb(204, 0, 0)" || color === "#cc0000" || color === "#c00") {
          const txt = e.textContent.trim().slice(0, 80);
          if (txt.startsWith("\\\\") || /parse\\s*error|katex|undefined\\s+control\\s+sequence|expected/i.test(txt)) {
            katexErrorsSet.add(txt);
          }
        }
      }
      const katexErrors = Array.from(katexErrorsSet);
      const rawMathHits = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          let el = node.parentElement;
          while (el) {
            const tag = el.tagName;
            if (tag === "SCRIPT" || tag === "STYLE" || tag === "PRE" || tag === "CODE" || tag === "TEXTAREA" || tag === "NOSCRIPT") {
              return NodeFilter.FILTER_REJECT;
            }
            if (el.classList && (el.classList.contains("katex") || el.classList.contains("katex-display"))) {
              return NodeFilter.FILTER_REJECT;
            }
            el = el.parentElement;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const mathRe = /\\$\\$[\\s\\S]+?\\$\\$|\\\\\\([\\s\\S]+?\\\\\\)|(?<!\\\\)\\$[^$\\n]{1,160}(?<!\\\\)\\$/;
      let n;
      while ((n = walker.nextNode())) {
        const txt = n.nodeValue || "";
        const m = txt.match(mathRe);
        if (m) {
          rawMathHits.push(m[0].slice(0, 80));
        }
      }
      return { katexErrors, rawMathHits };
    })()`);
  }

  async close() {
    if (this.sessionId) {
      this.cdp.offAll(this.sessionId);
    }
    if (this.targetId) {
      try { await this.cdp.send("Target.closeTarget", { targetId: this.targetId }); } catch { /* ignore */ }
    }
  }
}

async function runTier2IndexStorageProbes(page, baseUrl) {
  const issues = [];
  const indexUrl = `${baseUrl}/index.html`;

  // Probe 1: Corrupted JSON in localStorage("aimaths-deck-v2")
  await page.navigate(indexUrl, false);
  await page.eval(`localStorage.setItem("aimaths-deck-v2", "{not valid json!!!")`);
  await page.navigate(indexUrl, false);
  const resCorrupt = await page.eval(`({ tiles: document.querySelectorAll(".ch-tile").length })`);
  if (resCorrupt.tiles !== 28) issues.push(`Corrupted localStorage: expected 28 .ch-tile cards, got ${resCorrupt.tiles}`);
  if (page.consoleErrors.length) issues.push(`Corrupted localStorage console errors: ${page.consoleErrors.join(" | ")}`);
  if (page.pageErrors.length) issues.push(`Corrupted localStorage page errors: ${page.pageErrors.join(" | ")}`);

  // Probe 2: Missing chapter entry
  await page.eval(`localStorage.setItem("aimaths-deck-v2", "{}")`);
  await page.navigate(indexUrl, false);
  const resEmpty = await page.eval(`({
    tiles: document.querySelectorAll(".ch-tile").length,
    cta: document.getElementById("hero-cta")?.textContent?.trim() || ""
  })`);
  if (resEmpty.tiles !== 28) issues.push(`Empty localStorage: expected 28 .ch-tile cards, got ${resEmpty.tiles}`);
  if (!resEmpty.cta.includes("Empezar")) issues.push(`Empty localStorage: expected CTA 'Empezar', got ${resEmpty.cta}`);

  // Probe 3: done: true rendering on index.html
  await page.eval(`localStorage.setItem("aimaths-deck-v2", JSON.stringify({"01": {"slide": 11, "visited": [0, 11], "done": true}}))`);
  await page.navigate(indexUrl, false);
  const firstBadge = await page.eval(`document.querySelector(".ch-tile .badge")?.textContent?.trim() || ""`);
  if (firstBadge !== "✓ Completado") {
    issues.push(`done:true localStorage: expected first tile badge '✓ Completado', got '${firstBadge}'`);
  }
  await page.eval(`localStorage.removeItem("aimaths-deck-v2")`);
  return { passed: issues.length === 0, issues };
}

async function runTier2ChapterProbe(page, baseUrl, ch) {
  const issues = [];
  if (!ch.file) {
    return { passed: false, issues: [`Missing chapter HTML file for ${ch.id}`] };
  }
  const url = `${baseUrl}/${ch.file}`;
  await page.navigate(`${baseUrl}/index.html`, false);
  await page.eval(`localStorage.removeItem("aimaths-deck-v2")`);
  await page.navigate(url, true);

  const preCheck = await page.eval(`({
    hasDockNext: Boolean(document.getElementById("dock-next")),
    hasDockPrev: Boolean(document.getElementById("dock-prev")),
    hasBtnIndex: Boolean(document.getElementById("btn-index")),
    slideCount: document.querySelectorAll("section.slide").length,
    hasAIMDeck: Boolean(window.AIMDeck && typeof window.AIMDeck.goTo === "function")
  })`);
  if (page.httpErrors.length) issues.push(`Local HTTP errors: ${JSON.stringify(page.httpErrors)}`);
  if (page.failedRequests.length) issues.push(`Failed requests: ${JSON.stringify(page.failedRequests)}`);
  if (!preCheck.hasDockNext || !preCheck.hasDockPrev || !preCheck.hasBtnIndex || preCheck.slideCount === 0 || !preCheck.hasAIMDeck) {
    if (!preCheck.hasDockNext || !preCheck.hasDockPrev || !preCheck.hasBtnIndex || preCheck.slideCount === 0) {
      issues.push(`Chapter page ${ch.file} missing required deck DOM (#dock-next, #dock-prev, #btn-index, section.slide)`);
    }
    if (!preCheck.hasAIMDeck) {
      issues.push(`Chapter page ${ch.file} failed to initialize window.AIMDeck.goTo (deck.js missing or init error)`);
    }
    if (page.consoleErrors.length) issues.push(`Console errors: ${page.consoleErrors.join(" | ")}`);
    if (page.pageErrors.length) issues.push(`Uncaught page errors: ${page.pageErrors.join(" | ")}`);
    return { passed: false, issues: Array.from(new Set(issues)) };
  }

  // Initial state checks
  const initInfo = await page.eval(`(() => {
    const slides = document.querySelectorAll("section.slide");
    return {
      slideCount: slides.length,
      counter: document.getElementById("slide-counter")?.textContent?.trim() || "",
      prevDisabled: Boolean(document.getElementById("dock-prev")?.disabled),
      nextText: document.getElementById("dock-next")?.textContent?.trim() || "",
      hash: location.hash,
      maxStep0: Math.max(0, ...Array.from(slides[0]?.querySelectorAll("[data-step]") || []).map(e => +e.dataset.step || 0)),
      dotsOn: document.querySelectorAll("#step-dots span.on").length
    };
  })()`);

  if (!initInfo.prevDisabled) issues.push(`Initial #dock-prev should be disabled`);
  if (!initInfo.counter.startsWith("01 / ")) issues.push(`Initial #slide-counter expected '01 / ...', got '${initInfo.counter}'`);
  if (initInfo.hash !== "#s=1") issues.push(`Initial hash expected '#s=1', got '${initInfo.hash}'`);
  if (initInfo.maxStep0 > 0 && initInfo.nextText !== "Siguiente paso →") {
    issues.push(`Slide 1 has steps (${initInfo.maxStep0}) but #dock-next='${initInfo.nextText}'`);
  }
  if (initInfo.maxStep0 > 0 && initInfo.dotsOn !== 1) {
    issues.push(`Slide 1 initial #step-dots span.on expected 1, got ${initInfo.dotsOn}`);
  }

  // Rapid forward progression from first -> last slide (stop right at last slide & max step without triggering ../index.html redirect)
  let guard = 0;
  while (guard < 300) {
    const state = await page.eval(`(() => {
      const btnNext = document.getElementById("dock-next");
      const txt = btnNext?.textContent?.trim() || "";
      return {
        txt,
        counter: document.getElementById("slide-counter")?.textContent?.trim() || "",
        dotsOn: document.querySelectorAll("#step-dots span.on").length,
        dotsAll: document.querySelectorAll("#step-dots span").length,
      };
    })()`);
    if (state.txt === "✓ Capítulo completo") break;
    await page.eval(`document.getElementById("dock-next").click()`);
    guard++;
  }
  if (guard >= 300) issues.push("Navigation guard exceeded 300 clicks before reaching end of chapter");

  const endInfo = await page.eval(`({
    counter: document.getElementById("slide-counter")?.textContent?.trim() || "",
    hash: location.hash,
    nextText: document.getElementById("dock-next")?.textContent?.trim() || "",
    prevDisabled: Boolean(document.getElementById("dock-prev")?.disabled)
  })`);
  const expectedLastHash = `#s=${initInfo.slideCount}`;
  if (endInfo.hash !== expectedLastHash) issues.push(`End hash expected '${expectedLastHash}', got '${endInfo.hash}'`);
  if (endInfo.nextText !== "✓ Capítulo completo") issues.push(`End #dock-next expected '✓ Capítulo completo', got '${endInfo.nextText}'`);
  if (endInfo.prevDisabled) issues.push(`End #dock-prev should not be disabled`);

  // Step-back via ArrowLeft all the way back to slide 1 step 0
  let backGuard = 0;
  while (backGuard < 300) {
    const isAtStart = await page.eval(`Boolean(document.getElementById("dock-prev")?.disabled)`);
    if (isAtStart) break;
    await page.keyPress("ArrowLeft", "ArrowLeft", 37);
    backGuard++;
  }
  if (backGuard >= 300) issues.push("ArrowLeft back-navigation guard exceeded 300 steps");
  const backStartInfo = await page.eval(`({
    hash: location.hash,
    counter: document.getElementById("slide-counter")?.textContent?.trim() || "",
  })`);
  if (backStartInfo.hash !== "#s=1") issues.push(`After ArrowLeft to start, expected '#s=1', got '${backStartInfo.hash}'`);

  // Interactive controls & dynamic KaTeX across every slide
  const mathIssues = [];
  for (let i = 0; i < initInfo.slideCount; i++) {
    await page.eval(`window.AIMDeck.goTo(${i}, "end", true)`);
    await new Promise((r) => setTimeout(r, 20));

    // Check KaTeX right after entering slide
    const m0 = await page.checkMathState();
    if (m0.katexErrors.length) mathIssues.push(`slide-${i + 1}: .katex-error: ${m0.katexErrors.join("; ")}`);
    if (m0.rawMathHits.length) mathIssues.push(`slide-${i + 1}: unrendered math: ${m0.rawMathHits.join("; ")}`);

    // Exercise range sliders at min / max / mid (check math state after every sample before restoring orig)
    const sliderCount = await page.eval(`document.querySelectorAll('#slide-${i + 1} input[type="range"]').length`);
    for (let si = 0; si < sliderCount; si++) {
      const sMeta = await page.eval(`(() => {
        const el = document.querySelectorAll('#slide-${i + 1} input[type="range"]')[${si}];
        if (!el) return null;
        const mn = parseFloat(el.min || "0");
        const mx = parseFloat(el.max || "10");
        const mid = (mn + mx) / 2;
        return { orig: el.value, samples: [String(mn), String(mx), String(mid)] };
      })()`);
      if (!sMeta) continue;
      for (const v of sMeta.samples) {
        await page.eval(`((val) => {
          const el = document.querySelectorAll('#slide-${i + 1} input[type="range"]')[${si}];
          if (!el) return;
          el.value = val;
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        })(${JSON.stringify(v)})`);
        const mSlider = await page.checkMathState();
        if (mSlider.katexErrors.length) mathIssues.push(`slide-${i + 1} slider[${si}]: .katex-error: ${mSlider.katexErrors.join("; ")}`);
        if (mSlider.rawMathHits.length) mathIssues.push(`slide-${i + 1} slider[${si}]: unrendered math: ${mSlider.rawMathHits.join("; ")}`);
      }
      await page.eval(`((val) => {
        const el = document.querySelectorAll('#slide-${i + 1} input[type="range"]')[${si}];
        if (!el) return;
        el.value = val;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      })(${JSON.stringify(sMeta.orig)})`);
      const mSliderOrig = await page.checkMathState();
      if (mSliderOrig.katexErrors.length) mathIssues.push(`slide-${i + 1} slider[${si}]: .katex-error: ${mSliderOrig.katexErrors.join("; ")}`);
      if (mSliderOrig.rawMathHits.length) mathIssues.push(`slide-${i + 1} slider[${si}]: unrendered math: ${mSliderOrig.rawMathHits.join("; ")}`);
    }

    // Exercise interactive buttons/pills on slide (excluding navigation AIMDeck.next() buttons)
    const btnCount = await page.eval(`(() => {
      const s = document.getElementById("slide-${i + 1}");
      if (!s) return 0;
      const btns = Array.from(s.querySelectorAll("button, .arch-node, .word-pill, .sym-btn, .paper-sec-btn, .doc-btn"));
      return btns.filter(b => {
        const oc = b.getAttribute("onclick") || "";
        return !oc.includes("AIMDeck.next") && !oc.includes("location.href");
      }).length;
    })()`);
    for (let bi = 0; bi < btnCount; bi++) {
      await page.eval(`(() => {
        const s = document.getElementById("slide-${i + 1}");
        const btns = Array.from(s.querySelectorAll("button, .arch-node, .word-pill, .sym-btn, .paper-sec-btn, .doc-btn")).filter(b => {
          const oc = b.getAttribute("onclick") || "";
          return !oc.includes("AIMDeck.next") && !oc.includes("location.href");
        });
        if (btns[${bi}]) btns[${bi}].click();
      })()`);
      await new Promise((r) => setTimeout(r, 15));
      const mBtn = await page.checkMathState();
      if (mBtn.katexErrors.length) mathIssues.push(`slide-${i + 1} btn[${bi}]: .katex-error: ${mBtn.katexErrors.join("; ")}`);
      if (mBtn.rawMathHits.length) mathIssues.push(`slide-${i + 1} btn[${bi}]: unrendered math: ${mBtn.rawMathHits.join("; ")}`);
    }

    // Exercise generic text / number inputs safely on slide (check math state after every sample before restoring orig)
    const textInputCount = await page.eval(`document.querySelectorAll('#slide-${i + 1} input[type="text"], #slide-${i + 1} input[type="number"], #slide-${i + 1} input:not([type])').length`);
    for (let ti = 0; ti < textInputCount; ti++) {
      const iMeta = await page.eval(`(() => {
        const els = document.querySelectorAll('#slide-${i + 1} input[type="text"], #slide-${i + 1} input[type="number"], #slide-${i + 1} input:not([type])');
        const el = els[${ti}];
        if (!el) return null;
        const orig = el.value;
        const itype = (el.getAttribute("type") || "text").toLowerCase();
        const samples = itype === "number"
          ? [el.min || "0", el.max || "10", "1"]
          : ["", "Hola mundo 🧠", "x".repeat(400)];
        return { orig, samples: samples.map(String) };
      })()`);
      if (!iMeta) continue;
      for (const v of iMeta.samples) {
        await page.eval(`((val) => {
          const els = document.querySelectorAll('#slide-${i + 1} input[type="text"], #slide-${i + 1} input[type="number"], #slide-${i + 1} input:not([type])');
          const el = els[${ti}];
          if (!el) return;
          el.value = val;
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        })(${JSON.stringify(v)})`);
        const mInp = await page.checkMathState();
        if (mInp.katexErrors.length) mathIssues.push(`slide-${i + 1} input[${ti}]: .katex-error: ${mInp.katexErrors.join("; ")}`);
        if (mInp.rawMathHits.length) mathIssues.push(`slide-${i + 1} input[${ti}]: unrendered math: ${mInp.rawMathHits.join("; ")}`);
      }
      await page.eval(`((val) => {
        const els = document.querySelectorAll('#slide-${i + 1} input[type="text"], #slide-${i + 1} input[type="number"], #slide-${i + 1} input:not([type])');
        const el = els[${ti}];
        if (!el) return;
        el.value = val;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      })(${JSON.stringify(iMeta.orig)})`);
      const mInpOrig = await page.checkMathState();
      if (mInpOrig.katexErrors.length) mathIssues.push(`slide-${i + 1} input[${ti}]: .katex-error: ${mInpOrig.katexErrors.join("; ")}`);
      if (mInpOrig.rawMathHits.length) mathIssues.push(`slide-${i + 1} input[${ti}]: unrendered math: ${mInpOrig.rawMathHits.join("; ")}`);
    }
  }

  // Cap. 19 #c19-s4-input edge strings (check math state after every sample before restoring orig)
  if (ch.id === "19") {
    const c19Meta = await page.eval(`(() => {
      const inp = document.getElementById("c19-s4-input");
      if (!inp) return null;
      const slideEl = inp.closest("section.slide");
      const allSlides = Array.from(document.querySelectorAll("section.slide"));
      const slideIdx = slideEl ? allSlides.indexOf(slideEl) : -1;
      return { orig: inp.value, slideIdx };
    })()`);
    if (!c19Meta) {
      issues.push("Missing #c19-s4-input");
    } else {
      if (c19Meta.slideIdx >= 0) {
        await page.eval(`window.AIMDeck.goTo(${c19Meta.slideIdx}, "end", true)`);
        await new Promise((r) => setTimeout(r, 20));
      }
      for (const val of ["", "Hola mundo 🧠", "x".repeat(400)]) {
        await page.eval(`((v) => {
          const inp = document.getElementById("c19-s4-input");
          if (!inp) return;
          inp.value = v;
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
        })(${JSON.stringify(val)})`);
        const m19 = await page.checkMathState();
        if (m19.katexErrors.length) mathIssues.push(`c19-s4-input: .katex-error: ${m19.katexErrors.join("; ")}`);
        if (m19.rawMathHits.length) mathIssues.push(`c19-s4-input: unrendered math: ${m19.rawMathHits.join("; ")}`);
      }
      await page.eval(`((v) => {
        const inp = document.getElementById("c19-s4-input");
        if (!inp) return;
        inp.value = v;
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      })(${JSON.stringify(c19Meta.orig)})`);
      const m19Orig = await page.checkMathState();
      if (m19Orig.katexErrors.length) mathIssues.push(`c19-s4-input: .katex-error: ${m19Orig.katexErrors.join("; ")}`);
      if (m19Orig.rawMathHits.length) mathIssues.push(`c19-s4-input: unrendered math: ${m19Orig.rawMathHits.join("; ")}`);
    }
  }

  if (mathIssues.length) {
    // Deduplicate identical messages
    for (const mi of Array.from(new Set(mathIssues))) issues.push(mi);
  }

  // Window resize probe (1280x800 -> 375x667 -> 1280x800) + canvas dimension checks
  await page.resize(375, 667);
  const mobileCanvases = await page.eval(`Array.from(document.querySelectorAll("canvas")).map(c => ({
    id: c.id || "(no-id)",
    w: c.width,
    h: c.height,
    cw: c.clientWidth,
    ch: c.clientHeight
  }))`);
  for (const cv of mobileCanvases) {
    if (cv.w <= 0 || cv.h <= 0 || cv.cw <= 0 || cv.ch <= 0) {
      issues.push(`Canvas #${cv.id} zero dimension at 375x667: ${JSON.stringify(cv)}`);
    }
  }
  await page.resize(1280, 800);
  const desktopCanvases = await page.eval(`Array.from(document.querySelectorAll("canvas")).map(c => ({
    id: c.id || "(no-id)",
    w: c.width,
    h: c.height,
    cw: c.clientWidth,
    ch: c.clientHeight
  }))`);
  for (const cv of desktopCanvases) {
    if (cv.w <= 0 || cv.h <= 0 || cv.cw <= 0 || cv.ch <= 0) {
      issues.push(`Canvas #${cv.id} zero dimension at 1280x800: ${JSON.stringify(cv)}`);
    }
  }

  if (page.consoleErrors.length) issues.push(`Console errors: ${page.consoleErrors.join(" | ")}`);
  if (page.pageErrors.length) issues.push(`Uncaught page errors: ${page.pageErrors.join(" | ")}`);
  if (page.httpErrors.length) issues.push(`Local HTTP errors: ${JSON.stringify(page.httpErrors)}`);
  if (page.failedRequests.length) issues.push(`Failed requests: ${JSON.stringify(page.failedRequests)}`);

  return { passed: issues.length === 0, issues };
}

async function runTier4Walkthrough(page, baseUrl, chapterItems) {
  const indexIssues = [];
  await page.navigate(`${baseUrl}/index.html`, false);
  await page.eval(`localStorage.removeItem("aimaths-deck-v2")`);
  await page.navigate(`${baseUrl}/index.html`, false);

  const idxCheck = await page.eval(`(() => {
    const tiles = Array.from(document.querySelectorAll("a.ch-tile"));
    const brokenImgs = Array.from(document.querySelectorAll("img"))
      .filter(i => !i.complete || i.naturalWidth === 0)
      .map(i => i.getAttribute("src"));
    return { tiles: tiles.length, brokenImgs };
  })()`);
  if (idxCheck.tiles !== 28) indexIssues.push(`index.html expected 28 a.ch-tile links, got ${idxCheck.tiles}`);
  if (idxCheck.brokenImgs.length) indexIssues.push(`index.html broken images: ${idxCheck.brokenImgs.join(", ")}`);
  if (page.consoleErrors.length) indexIssues.push(`index.html console errors: ${page.consoleErrors.join(" | ")}`);
  if (page.pageErrors.length) indexIssues.push(`index.html page errors: ${page.pageErrors.join(" | ")}`);
  if (page.httpErrors.length) indexIssues.push(`index.html HTTP errors: ${JSON.stringify(page.httpErrors)}`);
  if (page.failedRequests.length) indexIssues.push(`index.html failed requests: ${JSON.stringify(page.failedRequests)}`);

  const chapterResults = {};
  for (const ch of chapterItems) {
    const issues = [];
    if (!ch.file) {
      chapterResults[ch.id] = { passed: false, issues: [`Missing chapter HTML file for ${ch.id}`] };
      continue;
    }

    await page.navigate(`${baseUrl}/index.html`, false);
    await page.eval(`localStorage.removeItem("aimaths-deck-v2")`);
    await page.navigate(`${baseUrl}/${ch.file}`, true);

    const t4Pre = await page.eval(`({
      hasBtnIndex: Boolean(document.getElementById("btn-index")),
      hasDrawer: Boolean(document.getElementById("drawer")),
      hasBackdrop: Boolean(document.getElementById("drawer-backdrop")),
      hasDockNext: Boolean(document.getElementById("dock-next")),
      slideCount: document.querySelectorAll("section.slide").length,
      hasAIMDeck: Boolean(window.AIMDeck && typeof window.AIMDeck.goTo === "function")
    })`);
    if (page.httpErrors.length) issues.push(`Local HTTP errors: ${JSON.stringify(page.httpErrors)}`);
    if (page.failedRequests.length) issues.push(`Failed local requests: ${JSON.stringify(page.failedRequests)}`);
    if (!t4Pre.hasBtnIndex || !t4Pre.hasDrawer || !t4Pre.hasBackdrop || !t4Pre.hasDockNext || t4Pre.slideCount === 0 || !t4Pre.hasAIMDeck) {
      if (!t4Pre.hasBtnIndex || !t4Pre.hasDrawer || !t4Pre.hasBackdrop || !t4Pre.hasDockNext || t4Pre.slideCount === 0) {
        issues.push(`Chapter page ${ch.file} missing required deck DOM (#btn-index, #drawer, #dock-next, section.slide)`);
      }
      if (!t4Pre.hasAIMDeck) {
        issues.push(`Chapter page ${ch.file} failed to initialize window.AIMDeck.goTo (deck.js missing or init error)`);
      }
      if (page.consoleErrors.length) issues.push(`Console errors: ${page.consoleErrors.join(" | ")}`);
      if (page.pageErrors.length) issues.push(`Uncaught page errors: ${page.pageErrors.join(" | ")}`);
      chapterResults[ch.id] = { passed: false, issues: Array.from(new Set(issues)) };
      continue;
    }

    // 1. Drawer open/close via Escape and backdrop
    await page.eval(`document.getElementById("btn-index").click()`);
    const opened1 = await page.eval(`document.getElementById("drawer").classList.contains("open")`);
    if (!opened1) issues.push("Drawer did not open on #btn-index click");
    await page.keyPress("Escape", "Escape", 27);
    const closed1 = await page.eval(`!document.getElementById("drawer").classList.contains("open")`);
    if (!closed1) issues.push("Drawer did not close on Escape");

    await page.eval(`document.getElementById("btn-index").click()`);
    await page.eval(`document.getElementById("drawer-backdrop").click()`);
    const closed2 = await page.eval(`!document.getElementById("drawer").classList.contains("open")`);
    if (!closed2) issues.push("Drawer did not close on #drawer-backdrop click");

    // 2. Step through every slide & [data-step] via #dock-next
    let clicks = 0;
    while (clicks < 300) {
      const mState = await page.checkMathState();
      for (const e of mState.katexErrors) issues.push(`.katex-error: ${e}`);
      for (const r of mState.rawMathHits) issues.push(`Unrendered math in DOM: ${r}`);

      const txt = await page.eval(`document.getElementById("dock-next")?.textContent?.trim() || ""`);
      if (txt === "✓ Capítulo completo") break;
      await page.eval(`document.getElementById("dock-next").click()`);
      await new Promise((r) => setTimeout(r, 10));
      clicks++;
    }
    if (clicks >= 300) issues.push("Walkthrough exceeded 300 #dock-next clicks");

    // 3. Verify images, canvases, and localStorage completion
    const domCheck = await page.eval(`(() => {
      const brokenImgs = Array.from(document.querySelectorAll("img"))
        .filter(i => !i.complete || i.naturalWidth === 0)
        .map(i => i.getAttribute("src"));
      const zeroCanvases = Array.from(document.querySelectorAll("canvas"))
        .map(c => {
          const r = c.getBoundingClientRect();
          return { id: c.id || "(no-id)", bw: r.width, bh: r.height, w: c.width, h: c.height };
        })
        .filter(c => c.bw <= 0 || c.bh <= 0 || c.w <= 0 || c.h <= 0);
      const saved = JSON.parse(localStorage.getItem("aimaths-deck-v2") || "{}");
      return { brokenImgs, zeroCanvases, savedEntry: saved["${ch.id}"] || null };
    })()`);

    if (domCheck.brokenImgs.length) issues.push(`Broken images: ${domCheck.brokenImgs.join(", ")}`);
    if (domCheck.zeroCanvases.length) issues.push(`Zero-size canvases: ${JSON.stringify(domCheck.zeroCanvases)}`);
    if (!domCheck.savedEntry || domCheck.savedEntry.done !== true) {
      issues.push(`Expected localStorage['aimaths-deck-v2']['${ch.id}'].done === true, got ${JSON.stringify(domCheck.savedEntry)}`);
    }

    if (page.consoleErrors.length) issues.push(`Console errors: ${page.consoleErrors.join(" | ")}`);
    if (page.pageErrors.length) issues.push(`Uncaught page errors: ${page.pageErrors.join(" | ")}`);
    if (page.httpErrors.length) issues.push(`Local HTTP errors: ${JSON.stringify(page.httpErrors)}`);
    if (page.failedRequests.length) issues.push(`Failed local requests: ${JSON.stringify(page.failedRequests)}`);

    // 4. Click "✓ Capítulo completo" and verify clean navigation back to index.html
    let loadIdx = false;
    const onIdxLoad = () => { loadIdx = true; };
    page.cdp.on("Page.loadEventFired", onIdxLoad, page.sessionId);
    try {
      await page.eval(`document.getElementById("dock-next").click()`);
      const navDeadline = Date.now() + 8000;
      while (!loadIdx && Date.now() < navDeadline) {
        await new Promise((r) => setTimeout(r, 25));
      }
    } finally {
      page.cdp.off("Page.loadEventFired", onIdxLoad, page.sessionId);
    }
    if (!loadIdx) {
      issues.push("Clicking '✓ Capítulo completo' did not navigate back to index.html");
    } else {
      await new Promise((r) => setTimeout(r, 40));
      const landed = await page.eval(`({
        href: location.href,
        tiles: document.querySelectorAll(".ch-tile").length
      })`);
      if (!landed.href.includes("index.html") || landed.tiles !== 28) {
        issues.push(`Post-completion navigation unexpected: ${JSON.stringify(landed)}`);
      }
      if (page.consoleErrors.length) issues.push(`Post-completion console errors: ${page.consoleErrors.join(" | ")}`);
      if (page.pageErrors.length) issues.push(`Post-completion page errors: ${page.pageErrors.join(" | ")}`);
    }

    chapterResults[ch.id] = {
      passed: issues.length === 0,
      issues: Array.from(new Set(issues)),
    };
  }

  return {
    index: { passed: indexIssues.length === 0, issues: indexIssues },
    chapters: chapterResults,
    passed: indexIssues.length === 0 && Object.values(chapterResults).every((r) => r.passed),
  };
}

async function main() {
  const opts = parseArgs(process.argv);
  const targetChapters = resolveTargetChapters(opts);
  const chapterItems = findChapterFiles(opts.rootDir, targetChapters);
  const execPath = findChromiumExecutable(opts.chromiumPath);

  const browser = await launchChromium(execPath, opts.tmpDir);
  const handleSignal = async () => {
    await browser.cleanup();
    process.exit(1);
  };
  process.once("SIGINT", handleSignal);
  process.once("SIGTERM", handleSignal);

  const output = {
    base_url: opts.baseUrl,
    mode: opts.mode,
    chromium: execPath,
    tier2: null,
    tier4: null,
  };

  let overallPass = true;
  try {
    const page = new PageSession(browser.cdp, opts.baseUrl);
    await page.init();

    if (opts.mode === "tier2" || opts.mode === "both") {
      const idxRes = await runTier2IndexStorageProbes(page, opts.baseUrl);
      const chRes = {};
      for (const ch of chapterItems) {
        chRes[ch.id] = await runTier2ChapterProbe(page, opts.baseUrl, ch);
      }
      const passed = idxRes.passed && Object.values(chRes).every((r) => r.passed);
      output.tier2 = { passed, index_storage: idxRes, chapters: chRes };
      if (!passed) overallPass = false;
    }

    if (opts.mode === "tier4" || opts.mode === "both") {
      const t4Res = await runTier4Walkthrough(page, opts.baseUrl, chapterItems);
      output.tier4 = t4Res;
      if (!t4Res.passed) overallPass = false;
    }

    await page.close();
  } finally {
    process.removeListener("SIGINT", handleSignal);
    process.removeListener("SIGTERM", handleSignal);
    await browser.cleanup();
  }

  if (opts.jsonOut) {
    fs.mkdirSync(path.dirname(path.resolve(opts.jsonOut)), { recursive: true });
    fs.writeFileSync(opts.jsonOut, JSON.stringify(output, null, 2), "utf8");
  } else {
    process.stdout.write(JSON.stringify(output, null, 2) + "\n");
  }
  process.exit(overallPass ? 0 : 1);
}

main().catch((err) => {
  process.stderr.write(`Fatal tier4_browser error: ${err?.stack || err}\n`);
  process.exit(2);
});
