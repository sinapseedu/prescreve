"use strict";

const byId = (id) => document.getElementById(id);
const stages = [
  "Nó sinoatrial e ativação atrial · onda P",
  "Nó atrioventricular · atraso fisiológico que contribui para o PR",
  "Feixe de His e ramos · início da ativação ventricular",
  "Fibras de Purkinje e ativação ventricular · complexo QRS",
  "Repolarização ventricular · onda T"
];

const heart = byId("heart").getContext("2d");
const anatomy = [
  ["M88 36 C64 36 45 57 46 87 C48 111 67 126 114 125 L182 121 C171 76 144 42 111 45 L111 18 L88 18 Z", "#c9e6ec", "AD", 98, 93],
  ["M194 111 C194 71 222 47 259 49 C282 49 306 67 310 93 L335 93 L335 114 L282 114 L203 130 Z", "#f2d9e3", "AE", 247, 91],
  ["M61 124 C99 137 149 126 179 127 C179 172 198 199 241 245 C160 227 96 204 73 163 Z", "#c9e6ec", "VD", 110, 169],
  ["M193 130 C234 124 297 113 314 135 C325 172 284 228 241 246 C213 222 188 181 193 130 Z", "#f2d9e3", "VE", 270, 170]
];
const routes = [
  "M99 54 Q114 64 142 80 M99 54 Q169 48 201 79 Q215 83 229 78",
  "M142 80 Q157 100 177 119",
  "M177 119 L188 143 Q186 177 220 216 M188 143 Q218 167 241 214",
  "M220 216 Q171 202 134 190 Q102 181 88 151 M241 214 Q278 193 296 149"
];
let heartStage = 0;
let heartTimer;

function drawHeart() {
  heart.clearRect(0, 0, 390, 275);
  heart.font = "bold 15px system-ui";
  for (const [shape, color, label, x, y] of anatomy) {
    const chamber = new Path2D(shape);
    heart.fillStyle = heartStage === 4 && (label === "VD" || label === "VE") ? "#decff7" : color;
    heart.fill(chamber);
    heart.lineWidth = 2;
    heart.strokeStyle = "#7e91a5";
    heart.stroke(chamber);
    heart.fillStyle = "#19334b";
    heart.fillText(label, x, y);
  }
  heart.lineCap = "round";
  routes.forEach((route, index) => {
    heart.lineWidth = index === heartStage ? 6 : 2;
    heart.strokeStyle = index === heartStage ? "#6953b5" : "#7e91a5";
    heart.stroke(new Path2D(route));
  });
  [[99, 54], [177, 119]].forEach(([x, y], index) => {
    heart.beginPath();
    heart.arc(x, y, index === heartStage ? 8 : 5, 0, Math.PI * 2);
    heart.fillStyle = index === heartStage ? "#6953b5" : "#092c50";
    heart.fill();
  });
  byId("heart-step").textContent = stages[heartStage];
}

function nextStage() {
  heartStage = (heartStage + 1) % stages.length;
  drawHeart();
}

function setPlaying(button, playing, start, stop) {
  button.setAttribute("aria-pressed", String(playing));
  button.textContent = playing ? stop : start;
}

byId("advance").addEventListener("click", () => {
  stopHeart();
  nextStage();
});
const heartButton = byId("play-heart");
function stopHeart() {
  clearInterval(heartTimer);
  heartTimer = undefined;
  setPlaying(heartButton, false, "Reproduzir sequência", "Pausar sequência");
}
heartButton.addEventListener("click", () => {
  if (heartTimer) {
    stopHeart();
    return;
  }
  heartTimer = setInterval(nextStage, 1300);
  setPlaying(heartButton, true, "Reproduzir sequência", "Pausar sequência");
});
drawHeart();

const canvas = byId("strip");
const strip = canvas.getContext("2d");
const pattern = byId("pattern");
const preset = byId("preset");
const cursors = [byId("caliper-a"), byId("caliper-b")];
const featureButtons = [...document.querySelectorAll(".feature")];
const cycle = 800;
const endTime = 3200;
const baseline = 115;
const xAt = (time) => 10 + time / 4;
let activeFeature;
let nextCursor = 0;
let animationFrame;
let sweepTime;

const explanations = {
  P: "Onda P · despolarização atrial.",
  QRS: "Complexo QRS · despolarização ventricular.",
  ST: "Segmento ST · do fim do QRS ao início da T. Nesta simulação, está ao nível da linha de base.",
  T: "Onda T · repolarização ventricular."
};

function intervals() {
  const q = pattern.value === "long" ? 400 : 320;
  return {
    P: [160, 252],
    QRS: [q, q + 80],
    ST: [q + 80, q + 185],
    T: [q + 185, q + 380],
    PR: [160, q],
    QT: [q, q + 380],
    RR: [q + 34, q + 34 + cycle]
  };
}

function bump(time, [start, end], amplitude) {
  if (time < start || time > end) return 0;
  return amplitude * Math.sin(Math.PI * (time - start) / (end - start)) ** 2;
}

function voltage(time, marks) {
  const q = marks.QRS[0];
  return bump(time, marks.P, 0.14)
    + bump(time, [q, q + 18], -0.09)
    + bump(time, [q + 18, q + 50], 0.98)
    + bump(time, [q + 50, q + 80], -0.18)
    + bump(time, marks.T, 0.27);
}

function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawStrip() {
  const marks = intervals();
  strip.clearRect(0, 0, canvas.width, canvas.height);
  for (let x = 10; x <= 810; x += 10) {
    line(strip, x, 15, x, 155, (x - 10) % 50 === 0 ? "#e2a6b3" : "#f1d6dc");
  }
  for (let y = 15; y <= 155; y += 10) {
    line(strip, 10, y, 810, y, (y - baseline) % 50 === 0 ? "#e2a6b3" : "#f1d6dc");
  }
  if (activeFeature) {
    const [start, end] = marks[activeFeature];
    strip.fillStyle = "#c5b2ee77";
    for (let offset = 0; offset < endTime; offset += cycle) {
      strip.fillRect(xAt(offset + start), 15, (end - start) / 4, 140);
    }
  }
  strip.strokeStyle = "#092c50";
  strip.lineWidth = 2;
  strip.beginPath();
  for (let time = 0; time <= endTime; time += 2) {
    const x = xAt(time);
    const y = baseline - 100 * voltage(time % cycle, marks);
    if (time === 0) strip.moveTo(x, y);
    else strip.lineTo(x, y);
  }
  strip.stroke();
  if (sweepTime !== undefined) {
    const x = xAt(sweepTime);
    line(strip, x, 15, x, 155, "#007d83", 3);
  }
  cursors.forEach((cursor, index) => {
    const x = xAt(Number(cursor.value));
    line(strip, x, 16, x, 155, "#6953b5", 2);
    strip.fillStyle = "#382477";
    strip.font = "bold 13px system-ui";
    strip.fillText(index === 0 ? "A" : "B", Math.min(795, x + 3), index === 0 ? 30 : 46);
  });
}

const number = new Intl.NumberFormat("pt-BR", {maximumFractionDigits: 2});

function updateMeasurement() {
  const [a, b] = cursors.map((cursor) => Number(cursor.value));
  const duration = Math.abs(b - a);
  byId("measurement").textContent = `A ${a} ms · B ${b} ms · Δ ${duration} ms · ${number.format(duration / 40)} quadradinhos`;
  drawStrip();
}

function applyPreset() {
  const [a, b] = intervals()[preset.value];
  cursors[0].value = a;
  cursors[1].value = b;
  nextCursor = 0;
  updateMeasurement();
}

preset.addEventListener("change", applyPreset);
pattern.addEventListener("change", () => {
  if (preset.value === "custom") preset.value = "PR";
  applyPreset();
  byId("qtc-form").reset();
  byId("qtc-result").textContent = "Informe QT e RR para calcular.";
});
cursors.forEach((cursor) => cursor.addEventListener("input", () => {
  preset.value = "custom";
  updateMeasurement();
}));
canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const pixel = (event.clientX - rect.left - canvas.clientLeft) * canvas.width / canvas.clientWidth;
  cursors[nextCursor].value = Math.min(endTime, Math.max(0, Math.round((pixel - 10) * 4)));
  nextCursor = 1 - nextCursor;
  preset.value = "custom";
  updateMeasurement();
});
featureButtons.forEach((button) => button.addEventListener("click", () => {
  activeFeature = activeFeature === button.dataset.feature ? undefined : button.dataset.feature;
  featureButtons.forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.feature === activeFeature)));
  byId("wave-note").textContent = explanations[activeFeature] ?? "Escolha uma onda ou segmento para realçá-lo.";
  drawStrip();
}));
applyPreset();

const stripButton = byId("play-strip");
stripButton.addEventListener("click", () => {
  if (animationFrame !== undefined) {
    cancelAnimationFrame(animationFrame);
    animationFrame = undefined;
    sweepTime = undefined;
    drawStrip();
    setPlaying(stripButton, false, "Animar traçado", "Pausar traçado");
    return;
  }
  const start = performance.now();
  function animate(now) {
    sweepTime = (now - start) % endTime;
    drawStrip();
    animationFrame = requestAnimationFrame(animate);
  }
  animationFrame = requestAnimationFrame(animate);
  setPlaying(stripButton, true, "Animar traçado", "Pausar traçado");
});

const qt = byId("qt");
const rr = byId("rr");
const qtcResult = byId("qtc-result");

function showQtc() {
  const qtMs = qt.valueAsNumber;
  const rrMs = rr.valueAsNumber;
  if (!qt.checkValidity() || !rr.checkValidity() || qtMs >= rrMs) {
    qtcResult.textContent = "Informe valores positivos em ms, com QT menor que RR.";
    return;
  }
  const rrSeconds = rrMs / 1000;
  const bazett = Math.round(qtMs / Math.sqrt(rrSeconds));
  const fridericia = Math.round(qtMs / Math.cbrt(rrSeconds));
  qtcResult.textContent = `QTc Bazett ${bazett} ms · QTc Fridericia ${fridericia} ms`;
}

byId("qtc-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showQtc();
});
byId("qtc-form").addEventListener("input", () => {
  qtcResult.textContent = "Calcule novamente após editar os valores.";
});
byId("sample").addEventListener("click", () => {
  const marks = intervals();
  qt.value = marks.QT[1] - marks.QT[0];
  rr.value = marks.RR[1] - marks.RR[0];
  showQtc();
});

const questions = [
  ["case", "first", "O PR de 240 ms supera 200 ms e todas as P conduzem, padrão de bloqueio AV de primeiro grau."],
  ["wave", "qrs", "O QRS representa a despolarização ventricular. A P representa a despolarização atrial e a T, a repolarização ventricular."],
  ["scale", "160", "Quatro quadradinhos de 40 ms totalizam 160 ms."]
];
const quiz = byId("quiz");
const quizResult = byId("quiz-result");
quiz.addEventListener("submit", (event) => {
  event.preventDefault();
  const responses = new FormData(quiz);
  const score = questions.filter(([name, correct]) => responses.get(name) === correct).length;
  const list = document.createElement("ol");
  for (const [name, correct, feedback] of questions) {
    const item = document.createElement("li");
    const verdict = responses.get(name) === correct ? "Correto." : "Revise.";
    item.textContent = `${verdict} ${feedback}`;
    list.append(item);
  }
  quizResult.replaceChildren(`${score} de ${questions.length} acertos`, list);
  quizResult.hidden = false;
});
quiz.addEventListener("reset", () => {
  quizResult.hidden = true;
  quizResult.replaceChildren();
});
