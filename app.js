"use strict";

const presets = {
  gifts: ["交換禮物", "拆神祕禮物", "領聖誕糖果", "抽祝福卡片", "喝熱可可", "選下一位"],
  challenges: ["唱一句聖誕歌", "拍一張團體照", "分享今年趣事", "模仿聖誕老人", "說一句祝福", "指定下一位"],
};
const colors = [
  ["#b72d3c", "#fff8e2"], ["#f1bc59", "#253a31"],
  ["#266752", "#fff8e2"], ["#f3a2a1", "#4a2631"],
  ["#277087", "#fff8e2"], ["#f9db99", "#253a31"],
  ["#93496b", "#fff8e2"], ["#386c45", "#fff8e2"],
];
const byId = (id) => document.getElementById(id);
const wheel = byId("wheel");
const ctx = wheel.getContext("2d");
const spin = byId("spin");
const result = byId("result");
const input = byId("option");
const feedback = byId("feedback");
const clear = byId("clear");
const form = byId("add-form");
const presetButtons = [...document.querySelectorAll("[data-preset]")];
const storageKey = "campus-christmas-wheel-v1";
const full = 2 * Math.PI;
const maxOptions = 12;
let rotation = 0;
let spinning = false;

function load() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

const saved = load();
let activePreset = Object.hasOwn(presets, saved.activePreset) ? saved.activePreset : "";
let options = Array.isArray(saved.options)
  ? saved.options.filter((item) => typeof item === "string" && item.trim()).slice(0, maxOptions)
  : [...presets.gifts];
if (!Array.isArray(saved.options)) activePreset = "gifts";
let history = Array.isArray(saved.history)
  ? saved.history.filter((item) => typeof item === "string").slice(0, 20)
  : [];

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ options, history, activePreset }));
  } catch {
    // The wheel still works if browser storage is unavailable.
  }
}

function drawWheel() {
  const center = wheel.width / 2;
  const count = options.length;
  const arc = full / Math.max(1, count);
  const fontSize = count > 8 ? 38 : 44;
  ctx.clearRect(0, 0, wheel.width, wheel.height);
  ctx.save();
  ctx.translate(center, center);
  ctx.beginPath();
  ctx.arc(0, 0, 477, 0, full);
  ctx.fillStyle = "#f8d684";
  ctx.fill();
  ctx.font = `800 ${fontSize}px "Microsoft JhengHei", system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  for (let index = 0; index < Math.max(1, count); index += 1) {
    const middle = -Math.PI / 2 + index * arc;
    const [color, ink] = colors[index % colors.length];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 452, middle - arc / 2, middle + arc / 2);
    ctx.closePath();
    ctx.fillStyle = count ? color : colors[2][0];
    ctx.fill();
    ctx.strokeStyle = "#fff0c6";
    ctx.lineWidth = 3;
    if (count > 1) ctx.stroke();

    ctx.save();
    ctx.translate(Math.cos(middle) * 302, Math.sin(middle) * 302);
    const tilt = middle + (Math.cos(middle) < -0.001 ? Math.PI : 0);
    ctx.rotate(count > 1 ? tilt : 0);
    ctx.fillStyle = count ? ink : "#fff8e2";
    const rawLabel = options[index] || "新增選項";
    let label = rawLabel;
    const chars = Array.from(rawLabel);
    while (ctx.measureText(label).width > 258 && chars.length > 1) {
      chars.pop();
      label = chars.join("") + "…";
    }
    ctx.fillText(label, 0, 0, 258);
    ctx.restore();
  }

  for (let i = 0; i < 48; i += 1) {
    const angle = i * full / 48;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * 465, Math.sin(angle) * 465, i % 4 === 0 ? 5 : 2.5, 0, full);
    ctx.fillStyle = i % 4 === 0 ? "#a44537" : "#fff7cf";
    ctx.fill();
  }
  ctx.restore();
}

function renderOptions() {
  const rows = options.map((option, index) => {
    const row = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.backgroundColor = colors[index % colors.length][0];
    const label = document.createElement("span");
    label.className = "option-label";
    label.textContent = option;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.dataset.index = index;
    remove.setAttribute("aria-label", `移除「${option}」`);
    remove.textContent = "×";
    row.append(swatch, label, remove);
    return row;
  });
  byId("options").replaceChildren(...rows);
  for (const button of presetButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.preset === activePreset));
  }
  drawWheel();
  updateControls();
}

function renderHistory() {
  const rows = (history.length ? history : ["轉動後，結果會出現在這裡。"]).map((entry) => {
    const row = document.createElement("li");
    row.textContent = entry;
    return row;
  });
  byId("history").replaceChildren(...rows);
  clear.disabled = history.length === 0 || spinning;
}

function updateControls() {
  spin.disabled = spinning || options.length < 2;
  clear.disabled = spinning || history.length === 0;
  for (const control of document.querySelectorAll("#add-form input, #add-form button, .remove, [data-preset]")) {
    control.disabled = spinning;
  }
}

function optionsChanged() {
  feedback.textContent = "";
  result.textContent = options.length < 2 ? "請加入至少 2 個選項。" : "轉盤準備好了！";
  save();
  renderOptions();
}

for (const button of presetButtons) {
  button.addEventListener("click", () => {
    if (spinning || button.dataset.preset === activePreset) return;
    if (!activePreset && options.length && !window.confirm("切換玩法會替換目前的自訂選項。確定切換？")) return;
    activePreset = button.dataset.preset;
    options = [...presets[activePreset]];
    optionsChanged();
  });
}

byId("options").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button || spinning) return;
  const index = Number(button.dataset.index);
  options.splice(index, 1);
  activePreset = "";
  optionsChanged();
  const buttons = byId("options").querySelectorAll("button");
  (buttons[Math.min(index, buttons.length - 1)] || input).focus();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (spinning) return;
  const option = input.value.trim();
  if (!option || Array.from(option).length > 32) {
    feedback.textContent = "請輸入 1 到 32 個字。";
  } else if (options.length >= maxOptions) {
    feedback.textContent = "最多可放入 12 個選項。";
  } else if (options.includes(option)) {
    feedback.textContent = "這個選項已經在轉盤上。";
  } else {
    options.push(option);
    activePreset = "";
    input.value = "";
    optionsChanged();
  }
  input.focus();
});

clear.addEventListener("click", () => {
  history = [];
  save();
  renderHistory();
});

function randomIndex(count) {
  const buffer = new Uint32Array(1);
  const range = 2 ** 32;
  const limit = range - range % count;
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % count;
}

spin.addEventListener("click", () => {
  if (spinning || options.length < 2) return;
  const index = randomIndex(options.length);
  const winner = options[index];
  const stop = (360 - index * 360 / options.length) % 360;
  const target = rotation + 360 * 5 + (stop - rotation + 360) % 360;
  spinning = true;
  result.textContent = "轉動中…";
  updateControls();

  function finish() {
    rotation = stop;
    wheel.style.transform = `rotate(${rotation}deg)`;
    result.textContent = `🎉 抽中了「${winner}」！`;
    history.unshift(winner);
    history = history.slice(0, 20);
    spinning = false;
    save();
    renderHistory();
    updateControls();
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !wheel.animate) {
    finish();
    return;
  }
  const animation = wheel.animate(
    [{ transform: `rotate(${rotation}deg)` }, { transform: `rotate(${target}deg)` }],
    { duration: 3300, easing: "cubic-bezier(.12,.72,.16,1)", fill: "forwards" },
  );
  animation.finished.then(() => {
    finish();
    animation.cancel();
  }, finish);
});

renderOptions();
renderHistory();
if (options.length < 2) result.textContent = "請加入至少 2 個選項。";

