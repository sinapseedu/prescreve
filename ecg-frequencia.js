"use strict";

const byId = (id) => document.getElementById(id);
const rhythm = byId("rhythm");
const speed = byId("speed");
const windowSelect = byId("window");
const answer = byId("answer");
const feedback = byId("feedback");
const markStatus = byId("marked");
const canvas = byId("traces");
const ctx = canvas.getContext("2d");
const animate = byId("animate");
const format = new Intl.NumberFormat("pt-BR", {maximumFractionDigits: 1});
const baseline = 102;
const left = 18;
const mm = 5.8;
const irregularPeaks = [400, 980, 1850, 2410, 3120, 3610, 4380, 5150, 5680, 6450, 7310, 7840, 8660, 9480];
let peaks = [];
let marked = [];
let frame;
let sweep;

const irregular = () => rhythm.value === "irregular";
const seconds = () => Number(windowSelect.value);
const usualRR = () => rhythm.value === "fast" ? 600 : 800;
const pixelsPerMs = () => mm * Number(speed.value) / 1000;
const xAt = (ms) => left + ms * pixelsPerMs();
const span = () => seconds() * 1000;

function wave(t, start, end, amplitude) {
  if (t <= start || t >= end) return 0;
  return amplitude * Math.sin(Math.PI * (t - start) / (end - start)) ** 2;
}

function beat(t) {
  const p = irregular() ? 0 : wave(t, -185, -101, 0.13);
  return p + wave(t, -38, -18, -0.08) + wave(t, -18, 18, 0.86)
    + wave(t, 18, 42, -0.17) + wave(t, 114, 294, 0.26);
}

function line(x1, y1, x2, y2, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function draw() {
  const end = xAt(span());
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i <= seconds() * Number(speed.value); i++) {
    const x = left + i * mm;
    line(x, 24, x, 149, i % 5 ? "#f1d6dc" : "#e2a6b3");
  }
  for (let i = -13; i <= 8; i++) {
    const y = baseline + i * mm;
    line(left, y, end, y, i % 5 ? "#f1d6dc" : "#e2a6b3");
  }
  ctx.fillStyle = "#092c50";
  ctx.font = "12px system-ui";
  for (let second = 0; second <= seconds(); second++) {
    const x = xAt(second * 1000);
    line(x, 19, x, 24, "#092c50");
    ctx.fillText(`${second} s`, x - 8, 15);
  }
  ctx.strokeStyle = "#092c50";
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(left, baseline);
  let index = 0;
  for (let t = 2; t <= span(); t += 2) {
    while (index + 1 < peaks.length && t > peaks[index] + 294) index++;
    ctx.lineTo(xAt(t), baseline - beat(t - peaks[index]) * mm * 10);
  }
  ctx.stroke();
  marked.forEach((peak) => line(xAt(peak), 24, xAt(peak), 149, "#6953b5", 2));
  if (sweep !== undefined) line(xAt(sweep), 24, xAt(sweep), 149, "#007d83", 2);
}

function summary() {
  const n = marked.length;
  if (irregular()) {
    markStatus.textContent = `QRS marcados: ${n}.`;
  } else if (n === 2) {
    const [a, b] = [...marked].sort((x, y) => x - y);
    markStatus.textContent = b - a === usualRR()
      ? `RR marcado: ${b - a} ms.`
      : "Selecione dois picos R consecutivos.";
  } else {
    markStatus.textContent = n ? "Marque o próximo pico R." : "";
  }
}

function reset() {
  marked = [];
  feedback.textContent = "";
  answer.value = "";
  summary();
  draw();
}

function setTrace() {
  peaks = irregular()
    ? irregularPeaks.filter((peak) => peak < span())
    : Array.from({length: Math.ceil((span() - 400) / usualRR())}, (_, i) => 400 + i * usualRR());
  const width = Math.ceil(xAt(span()) + 24);
  canvas.width = width;
  canvas.style.width = `${width}px`;
  byId("instruction").textContent = irregular()
    ? "Marque os QRS da janela ou conte visualmente. Clique novamente num pico para desfazer sua marcação."
    : "Marque dois picos R consecutivos ou estime visualmente o intervalo RR. As linhas verticais indicam as marcações.";
  reset();
}

canvas.addEventListener("click", (event) => {
  const bounds = canvas.getBoundingClientRect();
  const time = ((event.clientX - bounds.left) * canvas.width / bounds.width - left) / pixelsPerMs();
  const peak = peaks.find((candidate) => Math.abs(candidate - time) <= 105);
  if (peak === undefined) return;
  if (marked.includes(peak)) marked = marked.filter((point) => point !== peak);
  else if (!irregular() && marked.length === 2) marked = [peak];
  else marked.push(peak);
  summary();
  draw();
});

function bpm() {
  return irregular() ? peaks.length * 60 / seconds() : 60000 / usualRR();
}

function explain() {
  if (irregular()) return `${peaks.length} QRS em ${seconds()} s × ${60 / seconds()} = ${format.format(bpm())} bpm no trecho.`;
  const boxes = usualRR() * Number(speed.value) / 1000;
  return `RR de ${usualRR()} ms = ${format.format(boxes)} quadradinhos. 60.000 ÷ ${usualRR()} = ${format.format(bpm())} bpm.`;
}

byId("exercise").addEventListener("submit", (event) => {
  event.preventDefault();
  const close = Math.abs(answer.valueAsNumber - bpm()) <= 0.5;
  feedback.textContent = close ? `Correto. ${explain()}` : "Confira a regularidade do RR, a velocidade do papel e a duração da janela.";
});
byId("exercise").addEventListener("reset", reset);
byId("reference").addEventListener("click", () => {
  marked = irregular() ? [...peaks] : peaks.slice(0, 2);
  feedback.textContent = explain();
  summary();
  draw();
});

for (const select of [rhythm, speed, windowSelect]) select.addEventListener("change", setTrace);
animate.addEventListener("click", () => {
  if (frame !== undefined) {
    cancelAnimationFrame(frame);
    frame = undefined;
    sweep = undefined;
    animate.textContent = "Animar varredura";
    animate.setAttribute("aria-pressed", "false");
    draw();
    return;
  }
  const start = performance.now();
  function redraw(now) {
    sweep = (now - start) % span();
    draw();
    frame = requestAnimationFrame(redraw);
  }
  frame = requestAnimationFrame(redraw);
  animate.textContent = "Pausar varredura";
  animate.setAttribute("aria-pressed", "true");
});
setTrace();

const quiz = byId("quiz");
const quizResult = byId("quiz-result");
const answers = [
  ["case", "84", "14 QRS em 10 segundos × 6 = 84 bpm."],
  ["speedCase", "100", "A 50 mm/s, seis quadrados grandes correspondem a 600 ms. 60.000 ÷ 600 = 100 bpm."],
  ["rr", "50", "Divida 60.000 pelo RR em milissegundos. 60.000 ÷ 1.200 = 50 bpm."]
];
quiz.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(quiz);
  const list = document.createElement("ol");
  let score = 0;
  for (const [key, correct, note] of answers) {
    const hit = data.get(key) === correct;
    if (hit) score++;
    const item = document.createElement("li");
    item.textContent = `${hit ? "Correto." : "Revise."} ${note}`;
    list.append(item);
  }
  quizResult.replaceChildren(`${score} de 3 acertos`, list);
});
quiz.addEventListener("reset", () => quizResult.replaceChildren());
