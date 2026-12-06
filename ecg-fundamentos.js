"use strict";

const byId = (id) => document.getElementById(id);
const placements = {
  V1: [146, 132], V2: [181, 132], V3: [203, 152],
  V4: [225, 172], V5: [255, 172], V6: [285, 172]
};
const placed = new Set();
const torso = byId("torso").getContext("2d");

function drawTorso() {
  torso.clearRect(0, 0, 340, 280);
  const outline = new Path2D("M128 20 L128 43 Q98 49 74 58 Q46 65 40 96 L37 186 L61 195 L66 252 L274 252 L279 195 L303 186 L300 96 Q294 65 266 58 Q242 49 212 43 L212 20");
  torso.fillStyle = "#edf5f8";
  torso.fill(outline);
  torso.strokeStyle = "#7e91a5";
  torso.lineWidth = 2;
  torso.stroke(outline);
  torso.stroke(new Path2D("M154 78 L154 155 Q164 164 174 155 L174 78"));
  torso.setLineDash([4, 4]);
  for (const y of [106, 132, 172]) line(torso, 68, y, 288, y, "#b1c4d2");
  torso.setLineDash([]);
  torso.fillStyle = "#092c50";
  torso.font = "bold 15px system-ui";
  torso.fillText("D", 81, 84);
  torso.fillText("E", 243, 84);
  for (const id of placed) {
    const [x, y] = placements[id];
    torso.beginPath();
    torso.arc(x, y, 13, 0, Math.PI * 2);
    torso.fillStyle = "#6953b5";
    torso.fill();
    torso.fillStyle = "#fff";
    torso.font = "bold 11px system-ui";
    torso.fillText(id, x - 7, y + 4);
  }
}

const placementResult = byId("placement-result");
byId("placement").addEventListener("submit", (event) => {
  event.preventDefault();
  const lead = byId("lead").value;
  if (lead !== byId("landmark").value) {
    placementResult.textContent = `Revise o ponto de ${lead}. Letra e número identificam uma posição anatômica específica.`;
    return;
  }
  placed.add(lead);
  placementResult.textContent = `${lead} na posição correta. ${placed.size} de 6 posições marcadas.`;
  drawTorso();
});
byId("placement").addEventListener("reset", () => {
  placed.clear();
  placementResult.textContent = "";
  drawTorso();
});
drawTorso();

const speed = byId("speed");
const gain = byId("gain");
const mode = byId("mode");
const canvas = byId("traces");
const trace = canvas.getContext("2d");
const square = 7;
const origin = 115;
const end = 955;
const baselines = [178, 430];
const scenarioNotes = {
  clean: "Referência do exemplo: DI é predominantemente positiva e aVR, predominantemente negativa.",
  reversed: "A troca dos cabos dos braços inverte DI; aVR passa a mostrar o sinal que corresponderia a aVL.",
  tremor: "A interferência irregular se sobrepõe ao traçado. Observe a sequência dos QRS e compare com o pulso e as outras derivações.",
  drift: "A linha de base oscila lentamente. Movimento, respiração e contato inadequado podem dificultar a avaliação do ST."
};
let frame;
let sweep;

function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function wave(t, start, end, amplitude) {
  if (t < start || t > end) return 0;
  return amplitude * Math.sin(Math.PI * (t - start) / (end - start)) ** 2;
}

function cardiacSignal(t) {
  const time = t % 800;
  return wave(time, 110, 202, 0.16) + wave(time, 270, 287, -0.11)
    + wave(time, 287, 322, 1) + wave(time, 322, 350, -0.21)
    + wave(time, 455, 645, 0.32);
}

function amplitudes(time, scenario) {
  const signal = cardiacSignal(time);
  // Synthetic limb potentials are combined using the lead equations.
  const right = -0.42 * signal;
  const left = 0.25 * signal;
  const foot = 0.5 * signal;
  if (scenario === "reversed") return [right - left, left - (right + foot) / 2];
  const seconds = time / 1000;
  const tremor = 0.06 * Math.sin(2 * Math.PI * 13 * seconds)
    + 0.035 * Math.sin(2 * Math.PI * 17 * seconds + 0.8);
  const drift = 0.17 * Math.sin(2 * Math.PI * 0.45 * seconds);
  const artifact = scenario === "tremor" ? tremor : scenario === "drift" ? drift : 0;
  return [left - right + artifact, right - (left + foot) / 2 - 0.72 * artifact];
}

function calibration() {
  return {
    milliseconds: 1000 / Number(speed.value),
    millivolts: 1 / Number(gain.value),
    pixelsPerMs: square * Number(speed.value) / 1000,
    pixelsPerMv: square * Number(gain.value)
  };
}

function drawTraces() {
  const {pixelsPerMs, pixelsPerMv} = calibration();
  trace.clearRect(0, 0, canvas.width, canvas.height);
  for (let x = 10; x <= end; x += square) {
    line(trace, x, 10, x, 577, (x - 10) % 35 === 0 ? "#e2a6b3" : "#f1d6dc");
  }
  for (let y = 10; y <= 577; y += square) {
    line(trace, 10, y, end, y, (y - 10) % 35 === 0 ? "#e2a6b3" : "#f1d6dc");
  }
  baselines.forEach((baseline, index) => {
    trace.fillStyle = "#092c50";
    trace.font = "bold 15px system-ui";
    trace.fillText(index ? "aVR" : "DI", 20, baseline + 22);
    trace.strokeStyle = "#092c50";
    trace.lineWidth = 2;
    trace.beginPath();
    trace.moveTo(15, baseline);
    trace.lineTo(31, baseline);
    trace.lineTo(31, baseline - pixelsPerMv);
    trace.lineTo(31 + 200 * pixelsPerMs, baseline - pixelsPerMv);
    trace.lineTo(31 + 200 * pixelsPerMs, baseline);
    trace.lineTo(origin, baseline);
    for (let x = origin; x <= end; x++) {
      const time = (x - origin) / pixelsPerMs;
      trace.lineTo(x, baseline - amplitudes(time, mode.value)[index] * pixelsPerMv);
    }
    trace.stroke();
  });
  if (sweep !== undefined) line(trace, sweep, 10, sweep, 577, "#007d83", 2);
}

function refresh() {
  const {milliseconds, millivolts} = calibration();
  const n = new Intl.NumberFormat("pt-BR", {maximumFractionDigits: 2});
  byId("scale").textContent = `1 quadradinho = ${milliseconds} ms na horizontal e ${n.format(millivolts)} mV na vertical. Pulso de 1 mV = ${gain.value} mm.`;
  byId("scenario").textContent = scenarioNotes[mode.value];
  drawTraces();
}
for (const select of [speed, gain, mode]) select.addEventListener("change", refresh);
refresh();

const animate = byId("animate");
animate.addEventListener("click", () => {
  if (frame !== undefined) {
    cancelAnimationFrame(frame);
    frame = undefined;
    sweep = undefined;
    animate.setAttribute("aria-pressed", "false");
    animate.textContent = "Animar varredura";
    drawTraces();
    return;
  }
  const start = performance.now();
  function redraw(now) {
    sweep = origin + ((now - start) * calibration().pixelsPerMs) % (end - origin);
    drawTraces();
    frame = requestAnimationFrame(redraw);
  }
  frame = requestAnimationFrame(redraw);
  animate.setAttribute("aria-pressed", "true");
  animate.textContent = "Pausar varredura";
});

const answers = [
  ["case", "reversed", "DI invertida e aVR positiva, com progressão de R preservada, sugerem troca dos cabos dos braços. Confira os cabos e repita o registro."],
  ["speedQuestion", "80", "A 50 mm/s, 1 mm representa 20 ms. Quatro quadradinhos representam 80 ms."],
  ["gainQuestion", "5", "Em 5 mm/mV, o pulso de 1 mV tem 5 mm de altura."]
];
const quiz = byId("quiz");
const quizResult = byId("quiz-result");
quiz.addEventListener("submit", (event) => {
  event.preventDefault();
  const responses = new FormData(quiz);
  const score = answers.filter(([name, expected]) => responses.get(name) === expected).length;
  const feedback = document.createElement("ol");
  for (const [name, expected, explanation] of answers) {
    const item = document.createElement("li");
    item.textContent = `${responses.get(name) === expected ? "Correto." : "Revise."} ${explanation}`;
    feedback.append(item);
  }
  quizResult.replaceChildren(`${score} de ${answers.length} acertos`, feedback);
});
quiz.addEventListener("reset", () => quizResult.replaceChildren());
