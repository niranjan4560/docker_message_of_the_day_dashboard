/* ══════════════════════════════════════════════
   CLOUD DASHBOARD — app.js
   ══════════════════════════════════════════════ */

// ── Config ──────────────────────────────────
const API_URL = "http://localhost:5000/api";
const CALL_HISTORY_MAX = 10;

// ── State ────────────────────────────────────
let timer = null;
let callHistory = [];
let localTick = null;

// ── DOM ──────────────────────────────────────
const badge       = document.getElementById("statusBadge");
const fetchBtn    = document.getElementById("fetchBtn");
const spinIcon    = document.getElementById("spinIcon");
const autoToggle  = document.getElementById("autoToggle");
const themeBtn    = document.getElementById("themeBtn");
const lastUpdate  = document.getElementById("lastUpdate");

// ── Canvas Background ────────────────────────
(function initCanvas() {
  const canvas = document.getElementById("bgCanvas");
  const ctx    = canvas.getContext("2d");
  let W, H, nodes = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeNode() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - .5) * .3,
      vy: (Math.random() - .5) * .3,
      r:  Math.random() * 1.5 + .5,
    };
  }

  function init() {
    resize();
    nodes = Array.from({ length: 80 }, makeNode);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const isDark = document.body.dataset.theme !== "light";
    const nodeColor = isDark ? "rgba(110,142,251,0.6)" : "rgba(110,142,251,0.4)";
    const lineColor = isDark ? "rgba(110,142,251," : "rgba(110,142,251,";

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = lineColor + (0.15 * (1 - dist / 130)).toFixed(3) + ")";
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  init();
  draw();
})();

// ── Duplicate ticker for infinite scroll ────
(function initTicker() {
  const t = document.querySelector(".ticker");
  if (!t) return;
  t.innerHTML += t.innerHTML; // duplicate for seamless loop
})();

// ── Local time tick (updates every second) ──
function startLocalTick() {
  updateTimeSegments();
  localTick = setInterval(updateTimeSegments, 1000);
}

function updateTimeSegments() {
  const now = new Date();
  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  document.getElementById("seg-h").style.setProperty("--w", (h / 23 * 100) + "%");
  document.getElementById("seg-m").style.setProperty("--w", (m / 59 * 100) + "%");
  document.getElementById("seg-s").style.setProperty("--w", (s / 59 * 100) + "%");
}

// Apply CSS var for segment width
document.querySelectorAll(".seg").forEach(s => {
  s.style.setProperty("--w", "0%");
  s.style.cssText += `
    position: relative; overflow: hidden;
  `;
});

// Inject a real dynamic style for seg::after width
const segStyle = document.createElement("style");
segStyle.textContent = `
  #seg-h::after { width: var(--w, 0%) !important; }
  #seg-m::after { width: var(--w, 0%) !important; }
  #seg-s::after { width: var(--w, 0%) !important; }
`;
document.head.appendChild(segStyle);

// ── Mini bar chart ───────────────────────────
function updateGraph(calls) {
  callHistory.push(calls);
  if (callHistory.length > CALL_HISTORY_MAX) callHistory.shift();

  const graph  = document.getElementById("callsGraph");
  const maxVal = Math.max(...callHistory, 1);
  graph.innerHTML = "";

  callHistory.forEach((val, i) => {
    const bar = document.createElement("div");
    bar.className = "bar-item";
    const pct = (val / maxVal) * 100;
    bar.style.height = "0px";
    graph.appendChild(bar);
    setTimeout(() => { bar.style.height = (pct / 100 * 40) + "px"; }, i * 30);
  });
}

// ── Number counter animation ─────────────────
function animateNumber(el, target) {
  const start = parseInt(el.textContent) || 0;
  const diff  = target - start;
  const steps = 20;
  let i = 0;
  const id = setInterval(() => {
    i++;
    el.textContent = Math.round(start + diff * (i / steps));
    if (i >= steps) clearInterval(id);
  }, 20);
}

// ── Set status badge ─────────────────────────
function setStatus(online) {
  badge.className = "status-pill " + (online ? "online" : "offline");
  badge.querySelector(".status-text").textContent = online ? "ONLINE" : "OFFLINE";
}

// ── Main fetch ───────────────────────────────
async function loadDashboard() {
  spinIcon.classList.add("spinning");
  fetchBtn.disabled = true;

  try {
    const res  = await fetch(API_URL, { cache: "no-store" });
    const data = await res.json();

    // Update fields
    document.getElementById("motd").textContent    = data.message;
    document.getElementById("time").textContent    = data.time;
    document.getElementById("date").textContent    = data.date;
    document.getElementById("service").textContent = data.service;
    document.getElementById("runtime").textContent = data.runtime;

    const callsEl = document.getElementById("calls");
    animateNumber(callsEl, data.calls);
    updateGraph(data.calls);

    setStatus(true);
    lastUpdate.textContent = new Date().toLocaleTimeString();
  } catch {
    setStatus(false);
  }

  spinIcon.classList.remove("spinning");
  fetchBtn.disabled = false;
  startLocalTick();
}

// ── Events ───────────────────────────────────
fetchBtn.addEventListener("click", loadDashboard);

autoToggle.addEventListener("change", () => {
  clearInterval(timer);
  if (autoToggle.checked) {
    loadDashboard();
    timer = setInterval(loadDashboard, 30000);
  }
});

themeBtn.addEventListener("click", () => {
  const isDark = document.body.dataset.theme !== "light";
  document.body.dataset.theme = isDark ? "light" : "dark";
  // Update icon
  themeBtn.querySelector("svg").style.opacity = "0";
  setTimeout(() => { themeBtn.querySelector("svg").style.opacity = "1"; }, 150);
});

// ── Init ─────────────────────────────────────
loadDashboard();
