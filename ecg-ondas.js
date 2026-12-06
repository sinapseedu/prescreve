"use strict";

const byId = (id) => document.getElementById(id);
const canvas = byId("traces");
const ctx = canvas.getContext("2d");
const scenario = byId("scenario");
const target = byId("target");
const cursors = [byId("cursor-a"), byId("cursor-b")];
const show = byId("show");
const practice = byId("practice");
const check = byId("check");
const feedback = byId("feedback");
const animate = byId("animate");
const cycle = 1000;
const duration = 2400;
const left = 14;
const right = 826;
const baseline = 112;
const xAt = (time) => left + time * (right - left) / duration;
const scale = (right - left) / duration;
const mmPixels = scale * 40;
const trainingTolerance = 20;
let guided = true;
let nextCursor = 0;
let frame;
let sweep;

function landmarks(example) {
  const q = example === "pr" ? 340 : 260;
  const tEnd = q + (example === "qt" ? 500 : 380);
  return {
    P: [100, 192], PR: [100, q], prSegment: [192, q],
    QRS: [q, q + 80], ST: [q + 80, q + 170],
    T: [q + 170, tEnd], QT: [q, tEnd],
    U: example === "base" ? [tEnd + 30, tEnd + 102] : null,
    RR: [q + 34, q + 34 + cycle]
  };
}

function marks() {
  const points = landmarks(scenario.value)[target.value];
  if (target.value === "RR") return points;
  return points.map((point) => point + cycle);
}

function wave(t, [start, end], amplitude) {
  if (t < start || t > end) return 0;
  return amplitude * Math.sin(Math.PI * (t - start) / (end - start)) ** 2;
}

function signal(time, points) {
  const t = time % cycle;
  const q = points.QRS[0];
  return wave(t, points.P, 0.13) + wave(t, [q, q + 18], -0.07)
    + wave(t, [q + 18, q + 50], 0.64) + wave(t, [q + 50, q + 80], -0.16)
    + wave(t, points.T, 0.24) + (points.U ? wave(t, points.U, 0.055) : 0);
}

function line(x1, y1, x2, y2, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i <= 60; i++) {
    const x = left + i * mmPixels;
    line(x, baseline - 7 * mmPixels, x, baseline + 5 * mmPixels, i % 5 ? "#efd4db" : "#e2a6b3");
  }
  for (let i = -7; i <= 5; i++) {
    const y = baseline + i * mmPixels;
    line(left, y, right, y, i % 5 ? "#efd4db" : "#e2a6b3");
  }
  if (guided) {
    const [a, b] = marks();
    ctx.fillStyle = "#baa5ea66";
    ctx.fillRect(xAt(a), 18, xAt(b) - xAt(a), 161);
  }
  const points = landmarks(scenario.value);
  ctx.strokeStyle = "#092c50";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, baseline);
  for (let time = 2; time <= duration; time += 2) {
    ctx.lineTo(xAt(time), baseline - signal(time, points) * mmPixels * 10);
  }
  ctx.stroke();
  if (sweep !== undefined) line(xAt(sweep), 18, xAt(sweep), 179, "#007d83");
  cursors.forEach((cursor, index) => {
    const x = xAt(Number(cursor.value));
    line(x, 18, x, 179, "#6953b5");
    ctx.fillStyle = "#382477";
    ctx.font = "bold 13px system-ui";
    ctx.fillText(index ? "B" : "A", Math.min(x + 4, right), 23 + index * 17);
  });
}

const number = new Intl.NumberFormat("pt-BR", {maximumFractionDigits: 2});

function displayMeasurement() {
  const [a, b] = cursors.map((cursor) => Number(cursor.value));
  const difference = Math.abs(b - a);
  byId("measure").textContent = `A ${a} ms · B ${b} ms · Duração ${difference} ms · ${number.format(difference / 40)} quadradinhos`;
  draw();
}

function setMode(guide) {
  guided = guide;
  show.setAttribute("aria-pressed", String(guide));
  practice.setAttribute("aria-pressed", String(!guide));
  check.disabled = guide;
  feedback.textContent = "";
  nextCursor = 0;
  const initial = guide ? marks() : target.value === "RR" ? [200, 1200] : [1050, 1120];
  cursors.forEach((cursor, index) => {
    cursor.disabled = guide;
    cursor.value = initial[index];
  });
  displayMeasurement();
}

scenario.addEventListener("change", () => {
  const option = target.querySelector('option[value="U"]');
  option.disabled = !landmarks(scenario.value).U;
  if (option.disabled && target.value === "U") target.value = "QT";
  setMode(guided);
});
target.addEventListener("change", () => setMode(guided));
show.addEventListener("click", () => setMode(true));
practice.addEventListener("click", () => setMode(false));
check.addEventListener("click", () => {
  const expected = marks();
  const actual = cursors.map((cursor) => Number(cursor.value)).sort((a, b) => a - b);
  const correct = expected.every((point, index) => Math.abs(point - actual[index]) <= trainingTolerance);
  const duration = expected[1] - expected[0];
  feedback.textContent = correct
    ? `Marcos corretos (tolerância de ±${trainingTolerance} ms por cursor). Referência: ${duration} ms.`
    : "Confira o início e o fim do componente no quadro acima. Se precisar, use Mostrar marcos.";
});
cursors.forEach((cursor) => cursor.addEventListener("input", () => {
  feedback.textContent = "";
  displayMeasurement();
}));
canvas.addEventListener("click", (event) => {
  const box = canvas.getBoundingClientRect();
  const clickX = (event.clientX - box.left) * canvas.width / box.width;
  const time = Math.round((clickX - left) / scale / 2) * 2;
  if (guided) setMode(false);
  cursors[nextCursor].value = Math.max(0, Math.min(duration, time));
  nextCursor = 1 - nextCursor;
  feedback.textContent = "";
  displayMeasurement();
});
animate.addEventListener("click", () => {
  if (frame !== undefined) {
    cancelAnimationFrame(frame);
    frame = undefined;
    sweep = undefined;
    animate.setAttribute("aria-pressed", "false");
    animate.textContent = "Animar varredura";
    draw();
    return;
  }
  const start = performance.now();
  function update(now) {
    sweep = (now - start) % duration;
    draw();
    frame = requestAnimationFrame(update);
  }
  frame = requestAnimationFrame(update);
  animate.setAttribute("aria-pressed", "true");
  animate.textContent = "Pausar varredura";
});
setMode(true);

const answers = [
  ["qt", "t", "O QT começa no início do QRS e termina no fim da onda T. Uma U separada fica fora da medida."],
  ["correction", "500", "O RR de 1.000 ms vale 1 s. Sua raiz quadrada e sua raiz cúbica são 1, então QTc = QT = 500 ms nas duas fórmulas. É um valor prolongado que merece confirmação e avaliação clínica."],
  ["segment", "prSegment", "O segmento PR vai do fim da P ao início do QRS. O intervalo PR começa no início da P."]
];
const quiz = byId("quiz");
const quizResult = byId("quiz-result");
quiz.addEventListener("submit", (event) => {
  event.preventDefault();
  const responses = new FormData(quiz);
  const list = document.createElement("ol");
  let correct = 0;
  for (const [name, answer, explanation] of answers) {
    const success = responses.get(name) === answer;
    const item = document.createElement("li");
    item.textContent = `${success ? "Correto." : "Revise."} ${explanation}`;
    if (success) correct++;
    list.append(item);
  }
  quizResult.replaceChildren(`${correct} de ${answers.length} acertos`, list);
});
quiz.addEventListener("reset", () => quizResult.replaceChildren());
