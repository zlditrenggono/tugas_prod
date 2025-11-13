// --- Utilities & DOM ---
const terminal = document.getElementById("terminal");
const status = document.getElementById("status");
const sockets = document.getElementById("sockets");
const latency = document.getElementById("latency");
const extip = document.getElementById("extip");
const p1 = document.getElementById("p1");
const p2 = document.getElementById("p2");
const uptimeEl = document.getElementById("uptime");

const runBtn = document.getElementById("runBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const cancelBtn = document.getElementById("cancelBtn");
const clearBtn = document.getElementById("clearBtn");
const toggleBtn = document.getElementById("toggleBtn");

const speedRange = document.getElementById("speedRange");
const downloadBtn = document.getElementById("downloadBtn");
const copyBtn = document.getElementById("copyBtn");
const soundToggle = document.getElementById("soundToggle");
const themeSel = document.getElementById("themeSel");

const cmdInput = document.getElementById("cmdInput");

// state
let globalTypingSpeed = Number(speedRange.value);
let matrixOn = true;
let uptimeCounter = 0;
let running = false;
let paused = false;
let cancelFlag = false;

// session storage keys
const STORAGE_KEYS = {
  LOG: "simhacker_log_v1",
  HISTORY: "simhacker_hist_v1",
  THEME: "simhacker_theme_v1",
};

// typing sound via Web Audio
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function beep(freq = 800, dur = 0.03) {
  if (!soundToggle.checked) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.value = 0.04;
  o.connect(g);
  g.connect(audioCtx.destination);
  o.start();
  o.stop(audioCtx.currentTime + dur);
}

// --- Persistence: save & restore ---
function saveSession() {
  try {
    const lines = Array.from(terminal.querySelectorAll(".line")).map(
      (el) => el.textContent,
    );
    localStorage.setItem(STORAGE_KEYS.LOG, JSON.stringify(lines));
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    localStorage.setItem(STORAGE_KEYS.THEME, themeSel.value);
  } catch (e) {}
}
function restoreSession() {
  try {
    const lines = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOG) || "null");
    if (Array.isArray(lines)) {
      terminal.innerHTML = "";
      lines.forEach((t) => appendLine(t));
    }
    const hist = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.HISTORY) || "null",
    );
    if (Array.isArray(hist)) {
      history = hist;
      histIdx = history.length;
    }
    const th = localStorage.getItem(STORAGE_KEYS.THEME);
    if (th) {
      themeSel.value = th;
      applyTheme(th);
    }
  } catch (e) {}
}
window.addEventListener("beforeunload", saveSession);

// --- Terminal helpers ---
function appendLine(text, cls) {
  const el = document.createElement("div");
  el.className = "line";
  el.textContent = text;
  if (cls) el.classList.add(cls);
  terminal.appendChild(el);
  terminal.scrollTop = terminal.scrollHeight;
  saveSession();
  return el;
}

function typeLine(text, speed = null) {
  speed = speed ?? globalTypingSpeed;
  return new Promise((resolve) => {
    const el = document.createElement("div");
    el.className = "line";
    terminal.appendChild(el);
    let i = 0;
    const cur = document.createElement("span");
    cur.className = "cursor";
    function step() {
      if (cancelFlag) {
        el.textContent += " [CANCELLED]";
        cleanup();
        return resolve(el);
      }
      if (paused) return setTimeout(step, 120);
      if (i < text.length) {
        el.textContent += text[i++];
        terminal.scrollTop = terminal.scrollHeight;
        if (i % 2 === 0) beep(900, 0.01);
        setTimeout(step, speed + Math.random() * speed);
      } else {
        el.appendChild(cur);
        setTimeout(
          () => {
            if (el.contains(cur)) el.removeChild(cur);
            cleanup();
            resolve(el);
          },
          250 + Math.random() * 400,
        );
      }
    }
    function cleanup() {
      saveSession();
    }
    step();
  });
}

// random helpers
function randomIP() {
  return Array.from({ length: 4 }, () => Math.floor(Math.random() * 256)).join(
    ".",
  );
}
function randomHex(len = 8) {
  const s = [];
  for (let i = 0; i < len; i++)
    s.push("0123456789abcdef"[Math.floor(Math.random() * 16)]);
  return s.join("");
}
function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function clearTerminal() {
  terminal.innerHTML = "";
  saveSession();
}

// progress
function fillProgress(el, pct) {
  el.style.width = pct + "%";
  saveSession();
}

// --- Fake sequence with pause/resume/cancel handling ---
async function runSequence() {
  if (running) return;
  running = true;
  cancelFlag = false;
  status.textContent = "running";
  runBtn.classList.add("active");
  pauseBtn.style.display = "inline-block";
  resumeBtn.style.display = "none";

  sockets.textContent = Math.floor(5 + Math.random() * 45);
  latency.textContent = Math.floor(20 + Math.random() * 300) + " ms";
  extip.textContent = randomIP();

  await typeLine("ssh root@" + randomIP());
  await typeLine("Establishing secure channel...");
  appendLine("Key exchange: " + randomHex(32));
  await delay(400);
  if (cancelFlag) return finishRun();
  await typeLine("Enumerating open ports...");
  appendLine("22/tcp OPEN  ssh");
  appendLine("80/tcp OPEN  http");
  appendLine("445/tcp OPEN  microsoft-ds");
  await delay(300);
  if (cancelFlag) return finishRun();
  await typeLine("Brute forcing credentials...");
  fillProgress(p1, 70 + Math.floor(Math.random() * 30));
  await simulateLines(6);
  if (cancelFlag) return finishRun();
  await typeLine("Privilege escalation...");
  appendLine("Kernel exploit: " + randomHex(12));
  await delay(600);
  fillProgress(p1, 100);
  if (cancelFlag) return finishRun();
  await typeLine("Extracting data...");
  fillProgress(p2, Math.floor(20 + Math.random() * 80));
  await simulateLines(12);
  if (cancelFlag) return finishRun();
  await typeLine("Exfil complete. Payload ID: " + randomHex(10));
  beep(1200, 0.06);
  finishRun();
}

function finishRun() {
  running = false;
  paused = false;
  cancelFlag = false;
  status.textContent = "idle";
  runBtn.classList.remove("active");
  pauseBtn.style.display = "inline-block";
  resumeBtn.style.display = "none";
  uptimeCounter = 0;
  saveSession();
}

// simulate lines
async function simulateLines(n) {
  for (let i = 0; i < n; i++) {
    if (cancelFlag) {
      appendLine("> [operation cancelled]");
      return;
    }
    while (paused) await delay(120);
    appendLine(
      "> " + randomHex(24) + "  " + Math.floor(Math.random() * 1000) + "kb",
    );
    await delay(120 + Math.random() * 200);
  }
}

// --- Matrix canvas ---
const canvas = document.getElementById("matrix");
const ctx = canvas.getContext("2d");
let matrixCols = [];
function resizeCanvas() {
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  const cols = Math.max(1, Math.floor(canvas.width / 14));
  matrixCols = Array(cols)
    .fill(0)
    .map(() => Math.floor(Math.random() * canvas.height));
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
function drawMatrix() {
  if (!matrixOn) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = "13px monospace";
  for (let i = 0; i < matrixCols.length; i++) {
    const x = i * 14;
    const y = matrixCols[i] * 13;
    const text =
      Math.random() > 0.5
        ? String.fromCharCode(48 + Math.floor(Math.random() * 10))
        : String.fromCharCode(97 + Math.floor(Math.random() * 26));
    ctx.fillStyle = "rgba(107,255,158," + (0.15 + Math.random() * 0.8) + ")";
    ctx.fillText(text, x, y);
    if (y > canvas.height && Math.random() > 0.975) matrixCols[i] = 0;
    matrixCols[i] += 1 + Math.floor(Math.random() * 3);
  }
}
setInterval(drawMatrix, 50);
function toggleMatrix() {
  matrixOn = !matrixOn;
}

// --- uptime & small telemetry tweaks ---
setInterval(() => {
  uptimeCounter++;
  uptimeEl.textContent =
    uptimeCounter < 60
      ? uptimeCounter + "s"
      : Math.floor(uptimeCounter / 60) + "m " + (uptimeCounter % 60) + "s";
  latency.textContent = Math.floor(10 + Math.random() * 300) + " ms";
  sockets.textContent = Math.floor(Math.random() * 60);
}, 1000);

// --- Buttons & controls ---
runBtn.addEventListener("click", () => {
  runSequence();
});
pauseBtn.addEventListener("click", () => {
  if (!running) return;
  paused = true;
  pauseBtn.style.display = "none";
  resumeBtn.style.display = "inline-block";
  appendLine("[paused]");
});
resumeBtn.addEventListener("click", () => {
  paused = false;
  pauseBtn.style.display = "inline-block";
  resumeBtn.style.display = "none";
  appendLine("[resumed]");
});
cancelBtn.addEventListener("click", () => {
  if (!running) return;
  cancelFlag = true;
  running = false;
  appendLine("[cancelling current run...]");
  finishRun();
});
clearBtn.addEventListener("click", () => {
  clearTerminal();
});
toggleBtn.addEventListener("click", () => {
  toggleMatrix();
});

speedRange.addEventListener("input", (e) => {
  globalTypingSpeed = Number(e.target.value);
});
downloadBtn.addEventListener("click", () => {
  const lines = Array.from(terminal.querySelectorAll(".line"))
    .map((el) => el.textContent)
    .join("\n");
  const blob = new Blob([lines], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `simhacker-log-${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});
copyBtn.addEventListener("click", async () => {
  const text = Array.from(terminal.querySelectorAll(".line"))
    .map((el) => el.textContent)
    .join("\n");
  try {
    await navigator.clipboard.writeText(text);
    appendLine("[copied to clipboard]");
  } catch (err) {
    appendLine("[clipboard failed — insecure context?]");
  }
});
soundToggle.addEventListener("change", () => {
  if (soundToggle.checked) appendLine("[sound on]");
  else appendLine("[sound off]");
});

// --- Theme -->
function applyTheme(name) {
  document.body.classList.remove("theme-amber", "theme-blue");
  if (name === "amber") document.body.classList.add("theme-amber");
  if (name === "blue") document.body.classList.add("theme-blue");
}
themeSel.addEventListener("change", (e) => {
  applyTheme(e.target.value);
  saveSession();
});

// --- Interactive fake CLI (history + simple parser) ---
let history = [];
let histIdx = 0;
cmdInput.addEventListener("keydown", async (e) => {
  if (e.key === "Enter") {
    const cmd = cmdInput.value.trim();
    if (!cmd) return;
    appendLine("$ " + cmd);
    history.push(cmd);
    histIdx = history.length;
    cmdInput.value = "";
    saveSession();

    // fake parser (purely aesthetic)
    if (cmd === "help") {
      appendLine(
        "Commands: ssh <ip>, scan <range>, status, clear, help, theme <green|amber|blue>",
      );
    } else if (cmd.startsWith("ssh")) {
      await typeLine("Connecting to " + (cmd.split(" ")[1] || "host") + " ...");
      appendLine("Auth failed for user root");
    } else if (cmd.startsWith("scan")) {
      await typeLine("Scanning " + (cmd.split(" ")[1] || "range") + "...");
      await simulateLines(4);
      appendLine(
        "Scan complete: " +
          (2 + Math.floor(Math.random() * 5)) +
          " hosts alive",
      );
    } else if (cmd === "status") {
      appendLine("STATUS: " + status.textContent.toUpperCase());
      appendLine("Active sockets: " + sockets.textContent);
    } else if (cmd.startsWith("theme")) {
      const t = cmd.split(" ")[1];
      if (["green", "amber", "blue"].includes(t)) {
        themeSel.value = t;
        applyTheme(t);
        appendLine("Theme set: " + t);
      } else appendLine("Usage: theme <green|amber|blue>");
    } else if (cmd === "clear") {
      clearTerminal();
    } else {
      await typeLine("Command not found: " + cmd);
    }
  } else if (e.key === "ArrowUp") {
    if (history.length === 0) return;
    histIdx = Math.max(0, histIdx - 1);
    cmdInput.value = history[histIdx] || "";
  } else if (e.key === "ArrowDown") {
    if (history.length === 0) return;
    histIdx = Math.min(history.length, histIdx + 1);
    cmdInput.value = history[histIdx] || "";
  } else if (e.key === "Tab") {
    e.preventDefault();
    // simple autocomplete for a few commands
    const val = cmdInput.value;
    const options = ["ssh", "scan", "status", "help", "clear", "theme"];
    const match = options.find((o) => o.startsWith(val));
    if (match) cmdInput.value = match + (match === "ssh" ? " " : "");
  }
});

// --- small fixes & initial demo lines ---
restoreSession();

(async function init() {
  appendLine("Welcome to SimHacker v0.9 — purely aesthetic demo");
  await delay(200);
  appendLine('Type: runSequence() or click "Run Program" to start');
  appendLine("Note: This is a visual simulation only — bukan alat peretasan");
})();
